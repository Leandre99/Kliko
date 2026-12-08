import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProduct, getProducts, getStock } from "@/lib/products";
import { PassVisual } from "@/components/PassCard";
import PassCard from "@/components/PassCard";
import AddToCart from "@/components/AddToCart";
import { money } from "@/lib/format";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  return p ? { title: p.name, description: p.tagline ?? p.description ?? undefined } : {};
}

export default async function ProductPage({ params }: Props) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  const [all, stock] = await Promise.all([getProducts(), getStock()]);
  const related = all.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4);
  const out = p.delivery_mode === "auto" && stock[p.id] === 0;

  return (
    <div className="wrap py-8 sm:py-12">
      <nav className="text-sm text-soft mb-6">
        <Link href="/catalogue" className="hover:underline">Catalogue</Link> /{" "}
        <Link href={`/catalogue?c=${encodeURIComponent(p.category)}`} className="hover:underline">{p.category}</Link>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2 items-start">
        <PassVisual p={p} big className="aspect-[4/3] w-full shadow-[0_30px_60px_-30px_rgba(0,0,0,.45)]" />

        <div>
          <h1 className="text-[clamp(30px,4.5vw,48px)] font-extrabold">{p.name}</h1>
          {p.tagline && <p className="mt-3 text-lg text-soft">{p.tagline}</p>}

          <div className="mt-6 flex items-baseline gap-3 whitespace-nowrap">
            <span className="font-display text-4xl font-bold">{money(p.price)}</span>
            {p.compare_price && p.compare_price > p.price && <span className="text-soft line-through text-lg">{money(p.compare_price)}</span>}
          </div>

          {p.includes?.length ? (
            <div className="mt-6">
              <h2 className="font-bold mb-2">Ce pack contient</h2>
              <ul className="grid gap-2 sm:grid-cols-2">
                {p.includes.map((s) => (
                  <li key={s} className="flex items-center gap-2 rounded-xl bg-card px-3 py-2.5 font-semibold">
                    <span className="w-5 h-5 rounded-full bg-mint text-white grid place-items-center text-[12px]" aria-hidden="true">✓</span>
                    {s}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-sm text-soft">Activé sur tes propres comptes : tu nous donnes seulement l&apos;e-mail de chaque compte, jamais ton mot de passe.</p>
            </div>
          ) : null}

          <dl className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-card p-4">
              <dt className="text-sm text-soft">Livraison</dt>
              <dd className="font-bold">{p.delivery_mode === "auto" ? "Instantanée, par e-mail" : "Par notre équipe, sous 24 h"}</dd>
            </div>
            <div className="rounded-2xl bg-card p-4">
              <dt className="text-sm text-soft">Durée</dt>
              <dd className="font-bold">{p.duration_label ?? "—"}</dd>
            </div>
          </dl>

          <div className="mt-8">
            {out ? (
              <div className="rounded-2xl border-2 border-coral p-4 font-semibold">
                Rupture de stock pour le moment. Écris-nous sur WhatsApp pour être prévenu du retour.
              </div>
            ) : (
              <AddToCart p={p} />
            )}
          </div>

          {p.description && (
            <div className="mt-10">
              <h2 className="text-xl font-bold mb-2">Détails</h2>
              <p className="text-[17px] leading-relaxed whitespace-pre-line">{p.description}</p>
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="text-[clamp(24px,3vw,34px)] font-bold mb-8">Dans la même catégorie</h2>
          <div className="grid gap-x-6 gap-y-10 grid-cols-[repeat(auto-fill,minmax(230px,1fr))]">
            {related.map((r) => (
              <PassCard key={r.id} p={r} stock={stock[r.id]} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
