import { checkStock } from "@/lib/inventory";
import { motivations, materials, collars, designs } from "@/lib/experience";
import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { catalog, colors, sizes, paymentMethods, type PaymentMethod } from "@/lib/catalog";

type Line = { productId: string; quantity: number; size: string; color: string; monogram?: string; material?: string; collar?: string; design?: string };
export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Commande invalide." }, { status: 400 }); }
  if (!body || typeof body !== "object" || !("items" in body) || !Array.isArray(body.items) || !body.items.length || body.items.length > 50)
    return NextResponse.json({ error: "Panier invalide." }, { status: 400 });
  const lines = body.items as Line[];
  if (lines.some(x => !x || typeof x.productId !== "string" || !Number.isInteger(x.quantity) || x.quantity < 1 || x.quantity > 99 || !sizes.some(s => s === x.size) || !colors.some(c => c.name === x.color)))
    return NextResponse.json({ error: "Article invalide." }, { status: 400 });
  if (lines.some(l => (l.material && !materials.some(m => m === l.material)) || (l.collar && !collars.some(c => c === l.collar)) || (l.design && !designs.some(d => d.id === l.design)))) return NextResponse.json({ error: "Personnalisation invalide." }, { status: 400 });
  const details = body as { customerName?: unknown; phone?: unknown; address?: unknown; paymentMethod?: unknown; email?: unknown; motivation?: unknown; prospectId?: unknown };
  const text = (v: unknown, max: number) => typeof v === "string" ? v.trim().slice(0, max) : "";
  const customerName = text(details.customerName, 120), phone = text(details.phone, 32), address = text(details.address, 250);
  if (customerName.length < 2 || phone.length < 8 || address.length < 5 || !paymentMethods.some(m => m === details.paymentMethod))
    return NextResponse.json({ error: "Complétez les informations de livraison et le mode de paiement." }, { status: 400 });
  const motivation = typeof details.motivation === "string" && motivations.some(m => m === details.motivation) ? details.motivation : "";
  const paymentMethod = details.paymentMethod as PaymentMethod;
  const online = paymentMethod !== "CASH_ON_DELIVERY";
  const email = text(details.email, 254);
  if (online && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return NextResponse.json({ error: "Une adresse e-mail valide est nécessaire pour payer en ligne." }, { status: 400 });
  if (online && (!process.env.DATABASE_URL || !process.env.FLUTTERWAVE_SECRET_KEY))
    return NextResponse.json({ error: "Paiement en ligne indisponible. Choisissez le paiement à la livraison." }, { status: 503 });
  if (!process.env.DATABASE_URL) {
    const entries = lines.map(l => ({ line: l, product: catalog.find(p => p.id === l.productId) }));
    if (entries.some(e => !e.product || e.line.quantity > e.product.stock))
      return NextResponse.json({ error: "Produit ou quantité indisponible." }, { status: 409 });
    const total = entries.reduce((n,e) => n + e.line.quantity * (e.product?.price ?? 0), 0);
    return NextResponse.json({ id: "DEMO-" + randomUUID().slice(0,8).toUpperCase(), total, demo: true });
  }
  const { db } = await import("@/lib/db");
  try {
    const order = await db.$transaction(async tx => {
      const entries: { productId: string; quantity: number; size: string; color: string; unitPrice: number; monogram?: string; material?: string; collar?: string; design?: string }[] = [];
      for (const line of lines) {
        const product = await tx.product.findUnique({ where: { id: line.productId } });
        if (!product) throw new Error("Produit introuvable.");
        await checkStock(tx, product.id, line.size, line.color, line.quantity, !online);
        entries.push({ productId: product.id, quantity: line.quantity, size: line.size, color: line.color, unitPrice: product.price, material: line.material || "", collar: line.collar || "", design: line.design || "", monogram: typeof line.monogram === "string" ? line.monogram.trim().slice(0,12) : "" });
      }
      const prospectId = typeof details.prospectId === "string" && email ? (await tx.prospect.findFirst({ where: { id: details.prospectId, email }, select: { id: true } }))?.id : undefined;
      if (prospectId && !online) await tx.prospect.update({ where: { id: prospectId }, data: { convertedAt: new Date() } });
      if (motivation) await tx.consumerStudy.create({ data: { motivation } });
      return tx.order.create({ data: { id: randomUUID(), customerName, phone, address, paymentMethod, motivation, prospectId,
        status: online ? "AWAITING_PAYMENT" : "PENDING_DELIVERY",
        total: entries.reduce((sum,x) => sum + x.quantity * x.unitPrice,0), items: { create: entries } } });
    });
    if (online) {
      try {
        const { startPayment } = await import("@/lib/flutterwave");
        const paymentUrl = await startPayment(order, { name: customerName, email, phone }, paymentMethod, new URL(request.url).origin);
        return NextResponse.json({ id: order.id, total: order.total, paymentUrl }, { status: 201 });
      } catch {
        return NextResponse.json({ error: "Paiement indisponible. Commande en attente : " + order.id }, { status: 502 });
      }
    }
    return NextResponse.json({ id: order.id, total: order.total, demo: false }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Commande indisponible." }, { status: 409 });
  }
}
