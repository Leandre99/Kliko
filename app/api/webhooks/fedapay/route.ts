import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/supabase";
import { getFedapayStatus } from "@/lib/fedapay";
import { markPaid } from "@/lib/orders";

export const dynamic = "force-dynamic";

// Webhook FedaPay (Paramètres > Webhooks > URL : https://ton-site/api/webhooks/fedapay).
// On ne fait pas confiance au contenu : on revérifie le statut auprès de FedaPay.
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const txId = body?.entity?.id ?? body?.transaction?.id;
  if (!txId) return NextResponse.json({ ok: true });
  const { data: order } = await db().from("orders").select("id, status").eq("payment_ref", String(txId)).maybeSingle();
  if (order && order.status === "pending") {
    const status = await getFedapayStatus(String(txId));
    if (status === "approved") await markPaid(order.id);
  }
  return NextResponse.json({ ok: true });
}
