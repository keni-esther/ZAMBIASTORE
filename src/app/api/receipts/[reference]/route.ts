
import { NextResponse } from "next/server";
import { createReceiptPdf, methodLabel } from "@/lib/receipt";
export const dynamic = "force-dynamic";
export async function GET(_request: Request, { params }: { params: Promise<{ reference: string }> }) {
  const { reference } = await params;
  if (!process.env.DATABASE_URL || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(reference))
    return NextResponse.json({ error: "Reçu introuvable." }, { status: 404 });
  const { db } = await import("@/lib/db");
  const order = await db.order.findUnique({ where: { id: reference }, include: { items: { include: { product: true } } } });
  if (!order || !["PAID", "PAID_REVIEW", "PENDING_DELIVERY", "SHIPPED", "DELIVERED"].includes(order.status))
    return NextResponse.json({ error: "Reçu indisponible." }, { status: 404 });
  const pdf = createReceiptPdf({
    reference: order.id, date: order.createdAt.toLocaleDateString("fr-FR", { timeZone: "Africa/Abidjan" }),
    status: order.paymentMethod === "CASH_ON_DELIVERY" ? "Commande enregistree, paiement a la livraison" : "Paiement confirme",
    method: methodLabel(order.paymentMethod ?? ""), total: order.total,
    items: order.items.map(item => ({ name: item.product.name, size: item.size, color: item.color, quantity: item.quantity, unitPrice: item.unitPrice, material: item.material, collar: item.collar, design: item.design }))
  });
  return new Response(new Uint8Array(pdf), { headers: {
    "Content-Type": "application/pdf", "Content-Disposition": 'attachment; filename="recu-' + reference + '.pdf"',
    "Cache-Control": "private, no-store"
  } });
}
