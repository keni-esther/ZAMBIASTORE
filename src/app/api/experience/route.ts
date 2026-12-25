
import { NextResponse } from "next/server";
import { motivations } from "@/lib/experience";
export async function POST(request: Request) {
  let data: Record<string, unknown>;
  try { data = await request.json(); } catch { return NextResponse.json({ error: "Formulaire invalide." }, { status: 400 }); }
  if (!data || typeof data !== "object") return NextResponse.json({ error: "Formulaire invalide." }, { status: 400 });
  const kind = data.kind;
  if (kind === "support") {
    const email = typeof data.email === "string" ? data.email.trim().slice(0,254) : "";
    const message = typeof data.message === "string" ? data.message.trim().slice(0,2000) : "";
    const reference = typeof data.reference === "string" ? data.reference.trim().slice(0,80) : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 10)
      return NextResponse.json({ error: "Indiquez un e-mail et un message de 10 caractères minimum." }, { status: 400 });
    if (!process.env.DATABASE_URL) return NextResponse.json({ demo: true });
    const { db } = await import("@/lib/db");
    const ticket = await db.supportRequest.create({ data: { email, message, reference } });
    return NextResponse.json({ reference: ticket.id });
  }
  if (kind === "prospect") {
    const email = typeof data.email === "string" ? data.email.trim().slice(0,254) : "";
    if (data.consent !== true || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "E-mail et accord requis." }, { status: 400 });
    if (!process.env.DATABASE_URL) return NextResponse.json({ demo: true });
    const { db } = await import("@/lib/db");
    const prospect = await db.prospect.create({ data: { email } });
    return NextResponse.json({ id: prospect.id });
  }
  if (kind === "study") {
    const motivation = typeof data.motivation === "string" ? data.motivation : "";
    if (!motivations.some(m => m === motivation)) return NextResponse.json({ error: "Motivation invalide." }, { status: 400 });
    if (!process.env.DATABASE_URL) return NextResponse.json({ demo: true });
    const { db } = await import("@/lib/db");
    await db.consumerStudy.create({ data: { motivation } });
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: "Type de formulaire inconnu." }, { status: 400 });
}
