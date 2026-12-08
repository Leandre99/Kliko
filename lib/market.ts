// Un même code, deux boutiques : NEXT_PUBLIC_MARKET=bj (Bénin, FCFA) ou fr (France, euros).
import type { PaymentMethod } from "./types";

export type MarketId = "bj" | "fr";

export interface Market {
  id: MarketId;
  brand: string;
  currency: "XOF" | "EUR";
  /** nombre de décimales de la devise : les prix sont stockés en unités mineures (centimes pour l'euro) */
  decimals: 0 | 2;
  locale: string;
  city: string;
  payments: PaymentMethod[];
  paymentBadges: string[];
  packBuilder: boolean;
  /** nombre exact de services à choisir dans un pack composé */
  packSize: number;
  tagline: string;
  heroText: string;
  phonePlaceholder: string;
}

const MARKETS: Record<MarketId, Market> = {
  bj: {
    id: "bj",
    brand: "Kliko",
    currency: "XOF",
    decimals: 0,
    locale: "fr-FR",
    city: "Cotonou, Bénin",
    payments: ["momo", "fedapay", "stripe", "whatsapp"],
    paymentBadges: ["MTN MoMo", "Moov Money", "Visa", "Mastercard", "WhatsApp"],
    packBuilder: false,
    packSize: 5,
    tagline: "Clique. Paie. C'est livré.",
    heroText:
      "Cartes cadeaux, abonnements et packs numériques. Tu paies en MTN ou Moov Money, par carte ou sur WhatsApp, et tu reçois ton code en quelques minutes.",
    phonePlaceholder: "+229 01 00 00 00 00",
  },
  fr: {
    id: "fr",
    brand: "Kliko",
    currency: "EUR",
    decimals: 2,
    locale: "fr-FR",
    city: "France",
    payments: ["stripe", "whatsapp"],
    paymentBadges: ["Visa", "Mastercard", "Apple Pay", "Google Pay", "WhatsApp"],
    packBuilder: true,
    packSize: 5,
    tagline: "Tes 5 abonnements. Un seul paiement.",
    heroText:
      "Choisis 5 services parmi le streaming, le sport et l'IA, choisis ta durée, et paie une seule fois. L'année se règle en deux fois sans frais.",
    phonePlaceholder: "+33 6 00 00 00 00",
  },
};

export function market(): Market {
  const id = (process.env.NEXT_PUBLIC_MARKET === "fr" ? "fr" : "bj") as MarketId;
  const m = MARKETS[id];
  return { ...m, brand: process.env.NEXT_PUBLIC_BRAND || m.brand };
}
