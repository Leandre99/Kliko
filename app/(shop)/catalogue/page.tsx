import Link from "next/link";
import type { Metadata } from "next";
import { getProducts, getStock } from "@/lib/products";
import PassCard from "@/components/PassCard";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Catalogue" };

export default async function Catalogue({ searchParams }: { searchParams: Promise<{ c?: string; q?: string }> }) {
  const { c, q } = await searchParams;
  const [all, stock] = await Promise.all([getProducts(), getStock()]);
  const categories = Array.from(new Set(all.map((p) => p.category)));
  const term = (q ?? "").trim().toLowerCase();
  const list = all.filter(
    (p) =>
      (!c || p.category === c) &&
      (!term || `${p.name} ${p.tagline ?? ""} ${p.category}`.toLowerCase().includes(term))
  );

  return (
    <div className="wrap py-10 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-6 mb-8">
        <h1 className="text-[clamp(32px,5vw,52px)] font-extrabold">{c ?? "Tout le catalogue"}</h1>
        <form className="flex gap-2 w-full sm:w-auto" action="/catalogue">
          {c && <input type="hidden" name="c" value={c} />}
          <input id="q" name="q" defaultValue={q} placeholder="Rechercher un produit" className="field sm:w-72" aria-label="Rechercher" />
          <button className="btn btn-ink">OK</button>
        </form>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 mb-10">
        <Link href="/catalogue" className={`shrink-0 px-4 py-2.5 rounded-full font-semibold ${!c ? "bg-ink text-[var(--bg)]" : "bg-card"}`}>Tout</Link>
        {categories.map((cat) => (
          <Link
            key={cat}
            href={`/catalogue?c=${encodeURIComponent(cat)}`}
            className={`shrink-0 px-4 py-2.5 rounded-full font-semibold ${c === cat ? "bg-ink text-[var(--bg)]" : "bg-card hover:bg-line"}`}
          >
            {cat}
          </Link>
        ))}
      </div>

      {list.length ? (
        <div className="grid gap-x-6 gap-y-10 grid-cols-[repeat(auto-fill,minmax(250px,1fr))]">
          {list.map((p) => (
            <PassCard key={p.id} p={p} stock={stock[p.id]} />
          ))}
        </div>
      ) : (
        <div className="rounded-[22px] bg-card p-10 text-center">
          <p className="text-lg font-semibold">Aucun produit ne correspond.</p>
          <Link href="/catalogue" className="btn btn-ink mt-5">Voir tout le catalogue</Link>
        </div>
      )}
    </div>
  );
}
