"use server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/supabase";
import { ADMIN_COOKIE, isAdminCookie } from "@/lib/admin";
import { autoDeliver, markPaid, markSecondPaid, refreshDeliveredStatus } from "@/lib/orders";
import { toMinor } from "@/lib/format";

async function requireAdmin() {
  const c = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!(await isAdminCookie(c))) throw new Error("Non autorisé");
}

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const int = (f: FormData, k: string) => {
  const v = str(f, k);
  return v === "" ? null : Math.max(0, Math.round(Number(v)));
};

/* ---------- Commandes ---------- */

export async function confirmPayment(f: FormData) {
  await requireAdmin();
  const id = str(f, "id");
  await markPaid(id, str(f, "payment_ref") || undefined);
  revalidatePath(`/admin/commandes/${id}`);
}

export async function retryAutoDelivery(f: FormData) {
  await requireAdmin();
  const id = str(f, "id");
  await autoDeliver(id);
  revalidatePath(`/admin/commandes/${id}`);
}

export async function deliverItem(f: FormData) {
  await requireAdmin();
  const orderId = str(f, "order_id");
  const itemId = str(f, "item_id");
  const content = str(f, "content");
  if (!content) return;
  await db().from("order_items").update({ delivered: true, delivery_content: content }).eq("id", itemId);
  await refreshDeliveredStatus(orderId);
  revalidatePath(`/admin/commandes/${orderId}`);
}

export async function cancelOrder(f: FormData) {
  await requireAdmin();
  const id = str(f, "id");
  await db().from("orders").update({ status: "cancelled" }).eq("id", id);
  revalidatePath(`/admin/commandes/${id}`);
}

/* ---------- Produits ---------- */

function slugify(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}

export async function saveProduct(f: FormData) {
  await requireAdmin();
  const id = str(f, "id");
  const name = str(f, "name");
  if (!name) throw new Error("Nom obligatoire");
  const row = {
    name,
    slug: str(f, "slug") ? slugify(str(f, "slug")) : slugify(name),
    category: str(f, "category") || "Divers",
    tagline: str(f, "tagline") || null,
    description: str(f, "description") || null,
    price: toMinor(str(f, "price")) ?? 0,
    compare_price: toMinor(str(f, "compare_price")),
    duration_label: str(f, "duration_label") || null,
    delivery_mode: str(f, "delivery_mode") === "auto" ? "auto" : "manual",
    color: /^#[0-9a-fA-F]{6}$/.test(str(f, "color")) ? str(f, "color") : "#1F3BFF",
    badge: str(f, "badge") || null,
    featured: f.get("featured") === "on",
    active: f.get("active") === "on",
    sort: int(f, "sort") ?? 100,
    includes: str(f, "includes")
      ? str(f, "includes").split(",").map((s) => s.trim()).filter(Boolean)
      : null,
  };
  const { error } = id ? await db().from("products").update(row).eq("id", id) : await db().from("products").insert(row);
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
  redirect("/admin/produits");
}

export async function deleteProduct(f: FormData) {
  await requireAdmin();
  await db().from("products").delete().eq("id", str(f, "id"));
  revalidatePath("/", "layout");
  redirect("/admin/produits");
}

/* ---------- Stock de codes ---------- */

export async function addCodes(f: FormData) {
  await requireAdmin();
  const productId = str(f, "product_id");
  const lines = str(f, "codes")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 2000);
  if (!productId || !lines.length) return;
  const { error } = await db().from("codes").insert(lines.map((content) => ({ product_id: productId, content })));
  if (error) throw new Error(error.message);
  revalidatePath("/admin/stock");
}

export async function deleteFreeCode(f: FormData) {
  await requireAdmin();
  await db().from("codes").delete().eq("id", str(f, "id")).is("order_id", null);
  revalidatePath("/admin/stock");
}

/* ---------- 2e tranche ---------- */

export async function confirmSecondPayment(f: FormData) {
  await requireAdmin();
  const id = str(f, "id");
  await markSecondPaid(id, str(f, "ref") || "manuel");
  revalidatePath(`/admin/commandes/${id}`);
  revalidatePath("/admin");
}

/* ---------- Pack composé : services et durées ---------- */

export async function savePackService(f: FormData) {
  await requireAdmin();
  const id = str(f, "id");
  const row = {
    name: str(f, "name"),
    detail: str(f, "detail") || null,
    color: /^#[0-9a-fA-F]{6}$/.test(str(f, "color")) ? str(f, "color") : "#1F3BFF",
    active: f.get("active") === "on",
    sort: int(f, "sort") ?? 100,
  };
  if (!row.name) throw new Error("Nom obligatoire");
  const { error } = id ? await db().from("pack_services").update(row).eq("id", id) : await db().from("pack_services").insert(row);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/packs");
  revalidatePath("/composer");
}

export async function deletePackService(f: FormData) {
  await requireAdmin();
  await db().from("pack_services").delete().eq("id", str(f, "id"));
  revalidatePath("/admin/packs");
  revalidatePath("/composer");
}

export async function savePackDuration(f: FormData) {
  await requireAdmin();
  const id = str(f, "id");
  const row = {
    label: str(f, "label"),
    months: Math.max(1, int(f, "months") ?? 1),
    price: toMinor(str(f, "price")) ?? 0,
    compare_price: toMinor(str(f, "compare_price")),
    allow_two_installments: f.get("allow_two_installments") === "on",
    badge: str(f, "badge") || null,
    active: f.get("active") === "on",
    sort: int(f, "sort") ?? 100,
  };
  if (!row.label) throw new Error("Libellé obligatoire");
  const { error } = id ? await db().from("pack_durations").update(row).eq("id", id) : await db().from("pack_durations").insert(row);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/packs");
  revalidatePath("/composer");
}

export async function deletePackDuration(f: FormData) {
  await requireAdmin();
  await db().from("pack_durations").delete().eq("id", str(f, "id"));
  revalidatePath("/admin/packs");
  revalidatePath("/composer");
}
