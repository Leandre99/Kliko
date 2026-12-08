import "server-only";
import type { Order, OrderItem } from "./types";
import { money, siteUrl } from "./format";
import { market } from "./market";

function esc(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

export async function sendMail(to: string, subject: string, html: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return; // e-mails désactivés : le client retrouve sa commande sur la page de suivi
  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.MAIL_FROM || `${market().brand} <onboarding@resend.dev>`, to, subject, html }),
    });
  } catch (e) {
    console.error("Envoi e-mail impossible", e);
  }
}

export function orderLink(order: Pick<Order, "id" | "access_token">) {
  return `${siteUrl()}/commande/${order.id}?t=${order.access_token}`;
}

export async function mailDelivery(order: Order, items: OrderItem[]) {
  const delivered = items.filter((i) => i.delivered && i.delivery_content);
  if (!delivered.length) return;
  const rows = delivered
    .map(
      (i) =>
        `<tr><td style="padding:12px 0;border-bottom:1px solid #eee"><b>${esc(i.name)}</b><br><code style="font-size:15px;background:#f3f4ff;padding:6px 8px;border-radius:6px;display:inline-block;margin-top:6px;white-space:pre-wrap">${esc(i.delivery_content!)}</code></td></tr>`
    )
    .join("");
  await sendMail(
    order.customer_email,
    `Ta commande ${order.ref} est livrée`,
    `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#111">
      <h2 style="color:#1F3BFF">Merci ${esc(order.customer_name)} !</h2>
      <p>Voici ta livraison pour la commande <b>${esc(order.ref)}</b> (${money(order.total)}).</p>
      <table style="width:100%;border-collapse:collapse">${rows}</table>
      <p><a href="${orderLink(order)}">Voir ma commande en ligne</a></p>
    </div>`
  );
}
