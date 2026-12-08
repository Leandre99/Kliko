import "server-only";
import { db, hasDb } from "./supabase";
import { market } from "./market";
import type { PackChoice, PackDuration, PackService } from "./types";

// Données d'exemple tant que la base n'est pas branchée (mode démo).
const SAMPLE_SERVICES: PackService[] = [
  ["Netflix", "#E50914"], ["Prime Video", "#00A8E1"], ["Spotify", "#1DB954"], ["beIN Sports", "#5C2D91"],
  ["DAZN", "#0C161C"], ["ChatGPT", "#10A37F"], ["Claude", "#D97757"], ["Gemini Pro", "#4285F4"],
  ["Canal+", "#111111"], ["YouTube Premium", "#FF0000"],
].map(([name, color], i) => ({ id: `s${i}`, name, detail: null, color, active: true, sort: i }));

const SAMPLE_DURATIONS: PackDuration[] = [
  [1, "1 mois", 5999, false, null], [2, "2 mois", 13499, false, null], [3, "3 mois", 18999, false, null],
  [6, "6 mois", 32999, false, "Populaire"], [12, "1 an", 60000, true, "Payable en 2 fois"],
].map(([months, label, price, two, badge], i) => ({
  id: `d${i}`, months: months as number, label: label as string, price: price as number, compare_price: null,
  allow_two_installments: two as boolean, badge: badge as string | null, active: true, sort: i,
}));

export async function getPackServices(all = false): Promise<PackService[]> {
  if (!hasDb()) return SAMPLE_SERVICES;
  let q = db().from("pack_services").select("*").order("sort").order("created_at");
  if (!all) q = q.eq("active", true);
  const { data } = await q;
  return (data ?? []) as PackService[];
}

export async function getPackDurations(all = false): Promise<PackDuration[]> {
  if (!hasDb()) return SAMPLE_DURATIONS;
  let q = db().from("pack_durations").select("*").order("sort").order("months");
  if (!all) q = q.eq("active", true);
  const { data } = await q;
  return (data ?? []) as PackDuration[];
}

export interface PricedPack {
  name: string;
  price: number;      // prix total du pack
  dueNow: number;     // à payer maintenant
  dueLater: number;   // 2e tranche (0 si paiement en une fois)
  months: number;
  services: string[];
}

/** Recalcule un pack côté serveur : jamais de confiance dans le prix envoyé par le navigateur. */
export async function pricePack(choice: PackChoice): Promise<PricedPack | null> {
  const size = market().packSize;
  const ids = Array.from(new Set((choice.serviceIds ?? []).map(String)));
  if (ids.length !== size) return null;
  const [services, durations] = await Promise.all([getPackServices(), getPackDurations()]);
  const duration = durations.find((d) => d.id === String(choice.durationId));
  const picked = ids.map((id) => services.find((s) => s.id === id)).filter(Boolean) as PackService[];
  if (!duration || picked.length !== size) return null;
  const two = choice.installments === 2 && duration.allow_two_installments;
  const dueNow = two ? Math.ceil(duration.price / 2) : duration.price;
  const names = picked.map((s) => s.name);
  return {
    name: `Pack ${size} abonnements · ${duration.label} : ${names.join(", ")}`,
    price: duration.price,
    dueNow,
    dueLater: duration.price - dueNow,
    months: duration.months,
    services: names,
  };
}
