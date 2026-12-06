import "server-only";
import { db, hasDb } from "./supabase";
import { SAMPLE_PRODUCTS } from "./sample";
import type { Product } from "./types";

export async function getProducts(opts: { all?: boolean } = {}): Promise<Product[]> {
  if (!hasDb()) return opts.all ? SAMPLE_PRODUCTS : SAMPLE_PRODUCTS.filter((p) => p.active);
  let q = db().from("products").select("*").order("sort").order("created_at");
  if (!opts.all) q = q.eq("active", true);
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as Product[];
}

export async function getProduct(slug: string): Promise<Product | null> {
  if (!hasDb()) return SAMPLE_PRODUCTS.find((p) => p.slug === slug && p.active) ?? null;
  const { data } = await db().from("products").select("*").eq("slug", slug).eq("active", true).maybeSingle();
  return (data as Product) ?? null;
}

export async function getProductsBySlugs(slugs: string[]): Promise<Product[]> {
  if (!hasDb()) return SAMPLE_PRODUCTS.filter((p) => slugs.includes(p.slug));
  const { data, error } = await db().from("products").select("*").in("slug", slugs).eq("active", true);
  if (error) throw error;
  return (data ?? []) as Product[];
}

/** Stock disponible pour les produits en livraison automatique. */
export async function getStock(): Promise<Record<string, number>> {
  if (!hasDb()) return {};
  const { data } = await db().from("codes").select("product_id").is("order_id", null);
  const out: Record<string, number> = {};
  for (const r of data ?? []) out[r.product_id] = (out[r.product_id] ?? 0) + 1;
  return out;
}
