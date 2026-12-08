import { NextRequest, NextResponse } from "next/server";
import { db, hasDb } from "@/lib/supabase";
import { getProductsBySlugs } from "@/lib/products";
import { pricePack } from "@/lib/packs";
import { newRef } from "@/lib/orders";
import { createFedapayPayment, hasFedapay } from "@/lib/fedapay";
import { hasStripe, stripe } from "@/lib/stripe";
import { money, siteUrl, waLink } from "@/lib/format";
import { market } from "@/lib/market";
import type { DeliveryMode, PackChoice, PaymentMethod } from "@/lib/types";

export const dynamic = "force-dynamic";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SECOND_INSTALLMENT_DAYS = 30;

interface Line {
  product_id: string | null;
  name: string;
  unit_price: number; // prix total de l'article
  charge_now: number; // ce qui est payé aujourd'hui (moitié pour un pack en 2 fois)
  quantity: number;
  delivery_mode: DeliveryMode;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const m = market();
    const method = body.method as PaymentMethod;
    const name = String(body.name ?? "").trim().slice(0, 80);
    const email = String(body.email ?? "").trim().toLowerCase().slice(0, 120);
    const phone = String(body.phone ?? "").trim().slice(0, 30);
    const note = String(body.note ?? "").trim().slice(0, 1000);
    const raw = (Array.isArray(body.items) ? body.items : []).slice(0, 30);

    if (!name || !EMAIL.test(email)) return bad("Nom et e-mail valides obligatoires.");
    if (!raw.length) return bad("Ton panier est vide.");
    if (!m.payments.includes(method)) return bad("Moyen de paiement indisponible.");
    if (!hasDb()) return bad("Boutique en mode démo : branche Supabase pour accepter des commandes.", 503);
    if (method === "momo" && !process.env.NEXT_PUBLIC_MOMO_MERCHANT) return bad("Le paiement marchand n'est pas encore activé.", 503);
    if (method === "fedapay" && !hasFedapay()) return bad("Mobile Money n'est pas encore activé.", 503);
    if (method === "stripe" && !hasStripe()) return bad("Le paiement par carte n'est pas encore activé.", 503);

    // Les prix viennent toujours de la base, jamais du navigateur.
    const lines: Line[] = [];
    const slugs = raw.filter((l: any) => !l.pack).map((l: any) => String(l.slug));
    const products = slugs.length ? await getProductsBySlugs(slugs) : [];
    for (const l of raw) {
      if (l.pack) {
        const priced = await pricePack(l.pack as PackChoice);
        if (!priced) return bad(`Un pack doit contenir exactement ${m.packSize} services disponibles.`);
        lines.push({ product_id: null, name: priced.name, unit_price: priced.price, charge_now: priced.dueNow, quantity: 1, delivery_mode: "manual" });
        continue;
      }
      const p = products.find((x) => x.slug === String(l.slug));
      if (!p) continue;
      const qty = Math.min(20, Math.max(1, Math.floor(Number(l.qty) || 1)));
      lines.push({ product_id: p.id, name: p.name, unit_price: p.price, charge_now: p.price, quantity: qty, delivery_mode: p.delivery_mode });
    }
    if (!lines.length) return bad("Ces produits ne sont plus disponibles.");

    const total = lines.reduce((s, i) => s + i.unit_price * i.quantity, 0);
    const dueNow = lines.reduce((s, i) => s + i.charge_now * i.quantity, 0);
    const secondDue = total - dueNow;
    const dueAt = secondDue > 0 ? new Date(Date.now() + SECOND_INSTALLMENT_DAYS * 864e5).toISOString() : null;

    const { data: order, error } = await db()
      .from("orders")
      .insert({
        ref: newRef(),
        customer_name: name,
        customer_email: email,
        customer_phone: phone || null,
        payment_method: method,
        total,
        note: note || null,
        installments: secondDue > 0 ? 2 : 1,
        second_due: secondDue,
        second_due_at: dueAt,
      })
      .select("*")
      .single();
    if (error || !order) throw error;

    const { error: itemsErr } = await db()
      .from("order_items")
      .insert(lines.map(({ charge_now: _c, ...i }) => ({ ...i, order_id: order.id })));
    if (itemsErr) throw itemsErr;

    const orderUrl = `${siteUrl()}/commande/${order.id}?t=${order.access_token}`;

    if (method === "momo") return NextResponse.json({ url: orderUrl });

    if (method === "fedapay") {
      const pay = await createFedapayPayment({
        amount: dueNow,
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
        line_items: lines.map((i) => ({
          quantity: i.quantity,
          price_data: {
            currency: m.currency.toLowerCase(),
            unit_amount: i.charge_now,
            product_data: { name: i.charge_now < i.unit_price ? `${i.name} (1re tranche)` : i.name },
          },
        })),
        metadata: { order_id: order.id, installment: "1" },
        success_url: orderUrl,
        cancel_url: `${siteUrl()}/panier`,
      });
      await db().from("orders").update({ payment_ref: session.id }).eq("id", order.id);
      return NextResponse.json({ url: session.url });
    }

    const text =
      `Bonjour, je souhaite payer ma commande ${order.ref} :\n` +
      lines.map((i) => `- ${i.quantity} x ${i.name} (${money(i.unit_price * i.quantity)})`).join("\n") +
      (secondDue > 0 ? `\nÀ payer aujourd'hui : ${money(dueNow)} (2e tranche de ${money(secondDue)} dans 30 jours)` : `\nTotal : ${money(total)}`) +
      `\nNom : ${name}\nSuivi : ${orderUrl}`;
    return NextResponse.json({ url: waLink(text), orderUrl });
  } catch (e) {
    console.error(e);
    return bad("Erreur pendant la commande. Réessaie dans un instant.", 500);
  }
}

function bad(error: string, status = 400) {
  return NextResponse.json({ error }, { status });
}
