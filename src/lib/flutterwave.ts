import { checkStock } from "@/lib/inventory";

import { db } from "@/lib/db";
const api = "https://api.flutterwave.com/v3";
export const currency = "XOF";
function headers() {
  if (!process.env.FLUTTERWAVE_SECRET_KEY) throw new Error("Flutterwave non configuré.");
  return { Authorization: "Bearer " + process.env.FLUTTERWAVE_SECRET_KEY, "Content-Type": "application/json" };
}
export async function startPayment(order: { id: string; total: number }, customer: { name: string; email: string; phone: string }, method: string, origin: string) {
  const base = process.env.APP_URL || origin;
  const response = await fetch(api + "/payments", { method: "POST", headers: headers(), cache: "no-store",
    body: JSON.stringify({ tx_ref: order.id, amount: order.total, currency,
      redirect_url: new URL("/api/payments/flutterwave/callback", base).toString(),
      payment_options: method === "CARD" ? "card" : "mobilemoneyxof",
      customer: { email: customer.email, name: customer.name, phonenumber: customer.phone },
      customizations: { title: "Zambia Store" } }) });
  const result = await response.json();
  if (!response.ok || result.status !== "success" || typeof result.data?.link !== "string" || !result.data.link.startsWith("https://"))
    throw new Error("Impossible de démarrer le paiement Flutterwave.");
  return result.data.link as string;
}
export async function confirmPayment(transactionId: string, reference: string) {
  if (!/^\d+$/.test(transactionId) || !reference) return "pending";
  const response = await fetch(api + "/transactions/" + transactionId + "/verify", { headers: headers(), cache: "no-store" });
  const result = await response.json();
  const payment = result.data;
  if (!response.ok || result.status !== "success" || !payment || payment.tx_ref !== reference ||
      payment.status !== "successful" || payment.currency !== currency) return "pending";
  return db.$transaction(async tx => {
    const order = await tx.order.findUnique({ where: { id: reference }, include: { items: true } });
    if (!order || !["CARD", "MOBILE_MONEY"].includes(order.paymentMethod ?? "") || Number(payment.amount) !== order.total) return "pending";
    if (["PAID", "SHIPPED", "DELIVERED"].includes(order.status)) return "paid";
    if (order.status === "PAID_REVIEW") return "review";
    if (order.status !== "AWAITING_PAYMENT") return "pending";
    const claimed = await tx.order.updateMany({ where: { id: reference, status: "AWAITING_PAYMENT" }, data: { status: "PAYMENT_PROCESSING" } });
    if (!claimed.count) return "pending";
    const quantities = new Map<string, { productId: string; size: string; color: string; quantity: number }>();
    for (const item of order.items) {
      const key = JSON.stringify([item.productId, item.size, item.color]);
      const previous = quantities.get(key);
      quantities.set(key, { productId: item.productId, size: item.size, color: item.color, quantity: (previous?.quantity ?? 0) + item.quantity });
    }
    try {
      for (const item of quantities.values()) await checkStock(tx, item.productId, item.size, item.color, item.quantity, false, true);
    } catch {
      await tx.order.update({ where: { id: reference }, data: { status: "PAID_REVIEW" } });
      return "review";
    }
    for (const item of quantities.values()) await checkStock(tx, item.productId, item.size, item.color, item.quantity, true, true);
    await tx.order.update({ where: { id: reference }, data: { status: "PAID" } });
    if (order.prospectId) await tx.prospect.updateMany({ where: { id: order.prospectId }, data: { convertedAt: new Date() } });
    return "paid";
  });
}
