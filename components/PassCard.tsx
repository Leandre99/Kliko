import Link from "next/link";
import type { Product } from "@/lib/types";
import { money, initials } from "@/lib/format";
import AddToCart from "./AddToCart";

export function isLight(hex: string) {
  const h = hex.replace("#", "");
  if (h.length !== 6) return false;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b > 170;
}

/** Visuel "ticket" d'un produit, sans image externe. */
export function PassVisual({ p, className = "", big = false }: { p: Pick<Product, "name" | "color" | "category" | "duration_label"> & { includes?: string[] | null }; className?: string; big?: boolean }) {
  return (
    <div className={`pass ${isLight(p.color) ? "on-light" : ""} ${className}`} style={{ background: p.color }}>
      <span className="notch" style={{ left: -11 }} />
      <span className="notch" style={{ right: -11 }} />
      <span className="perf" />
      <div className={`flex flex-col h-full ${big ? "p-5 sm:p-7" : "p-5"}`}>
        <div className="flex items-start justify-between gap-3">
          <span className={`font-semibold opacity-85 ${big ? "text-base" : "text-[13px]"}`}>{p.category}</span>
          <span className={`font-display font-bold opacity-90 ${big ? "text-3xl" : "text-xl"}`}>{p.includes?.length ? `${p.includes.length} en 1` : initials(p.name)}</span>
        </div>
        <div className={`mt-auto font-display font-bold leading-[1.05] ${big ? "text-[clamp(18px,2.4vw,28px)]" : "text-lg"} line-clamp-2`} style={{ paddingBottom: "30%" }}>
          {p.name}
        </div>
        <div className={`absolute left-5 right-5 bottom-4 flex justify-between font-semibold ${big ? "text-base" : "text-[13px]"} opacity-90`}>
          <span>{p.duration_label ?? ""}</span>
          <span>KLIKO</span>
        </div>
      </div>
    </div>
  );
}

export default function PassCard({ p, stock }: { p: Product; stock?: number }) {
  const out = p.delivery_mode === "auto" && stock === 0;
  return (
    <article className="group flex flex-col">
      <Link href={`/produit/${p.slug}`} className="block">
        <PassVisual p={p} className="aspect-[4/3] transition-transform duration-300 group-hover:-translate-y-1 group-hover:rotate-[-1deg]" />
      </Link>
      <div className="pt-4 flex flex-col gap-1 flex-1">
        <div className="flex flex-wrap gap-2">
          {p.badge && p.badge !== "Livraison instantanée" && <span className="text-[12px] font-bold px-2.5 py-1 rounded-full bg-sun text-[#0e0e10]">{p.badge}</span>}
          <span className="text-[12px] font-semibold px-2.5 py-1 rounded-full bg-card">
            {p.delivery_mode === "auto" ? "Livraison instantanée" : "Livré par notre équipe"}
          </span>
        </div>
        <Link href={`/produit/${p.slug}`} className="font-bold text-[17px] mt-1 hover:underline">{p.name}</Link>
        {p.includes?.length ? (
          <ul className="flex flex-wrap gap-1.5 mt-1" aria-label="Inclus">
            {p.includes.map((s) => (
              <li key={s} className="text-[13px] font-semibold px-2 py-0.5 rounded-md border border-line">{s}</li>
            ))}
          </ul>
        ) : (
          p.tagline && <p className="text-soft text-[15px]">{p.tagline}</p>
        )}
        <div className="mt-auto pt-3 flex items-center justify-between gap-3">
          <div className="whitespace-nowrap">
            <span className="font-display font-bold text-xl">{money(p.price)}</span>
            {p.compare_price && p.compare_price > p.price && (
              <span className="ml-2 text-soft line-through text-sm">{money(p.compare_price)}</span>
            )}
          </div>
          {out ? (
            <span className="text-sm font-semibold text-coral">Rupture</span>
          ) : (
            <AddToCart p={p} compact />
          )}
        </div>
      </div>
    </article>
  );
}
