import Link from "next/link";
import { getProducts, getStock } from "@/lib/products";
import PassCard, { PassVisual } from "@/components/PassCard";
import { hasDb } from "@/lib/supabase";
import { market } from "@/lib/market";
import HomeFr from "@/components/HomeFr";

export const dynamic = "force-dynamic";

export default async function Home() {
  if (market().packBuilder) return <HomeFr />;
  const [products, stock] = await Promise.all([getProducts(), getStock()]);
  const fav = products.filter((p) => p.featured);
  const featured = (fav.length >= 4 ? fav : products).slice(0, fav.length >= 8 ? 8 : 4);
  const categories = Array.from(new Set(products.map((p) => p.category)));
  const fan = (featured.length >= 3 ? featured : products).slice(0, 3);

  return (
    <>
      {/* HERO */}
      <section className="bg-cobalt text-white overflow-hidden">
        <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] items-center py-12 sm:py-16 lg:py-20">
          <div>
            <h1 className="text-[clamp(38px,6vw,64px)] font-extrabold">
              Clique. Paie.
              <br />
              C&apos;est livré.
            </h1>
            <p className="mt-5 text-lg sm:text-xl text-white/85 max-w-xl">
              Cartes cadeaux, abonnements et packs numériques. Tu paies en MTN ou Moov Money, par carte ou sur WhatsApp, et tu reçois ton code en quelques minutes.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/catalogue" className="btn btn-sun text-[17px] !min-h-[54px] !px-7">Voir le catalogue</Link>
              <Link href="/aide" className="btn btn-ghost text-white !min-h-[54px]">Comment ça marche</Link>
            </div>
            <ul className="mt-10 grid grid-cols-3 gap-4 max-w-lg">
              {[
                ["Auto", "livraison des codes en stock"],
                ["3", "façons de payer"],
                ["7 j/7", "support WhatsApp"],
              ].map(([a, b]) => (
                <li key={b}>
                  <div className="font-display text-2xl sm:text-3xl font-bold">{a}</div>
                  <div className="text-sm text-white/75">{b}</div>
                </li>
              ))}
            </ul>
          </div>

          <div className="fan relative h-[300px] sm:h-[380px] lg:h-[440px]" aria-hidden="true">
            {fan[0] && <div className="p1 absolute w-[62%] left-0 top-[16%] -rotate-12 transition-transform duration-500"><PassVisual p={fan[0]} big className="aspect-[4/3]" /></div>}
            {fan[2] && <div className="p3 absolute w-[62%] right-0 top-[20%] rotate-[10deg] transition-transform duration-500"><PassVisual p={fan[2]} big className="aspect-[4/3]" /></div>}
            {fan[1] && <div className="absolute w-[66%] left-[17%] top-[2%] z-10"><PassVisual p={fan[1]} big className="aspect-[4/3] ring-4 ring-white/70" /></div>}
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="border-b border-line">
        <div className="wrap py-5 flex gap-2 overflow-x-auto">
          <Link href="/catalogue" className="shrink-0 px-4 py-2.5 rounded-full bg-ink text-[var(--bg)] font-semibold">Tout</Link>
          {categories.map((c) => (
            <Link key={c} href={`/catalogue?c=${encodeURIComponent(c)}`} className="shrink-0 px-4 py-2.5 rounded-full bg-card font-semibold hover:bg-line">
              {c}
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED */}
      <section className="wrap py-14">
        <div className="flex items-end justify-between gap-4 mb-8">
          <h2 className="text-[clamp(28px,4vw,42px)] font-bold">Les plus demandés</h2>
          <Link href="/catalogue" className="font-semibold underline whitespace-nowrap">Tout voir</Link>
        </div>
        {!hasDb() && <p className="mb-6 text-sm text-soft">Catalogue d&apos;exemple : branche ta base Supabase pour afficher tes vrais produits.</p>}
        <div className="grid gap-x-6 gap-y-10 grid-cols-[repeat(auto-fill,minmax(250px,1fr))]">
          {featured.map((p) => (
            <PassCard key={p.id} p={p} stock={stock[p.id]} />
          ))}
        </div>
      </section>

      {/* HOW */}
      <section className="bg-card">
        <div className="wrap py-14">
          <h2 className="text-[clamp(28px,4vw,42px)] font-bold mb-10">Trois étapes, zéro prise de tête</h2>
          <ol className="grid gap-6 md:grid-cols-3">
            {[
              ["Choisis", "Ajoute tes cartes, abonnements ou packs au panier. Les prix sont en FCFA, sans frais cachés.", "#1F3BFF"],
              ["Paie comme tu veux", "MTN Mobile Money, Moov Money, carte Visa ou Mastercard, ou directement sur WhatsApp.", "#FFC700"],
              ["Reçois", "Les codes en stock arrivent tout de suite par e-mail et sur ta page de commande. Les services sont livrés par notre équipe.", "#FF5A4E"],
            ].map(([t, d, c], i) => (
              <li key={t} className="rounded-[22px] bg-[var(--bg)] p-6 border border-line">
                <div className="w-12 h-12 rounded-2xl grid place-items-center font-display font-bold text-xl" style={{ background: c, color: c === "#FFC700" ? "#0e0e10" : "#fff" }}>
                  {i + 1}
                </div>
                <h3 className="mt-5 text-xl font-bold">{t}</h3>
                <p className="mt-2 text-soft">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* PAIEMENT */}
      <section className="bg-sun text-[#0e0e10]">
        <div className="wrap py-12 grid gap-8 md:grid-cols-[minmax(0,1fr)_auto] items-center">
          <div>
            <h2 className="text-[clamp(26px,3.5vw,38px)] font-bold">Mobile Money, carte ou WhatsApp</h2>
            <p className="mt-3 text-lg max-w-2xl">Paiement Mobile Money sécurisé par FedaPay, carte internationale via Stripe. Tu préfères parler à quelqu&apos;un ? Valide ta commande sur WhatsApp.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            {["MTN MoMo", "Moov Money", "Visa", "Mastercard", "WhatsApp"].map((m) => (
              <span key={m} className="px-4 py-2.5 rounded-xl bg-white font-bold text-[15px] whitespace-nowrap">{m}</span>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
