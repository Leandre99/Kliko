import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { markPaid, markSecondPaid } from "@/lib/orders";

export const dynamic = "force-dynamic";

// Webhook Stripe : événement checkout.session.completed vers https://ton-site/api/webhooks/stripe
export async function POST(req: NextRequest) {
  const raw = await req.text();
  const sig = req.headers.get("stripe-signature") ?? "";
  let event;
  try {
    event = stripe().webhooks.constructEvent(raw, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch {
    return NextResponse.json({ error: "Signature invalide" }, { status: 400 });
  }
  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    if (session.payment_status === "paid" && session.metadata?.order_id) {
      if (session.metadata.installment === "2") await markSecondPaid(session.metadata.order_id, session.id);
      else await markPaid(session.metadata.order_id, session.id);
    }
  }
  return NextResponse.json({ received: true });
}
