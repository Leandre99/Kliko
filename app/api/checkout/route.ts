import { NextRequest, NextResponse } from "next/server";
import { db, hasDb } from "@/lib/supabase";
import { getProductsBySlugs } from "@/lib/products";
import { newRef } from "@/lib/orders";
import { createFedapayPayment, hasFedapay } from "@/lib/fedapay";
import { hasStripe, stripe } from "@/lib/stripe";
import { fcfa, siteUrl, waLink } from "@/lib/format";
import type { PaymentMethod } from "@/lib/types";

export const dynamic = "force-dynamic";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const method = body.method as PaymentMethod;
    const name = String(body.name ?? "").trim().slice(0, 80);
    const email = String(body.email ?? "").trim().toLowerCase().slice(0, 120);
    const phone = String(body.phone ?? "").trim().slice(0, 30);
    const note = String(body.note ?? "").trim().slice(0, 1000);
    const lines = (Array.isArray(body.items) ? body.items : [])
      .map((l: any) => ({ slug: String(l.slug), qty: Math.min(20, Math.max(1, Math.floor(Number(l.qty) || 1))) }))
      .slice(0, 30);

    if (!name || !EMAIL.test(email)) return bad("Nom et e-mail valides obligatoires.");
    if (!lines.length) return bad("Ton panier est vide.");
    if (!["momo", "fedapay", "stripe", "whatsapp"].includes(method)) return bad("Moyen de paiement inconnu.");
    if (!hasDb()) return bad("Boutique en mode démo : branche Supabase pour accepter des commandes.", 503);
    if (method === "momo" && !process.env.NEXT_PUBLIC_MOMO_MERCHANT) return bad("Le paiement marchand n'est pas encore activé.", 503);
    if (method === "fedapay" && !hasFedapay()) return bad("Mobile Money n'est pas encore activé.", 503);
    if (method === "stripe" && !hasStripe()) return bad("Le paiement par carte n'est pas encore activé.", 503);

    // Les prix viennent toujours de la base, jamais du navigateur.
    const products = await getProductsBySlugs(lines.map((l: { slug: string }) => l.slug));
    const items = lines
      .map((l: { slug: string; qty: number }) => {
        const p = products.find((x) => x.slug === l.slug);
        return p ? { p, qty: l.qty } : null;
      })
      .filter(Boolean) as { p: (typeof products)[number]; qty: number }[];
    if (!items.length) return bad("Ces produits ne sont plus disponibles.");
    const total = items.reduce((s, i) => s + i.p.price * i.qty, 0);

    const { data: order, error } = await db()
      .from("orders")
      .insert({ ref: newRef(), customer_name: name, customer_email: email, customer_phone: phone || null, payment_method: method, total, note: note || null })
      .select("*")
      .single();
    if (error || !order) throw error;

    const { error: itemsErr } = await db()
      .from("order_items")
      .insert(
        items.map((i) => ({
          order_id: order.id,
          product_id: i.p.id,
          name: i.p.name,
          unit_price: i.p.price,
          quantity: i.qty,
          delivery_mode: i.p.delivery_mode,
        }))
      );
    if (itemsErr) throw itemsErr;

    const orderUrl = `${siteUrl()}/commande/${order.id}?t=${order.access_token}`;

    if (method === "momo") {
      return NextResponse.json({ url: orderUrl });
    }

    if (method === "fedapay") {
      const pay = await createFedapayPayment({
        amount: total,
        description: `Commande ${order.ref}`,
        callbackUrl: `${siteUrl()}/api/fedapay/callback?order=${order.id}`,
        name,
        email,
        phone,
        orderId: order.id,
      });
      await db().from("orders").update({ payment_ref: pay.id }).eq("id", order.id);
      return NextResponse.json({ url: pay.url });
    }

    if (method === "stripe") {
      const session = await stripe().checkout.sessions.create({
        mode: "payment",
        customer_email: email,
        line_items: items.map((i) => ({
          quantity: i.qty,
          price_data: { currency: "xof", unit_amount: i.p.price, product_data: { name: i.p.name } },
        })),
        metadata: { order_id: order.id },
        success_url: orderUrl,
        cancel_url: `${siteUrl()}/panier`,
      });
      await db().from("orders").update({ payment_ref: session.id }).eq("id", order.id);
      return NextResponse.json({ url: session.url });
    }

    const text =
      `Bonjour, je souhaite payer ma commande ${order.ref} :\n` +
      items.map((i) => `- ${i.qty} x ${i.p.name} (${fcfa(i.p.price * i.qty)})`).join("\n") +
      `\nTotal : ${fcfa(total)}\nNom : ${name}\nSuivi : ${orderUrl}`;
    return NextResponse.json({ url: waLink(text), orderUrl });
  } catch (e) {
    console.error(e);
    return bad("Erreur pendant la commande. Réessaie dans un instant.", 500);
  }
}

function bad(error: string, status = 400) {
  return NextResponse.json({ error }, { status });
}
