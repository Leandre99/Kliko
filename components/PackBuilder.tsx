"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useCart } from "./CartProvider";
import { money } from "@/lib/format";
import type { PackDuration, PackService } from "@/lib/types";

function isLight(hex: string) {
  const h = hex.replace("#", "");
  if (h.length !== 6) return false;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b > 170;
}

export default function PackBuilder({ services, durations, size }: { services: PackService[]; durations: PackDuration[]; size: number }) {
  const { add } = useCart();
  const [picked, setPicked] = useState<string[]>([]);
  const [durationId, setDurationId] = useState<string>(durations.find((d) => d.months === 12)?.id ?? durations[0]?.id ?? "");
  const [twice, setTwice] = useState(true);
  const [added, setAdded] = useState(false);
  const [hint, setHint] = useState("");

  const duration = durations.find((d) => d.id === durationId);
  const canSplit = Boolean(duration?.allow_two_installments);
  const split = canSplit && twice;
  const dueNow = duration ? (split ? Math.ceil(duration.price / 2) : duration.price) : 0;
  const dueLater = duration ? duration.price - dueNow : 0;
  const monthly = duration ? Math.round(duration.price / duration.months) : 0;
  const ready = picked.length === size && Boolean(duration);
  const names = useMemo(() => picked.map((id) => services.find((s) => s.id === id)?.name).filter(Boolean) as string[], [picked, services]);

  function toggle(id: string) {
    setAdded(false);
    setHint("");
    setPicked((p) => {
      if (p.includes(id)) return p.filter((x) => x !== id);
      if (p.length >= size) {
        setHint(`Tu as déjà ${size} services : retire-en un pour en choisir un autre.`);
        return p;
      }
      return [...p, id];
    });
  }

  function addToCart() {
    if (!ready || !duration) return;
    add({
      slug: `pack-${Date.now()}`,
      name: `Pack ${size} abonnements · ${duration.label}${split ? " (1re tranche sur 2)" : ""} : ${names.join(", ")}`,
      price: dueNow,
      color: "#1F3BFF",
      pack: { durationId: duration.id, serviceIds: picked, installments: split ? 2 : 1 },
    });
    setAdded(true);
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] items-start">
      <div className="grid gap-10">
        <section aria-labelledby="step1">
          <div className="flex items-baseline justify-between gap-4 mb-4">
            <h2 id="step1" className="text-2xl font-bold">1. Choisis {size} services</h2>
            <span className={`font-display font-bold text-xl tabular-nums ${picked.length === size ? "text-mint" : ""}`} aria-live="polite">
              {picked.length}/{size}
            </span>
          </div>
          <ul className="grid gap-3 grid-cols-[repeat(auto-fill,minmax(150px,1fr))]">
            {services.map((s) => {
              const on = picked.includes(s.id);
              const full = !on && picked.length >= size;
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => toggle(s.id)}
                    aria-pressed={on}
                    className={`relative w-full min-h-[96px] rounded-2xl border-2 p-4 text-left transition ${on ? "border-transparent shadow-lg" : "border-line bg-[var(--bg)] hover:border-ink"} ${full ? "opacity-45" : ""}`}
                    style={on ? { background: s.color, color: isLight(s.color) ? "#0e0e10" : "#fff" } : undefined}
                  >
                    {!on && <span className="block w-6 h-6 rounded-md mb-3" style={{ background: s.color }} aria-hidden="true" />}
                    {on && (
                      <span className="absolute top-3 right-3 w-7 h-7 rounded-full bg-white text-[#0e0e10] grid place-items-center font-bold" aria-hidden="true">✓</span>
                    )}
                    <span className={`block font-bold text-[17px] leading-tight ${on ? "mt-9" : ""}`}>{s.name}</span>
                    {s.detail && <span className="block text-[13px] opacity-80 mt-1">{s.detail}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
          {hint && <p className="mt-3 text-coral font-semibold" role="status">{hint}</p>}
        </section>

        <section aria-labelledby="step2">
          <h2 id="step2" className="text-2xl font-bold mb-4">2. Choisis ta durée</h2>
          <div className="grid gap-3 grid-cols-[repeat(auto-fit,minmax(118px,1fr))]" role="radiogroup">
            {durations.map((d) => {
              const on = d.id === durationId;
              return (
                <button
                  key={d.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => { setDurationId(d.id); setAdded(false); }}
                  className={`relative rounded-2xl border-2 p-4 text-left min-h-[110px] ${on ? "border-cobalt bg-cobalt text-white" : "border-line bg-[var(--bg)] hover:border-ink"}`}
                >
                  {d.badge && (
                    <span className={`absolute -top-3 left-3 text-[12px] font-bold px-2 py-0.5 rounded-full ${on ? "bg-sun text-[#0e0e10]" : "bg-ink text-[var(--bg)]"}`}>{d.badge}</span>
                  )}
                  <span className="block font-bold">{d.label}</span>
                  <span className="block font-display text-2xl font-bold mt-1 whitespace-nowrap">{money(d.price)}</span>
                  {d.months > 1 && <span className={`block text-[13px] ${on ? "text-white/80" : "text-soft"}`}>soit {money(Math.round(d.price / d.months))}/mois</span>}
                </button>
              );
            })}
          </div>

          {canSplit && duration && (
            <fieldset className="mt-5 rounded-2xl bg-sun text-[#0e0e10] p-5">
              <legend className="sr-only">Mode de paiement de l&apos;année</legend>
              <p className="font-display font-bold text-lg">L&apos;année en 2 fois, sans frais</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <label className={`flex gap-3 items-start rounded-xl p-3 cursor-pointer bg-white ${twice ? "ring-2 ring-[#0e0e10]" : ""}`}>
                  <input type="radio" name="split" checked={twice} onChange={() => setTwice(true)} className="mt-1 w-5 h-5 accent-[#0e0e10]" />
                  <span><b>2 × {money(Math.ceil(duration.price / 2))}</b><br /><span className="text-sm">la 2e tranche dans 30 jours</span></span>
                </label>
                <label className={`flex gap-3 items-start rounded-xl p-3 cursor-pointer bg-white ${!twice ? "ring-2 ring-[#0e0e10]" : ""}`}>
                  <input type="radio" name="split" checked={!twice} onChange={() => setTwice(false)} className="mt-1 w-5 h-5 accent-[#0e0e10]" />
                  <span><b>1 × {money(duration.price)}</b><br /><span className="text-sm">tout de suite</span></span>
                </label>
              </div>
            </fieldset>
          )}
        </section>
      </div>

      <aside className="rounded-[22px] bg-[#0e0e10] text-white p-6 lg:sticky lg:top-24" aria-live="polite">
        <h2 className="text-xl font-bold">Ton pack</h2>
        {names.length ? (
          <ul className="mt-4 flex flex-wrap gap-2">
            {names.map((n) => <li key={n} className="px-3 py-1.5 rounded-full bg-white/10 font-semibold text-[15px]">{n}</li>)}
          </ul>
        ) : (
          <p className="mt-3 text-white/70">Aucun service choisi pour l&apos;instant.</p>
        )}
        {picked.length < size && <p className="mt-3 text-sun font-semibold">Encore {size - picked.length} à choisir</p>}

        {duration && (
          <dl className="mt-6 grid gap-2 border-t border-white/15 pt-5">
            <div className="flex justify-between gap-4"><dt className="text-white/75">Durée</dt><dd className="font-semibold">{duration.label}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-white/75">Prix du pack</dt><dd className="font-semibold whitespace-nowrap">{money(duration.price)}</dd></div>
            {duration.months > 1 && <div className="flex justify-between gap-4"><dt className="text-white/75">Par mois</dt><dd className="font-semibold whitespace-nowrap">{money(monthly)}</dd></div>}
            {split && <div className="flex justify-between gap-4"><dt className="text-white/75">2e tranche (dans 30 j)</dt><dd className="font-semibold whitespace-nowrap">{money(dueLater)}</dd></div>}
            <div className="flex justify-between items-baseline gap-4 mt-2">
              <dt className="font-semibold">À payer aujourd&apos;hui</dt>
              <dd className="font-display text-3xl font-bold whitespace-nowrap">{money(dueNow)}</dd>
            </div>
          </dl>
        )}

        <button onClick={addToCart} disabled={!ready} className="btn btn-sun w-full mt-6 !min-h-[56px] text-[17px] disabled:opacity-40 disabled:cursor-not-allowed">
          {added ? "Ajouté au panier ✓" : ready ? "Ajouter au panier" : `Choisis ${size} services`}
        </button>
        {added && <Link href="/panier" className="btn btn-ghost text-white w-full mt-3">Passer commande</Link>}
        <p className="mt-4 text-[13px] text-white/65">Abonnements activés sur tes propres comptes. Tu nous indiques seulement l&apos;e-mail de chaque compte, jamais ton mot de passe.</p>
      </aside>
    </div>
  );
}
