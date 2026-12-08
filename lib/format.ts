import { market } from "./market";

/** Formate un montant stocké en unités mineures (FCFA entiers, ou centimes d'euro). */
export function money(minor: number): string {
  const m = market();
  if (m.currency === "XOF") {
    return new Intl.NumberFormat("fr-FR").format(minor).replace(/ | /g, " ") + " F";
  }
  const v = minor / 10 ** m.decimals;
  const hasCents = Math.round(minor) % 100 !== 0;
  return (
    new Intl.NumberFormat("fr-FR", {
      minimumFractionDigits: hasCents ? 2 : 0,
      maximumFractionDigits: 2,
    })
      .format(v)
      .replace(/ | /g, " ") + " €"
  );
}

/** Ancien nom, gardé pour compatibilité. */
export const fcfa = money;

/** "59,99" -> 5999 en euros ; "18900" -> 18900 en FCFA. */
export function toMinor(input: string): number | null {
  const s = input.trim().replace(/\s/g, "").replace(",", ".");
  if (!s) return null;
  const n = Number(s);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n * 10 ** market().decimals);
}

/** 5999 -> "59.99" pour pré-remplir un champ de saisie. */
export function fromMinor(minor: number | null | undefined): string {
  if (minor == null) return "";
  const d = market().decimals;
  return d ? (minor / 10 ** d).toFixed(d) : String(minor);
}

export function siteUrl(): string {
  const url =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");
  return url.replace(/\/$/, "");
}

export function waLink(text: string): string {
  const num = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "";
  return `https://wa.me/${num}?text=${encodeURIComponent(text)}`;
}

export function initials(name: string): string {
  return name
    .replace(/[^\p{L}\p{N} ]/gu, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

export const STATUS_LABEL: Record<string, string> = {
  pending: "En attente de paiement",
  paid: "Payée, livraison en cours",
  delivered: "Livrée",
  cancelled: "Annulée",
};
