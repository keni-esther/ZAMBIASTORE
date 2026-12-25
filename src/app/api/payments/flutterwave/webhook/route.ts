
import { NextResponse } from "next/server";
import { confirmPayment } from "@/lib/flutterwave";
export async function POST(request: Request) {
  const secret = process.env.FLUTTERWAVE_WEBHOOK_HASH;
  if (!secret || request.headers.get("verif-hash") !== secret) return NextResponse.json({ error: "Invalid notification" }, { status: 401 });
  try {
    const event = await request.json();
    if (event.event !== "charge.completed") return NextResponse.json({ received: true });
    await confirmPayment(String(event.data?.id ?? ""), String(event.data?.tx_ref ?? ""));
    return NextResponse.json({ received: true });
  } catch { return NextResponse.json({ error: "Notification indisponible" }, { status: 503 }); }
}
