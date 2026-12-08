import "server-only";
import { db } from "./supabase";
import { mailDelivery } from "./mail";
import type { Order, OrderItem } from "./types";

export function newRef(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return `KL-${s}`;
}

export async function getOrder(id: string): Promise<Order | null> {
  const { data } = await db().from("orders").select("*, order_items(*)").eq("id", id).maybeSingle();
  return (data as Order) ?? null;
}

/**
 * Passe une commande en "payée" (une seule fois, même si le webhook arrive plusieurs fois),
 * puis livre automatiquement les produits qui ont du stock de codes.
 */
export async function markPaid(orderId: string, paymentRef?: string): Promise<void> {
  const { data: updated } = await db()
    .from("orders")
    .update({ status: "paid", paid_at: new Date().toISOString(), ...(paymentRef ? { payment_ref: paymentRef } : {}) })
    .eq("id", orderId)
    .eq("status", "pending")
    .select("id");
  if (!updated?.length) return; // déjà traitée
  await autoDeliver(orderId);
}

export async function autoDeliver(orderId: string): Promise<void> {
  const order = await getOrder(orderId);
  if (!order) return;
  const items = order.order_items ?? [];
  for (const item of items) {
    if (item.delivery_mode !== "auto" || item.delivered || !item.product_id) continue;
    const { data: codes, error } = await db().rpc("claim_codes", {
      p_product_id: item.product_id,
      p_qty: item.quantity,
      p_order_id: orderId,
    });
    if (error || !codes?.length) continue;
    const content = (codes as { content: string }[]).map((c) => c.content).join("\n");
    const full = codes.length >= item.quantity;
    await db()
      .from("order_items")
      .update({ delivered: full, delivery_content: content })
      .eq("id", item.id);
  }
  await refreshDeliveredStatus(orderId);
}

/** Si tous les articles sont livrés : statut "delivered" + e-mail au client. */
export async function refreshDeliveredStatus(orderId: string): Promise<void> {
  const order = await getOrder(orderId);
  if (!order || order.status === "cancelled") return;
  const items = (order.order_items ?? []) as OrderItem[];
  const allDone = items.length > 0 && items.every((i) => i.delivered);
  if (allDone && order.status !== "delivered") {
    await db().from("orders").update({ status: "delivered", delivered_at: new Date().toISOString() }).eq("id", orderId);
    await mailDelivery({ ...order, status: "delivered" }, items);
  }
}

/** Enregistre le paiement de la 2e tranche (une seule fois). */
export async function markSecondPaid(orderId: string, paymentRef?: string): Promise<void> {
  await db()
    .from("orders")
    .update({ second_due: 0, second_paid_at: new Date().toISOString(), ...(paymentRef ? { second_payment_ref: paymentRef } : {}) })
    .eq("id", orderId)
    .gt("second_due", 0);
}
