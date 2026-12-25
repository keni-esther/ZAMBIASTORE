
import { NextResponse } from "next/server";
import { confirmPayment } from "@/lib/flutterwave";
export async function GET(request: Request) {
  const url = new URL(request.url);
  let state = "pending";
  try {
    if (process.env.DATABASE_URL && process.env.FLUTTERWAVE_SECRET_KEY)
      state = await confirmPayment(url.searchParams.get("transaction_id") ?? "", url.searchParams.get("tx_ref") ?? "");
  } catch { /* Leave the order pending for reconciliation. */ }
  const target = new URL("/", process.env.APP_URL || url.origin);
  target.searchParams.set("payment", state);
  if (state === "paid" || state === "review") target.searchParams.set("reference", url.searchParams.get("tx_ref") ?? "");
  return NextResponse.redirect(target);
}
