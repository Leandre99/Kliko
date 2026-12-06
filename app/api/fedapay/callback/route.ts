import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/supabase";
import { getFedapayStatus } from "@/lib/fedapay";
import { markPaid } from "@/lib/orders";

export const dynamic = "force-dynamic";

// Le client revient ici après le paiement FedaPay.
export async function GET(req: NextRequest) {
  const orderId = req.nextUrl.searchParams.get("order") ?? "";
  const { data: order } = await db().from("orders").select("id, access_token, payment_ref, status").eq("id", orderId).maybeSingle();
  if (!order) return NextResponse.redirect(new URL("/", req.url));
  if (order.status === "pending" && order.payment_ref) {
    const status = await getFedapayStatus(order.payment_ref);
    if (status === "approved") await markPaid(order.id);
  }
  return NextResponse.redirect(new URL(`/commande/${order.id}?t=${order.access_token}`, req.url));
}
