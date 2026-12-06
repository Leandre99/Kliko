import "server-only";
import Stripe from "stripe";

let s: Stripe | null = null;

export function hasStripe() {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

export function stripe(): Stripe {
  if (!s) s = new Stripe(process.env.STRIPE_SECRET_KEY!);
  return s;
}
