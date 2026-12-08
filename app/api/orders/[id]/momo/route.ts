import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/supabase";
import { sendMail } from "@/lib/mail";
import { money } from "@/lib/format";

export const dynamic = "force-dynamic";

// Le client déclare l'ID de sa transaction Mobile Money ; l'admin vérifie puis confirme.
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const token = String(body.t ?? "");
  const txId = String(body.txId ?? "").trim().slice(0, 60);
  const payer = String(body.payer ?? "").trim().slice(0, 30);
  if (txId.length < 4) return NextResponse.json({ error: "ID de transaction invalide." }, { status: 400 });

  const { data: order } = await db()
    .from("orders")
    .select("id, ref, total, access_token, status, payment_method, note")
    .eq("id", id)
    .maybeSingle();
  if (!order || order.access_token !== token) return NextResponse.json({ error: "Commande introuvable." }, { status: 404 });
  if (order.payment_method !== "momo" || order.status !== "pending")
    return NextResponse.json({ error: "Cette commande n'attend pas de paiement." }, { status: 400 });

  const line = `Paiement MoMo déclaré : ID ${txId}${payer ? `, numéro ${payer}` : ""}`;
  await db()
    .from("orders")
    .update({ payment_ref: txId, note: order.note ? `${order.note}\n${line}` : line })
    .eq("id", id);

  const admin = process.env.ADMIN_EMAIL;
  if (admin) await sendMail(admin, `Paiement à vérifier : ${order.ref}`, `<p>${order.ref} · ${money(order.total)}<br>${line}</p>`);

  return NextResponse.json({ ok: true });
}
