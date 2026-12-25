
import { NextResponse } from "next/server";
import { methodLabel } from "@/lib/receipt";
export const dynamic = "force-dynamic";
export async function GET(_request: Request, { params }: { params: Promise<{ reference: string }> }) {
  const { reference } = await params;
  const missing = () => NextResponse.json({ error: "Commande introuvable." }, { status: 404, headers: { "Cache-Control": "no-store" } });
  if (!process.env.DATABASE_URL || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(reference)) return missing();
  const { db } = await import("@/lib/db");
  const order = await db.order.findUnique({ where: { id: reference }, select: {
    id: true, status: true, createdAt: true, total: true, paymentMethod: true,
    items: { select: { quantity: true, size: true, color: true, unitPrice: true, monogram: true, material: true, collar: true, design: true, product: { select: { name: true } } } }
  } });
  if (!order) return missing();
  const labels: Record<string,string> = { AWAITING_PAYMENT: "Paiement en attente", PAID: "Payée, en préparation", PAID_REVIEW: "Payée, vérification en cours", PENDING_DELIVERY: "Validée, paiement à la livraison", SHIPPED: "Expédiée", DELIVERED: "Livrée" };
  return NextResponse.json({
    reference: order.id, status: labels[order.status] ?? "En traitement",
    date: order.createdAt.toISOString(), total: order.total, paymentMethod: methodLabel(order.paymentMethod ?? ""),
    receiptAvailable: ["PAID", "PAID_REVIEW", "PENDING_DELIVERY", "SHIPPED", "DELIVERED"].includes(order.status),
    items: order.items.map(i => ({ name: i.product.name, quantity: i.quantity, size: i.size, color: i.color, unitPrice: i.unitPrice, monogram: i.monogram, material: i.material, collar: i.collar, design: i.design }))
  }, { headers: { "Cache-Control": "no-store" } });
}
