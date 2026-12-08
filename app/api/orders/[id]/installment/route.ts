import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/supabase";
import { hasStripe, stripe } from "@/lib/stripe";
import { siteUrl } from "@/lib/format";
import { market } from "@/lib/market";

export const dynamic = "force-dynamic";

// Paiement de la 2e tranche d'une commande réglée en 2 fois (carte, via Stripe).
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const { data: order } = await db()
    .from("orders")
    .select("id, ref, access_token, status, second_due, customer_email")
    .eq("id", id)
    .maybeSingle();
  if (!order || order.access_token !== String(body.t ?? "")) return NextResponse.json({ error: "Commande introuvable." }, { status: 404 });
  if (!["paid", "delivered"].includes(order.status) || order.second_due <= 0)
    return NextResponse.json({ error: "Aucune tranche à payer pour cette commande." }, { status: 400 });
  if (!hasStripe()) return NextResponse.json({ error: "Le paiement par carte n'est pas encore activé." }, { status: 503 });

  const orderUrl = `${siteUrl()}/commande/${order.id}?t=${order.access_token}`;
  const session = await stripe().checkout.sessions.create({
    mode: "payment",
    customer_email: order.customer_email,
    line_items: [
      {
        quantity: 1,
        price_data: { currency: market().currency.toLowerCase(), unit_amount: order.second_due, product_data: { name: `Commande ${order.ref} : 2e tranche` } },
      },
    ],
    metadata: { order_id: order.id, installment: "2" },
    success_url: orderUrl,
    cancel_url: orderUrl,
  });
  return NextResponse.json({ url: session.url });
}
