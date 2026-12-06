export function fcfa(n: number): string {
  return new Intl.NumberFormat("fr-FR").format(n).replace(/ | /g, " ") + " F";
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
