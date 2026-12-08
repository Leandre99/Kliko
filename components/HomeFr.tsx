import Link from "next/link";
import { market } from "@/lib/market";
import { getPackDurations, getPackServices } from "@/lib/packs";
import { money } from "@/lib/format";
import { hasDb } from "@/lib/supabase";
import { isLight } from "./PassCard";

export default async function HomeFr() {
  const m = market();
  const [services, durations] = await Promise.all([getPackServices(), getPackDurations()]);
  const sample = services.slice(0, m.packSize);
  const year = durations.find((d) => d.allow_two_installments) ?? durations[durations.length - 1];
  const first = durations[0];

  return (
    <>
      <section className="bg-cobalt text-white overflow-hidden">
        <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] items-center py-12 sm:py-16 lg:py-20">
          <div>
            <h1 className="text-[clamp(38px,6vw,64px)] font-extrabold">
              Tes {m.packSize} abonnements.
              <br />
              Un seul paiement.
            </h1>
            <p className="mt-5 text-lg sm:text-xl text-white/85 max-w-xl">{m.heroText}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/composer" className="btn btn-sun text-[17px] !min-h-[54px] !px-7">Composer mon pack</Link>
              <a href="#comment" className="btn btn-ghost text-white !min-h-[54px]">Comment ça marche</a>
            </div>
            {first && year && (
              <ul className="mt-10 grid grid-cols-3 gap-4 max-w-lg">
                <li>
                  <div className="font-display text-2xl sm:text-3xl font-bold whitespace-nowrap">{money(first.price)}</div>
                  <div className="text-sm text-white/75">le pack pour {first.label}</div>
                </li>
                <li>
                  <div className="font-display text-2xl sm:text-3xl font-bold whitespace-nowrap">{money(Math.round(year.price / year.months))}</div>
                  <div className="text-sm text-white/75">par mois sur {year.label}</div>
                </li>
                <li>
                  <div className="font-display text-2xl sm:text-3xl font-bold">2×</div>
                  <div className="text-sm text-white/75">sans frais sur l&apos;année</div>
                </li>
              </ul>
            )}
          </div>

          {/* Le pack dessiné comme un ticket : 5 bandes de couleur, une par service */}
          <div className="relative mx-auto w-full max-w-[460px]" aria-hidden="true">
            <div className="absolute inset-0 translate-x-4 translate-y-4 rotate-3 rounded-[26px] bg-sun" />
            <div className="relative rounded-[26px] bg-white text-[#0e0e10] p-5 sm:p-6 shadow-[0_30px_60px_-30px_rgba(0,0,0,.5)]">
              <div className="flex items-center justify-between">
                <span className="font-display font-bold text-lg">Mon pack</span>
                <span className="font-display font-bold text-lg">{m.packSize}/{m.packSize}</span>
              </div>
              <ul className="mt-4 grid gap-2">
                {sample.map((s) => (
                  <li
                    key={s.id}
                    className="flex items-center justify-between rounded-xl px-4 h-12 font-bold"
                    style={{ background: s.color, color: isLight(s.color) ? "#0e0e10" : "#fff" }}
                  >
                    {s.name}
                    <span className="w-6 h-6 rounded-full bg-white/90 text-[#0e0e10] grid place-items-center text-sm">✓</span>
                  </li>
                ))}
              </ul>
              {year && (
                <div className="mt-5 pt-4 border-t-2 border-dashed border-[#0e0e10]/20 flex items-end justify-between">
                  <span className="text-sm font-semibold">{year.label}, en 2 fois</span>
                  <span className="font-display text-3xl font-bold whitespace-nowrap">2 × {money(Math.ceil(year.price / 2))}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="wrap py-14">
        <h2 className="text-[clamp(28px,4vw,42px)] font-bold">{services.length} services au choix</h2>
        <p className="mt-2 text-soft text-lg">Prends-en {m.packSize}. Même prix quelle que soit ta sélection.</p>
        {!hasDb() && <p className="mt-2 text-sm text-soft">Services et prix d&apos;exemple.</p>}
        <ul className="mt-8 grid gap-3 grid-cols-[repeat(auto-fill,minmax(160px,1fr))]">
          {services.map((s) => (
            <li key={s.id} className="rounded-2xl p-4 min-h-[88px] flex flex-col justify-end font-bold text-[17px]" style={{ background: s.color, color: isLight(s.color) ? "#0e0e10" : "#fff" }}>
              {s.name}
              {s.detail && <span className="text-[13px] font-semibold opacity-80">{s.detail}</span>}
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-card">
        <div className="wrap py-14">
          <h2 className="text-[clamp(28px,4vw,42px)] font-bold">Choisis ta durée</h2>
          <div className="mt-8 grid gap-4 grid-cols-[repeat(auto-fit,minmax(170px,1fr))]">
            {durations.map((d) => (
              <Link key={d.id} href="/composer" className={`relative rounded-[22px] p-5 border-2 ${d.allow_two_installments ? "bg-[#0e0e10] text-white border-[#0e0e10]" : "bg-[var(--bg)] border-line hover:border-ink"}`}>
                {d.badge && <span className="absolute -top-3 left-4 text-[12px] font-bold px-2.5 py-1 rounded-full bg-sun text-[#0e0e10]">{d.badge}</span>}
                <div className="font-bold">{d.label}</div>
                <div className="font-display text-3xl font-bold mt-1 whitespace-nowrap">{money(d.price)}</div>
                <div className={`text-sm mt-1 ${d.allow_two_installments ? "text-white/75" : "text-soft"}`}>
                  {d.months > 1 ? `soit ${money(Math.round(d.price / d.months))}/mois` : "sans engagement"}
                </div>
                {d.allow_two_installments && <div className="mt-3 font-semibold text-sun">ou 2 × {money(Math.ceil(d.price / 2))}</div>}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="comment" className="wrap py-14">
        <h2 className="text-[clamp(28px,4vw,42px)] font-bold mb-10">Comment ça marche</h2>
        <ol className="grid gap-6 md:grid-cols-3">
          {[
            ["Compose", `Choisis ${m.packSize} services parmi le streaming, le sport, la musique et l'IA.`, "#1F3BFF"],
            ["Paie", "Par carte, Apple Pay ou Google Pay. L'année se paie en 2 fois sans frais.", "#FFC700"],
            ["Profite", "On active chaque abonnement sur ton propre compte et on te prévient par e-mail.", "#FF5A4E"],
          ].map(([t, d, c], i) => (
            <li key={t} className="rounded-[22px] bg-[var(--bg)] p-6 border border-line">
              <div className="w-12 h-12 rounded-2xl grid place-items-center font-display font-bold text-xl" style={{ background: c, color: c === "#FFC700" ? "#0e0e10" : "#fff" }}>{i + 1}</div>
              <h3 className="mt-5 text-xl font-bold">{t}</h3>
              <p className="mt-2 text-soft">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-sun text-[#0e0e10]">
        <div className="wrap py-12 grid gap-8 md:grid-cols-[minmax(0,1fr)_auto] items-center">
          <div>
            <h2 className="text-[clamp(26px,3.5vw,38px)] font-bold">L&apos;année en deux fois, sans frais</h2>
            {year && <p className="mt-3 text-lg max-w-2xl">{money(Math.ceil(year.price / 2))} à la commande, {money(year.price - Math.ceil(year.price / 2))} trente jours plus tard. Paiement sécurisé par Stripe.</p>}
          </div>
          <Link href="/composer" className="btn btn-ink text-[17px] !min-h-[54px] !px-7">Composer mon pack</Link>
        </div>
      </section>
    </>
  );
}
