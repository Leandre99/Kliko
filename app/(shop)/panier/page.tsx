"use client";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/components/CartProvider";
import { money } from "@/lib/format";
import { market } from "@/lib/market";
import type { PaymentMethod } from "@/lib/types";

const M = market();
const MERCHANT = process.env.NEXT_PUBLIC_MOMO_MERCHANT;
const ALL_METHODS: { id: PaymentMethod; title: string; desc: string }[] = [
  ...(MERCHANT
    ? [{ id: "momo" as PaymentMethod, title: "Mobile Money direct", desc: `Paie sur notre numéro marchand ${MERCHANT}, sans frais` }]
    : []),
  { id: "fedapay", title: "Mobile Money", desc: "MTN MoMo, Moov Money ou carte, via FedaPay" },
  {
    id: "stripe",
    title: "Carte bancaire",
    desc: M.id === "fr" ? "Visa, Mastercard, Apple Pay ou Google Pay, paiement sécurisé" : "Visa, Mastercard, partout dans le monde",
  },
  { id: "whatsapp", title: "Sur WhatsApp", desc: "On finalise le paiement avec toi en message" },
];
const METHODS = ALL_METHODS.filter((m) => M.payments.includes(m.id));

export default function CartPage() {
  const { lines, total, setQty, remove, clear, ready } = useCart();
  const [method, setMethod] = useState<PaymentMethod>(METHODS[0]?.id ?? "whatsapp");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [waDone, setWaDone] = useState<{ url: string; orderUrl: string } | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const f = new FormData(e.currentTarget);
    setBusy(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          method,
          name: f.get("name"),
          email: f.get("email"),
          phone: f.get("phone"),
          note: f.get("note"),
          items: lines.map((l) => (l.pack ? { slug: l.slug, pack: l.pack } : { slug: l.slug, qty: l.qty })),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Erreur");
      clear();
      if (method === "whatsapp") {
        setWaDone(json);
        window.location.href = json.url;
      } else {
        window.location.href = json.url;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur");
      setBusy(false);
    }
  }

  if (waDone)
    return (
      <div className="wrap py-16 max-w-xl">
        <h1 className="text-4xl font-extrabold">Commande enregistrée</h1>
        <p className="mt-4 text-lg">Ouvre WhatsApp pour envoyer ta commande, on te donne les instructions de paiement tout de suite.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={waDone.url} className="btn btn-cobalt">Ouvrir WhatsApp</a>
          <a href={waDone.orderUrl} className="btn btn-ghost">Suivre ma commande</a>
        </div>
      </div>
    );

  if (ready && !lines.length)
    return (
      <div className="wrap py-20 text-center">
        <h1 className="text-4xl font-extrabold">Ton panier est vide</h1>
        <p className="mt-3 text-soft text-lg">{M.packBuilder ? "Compose ton pack de 5 abonnements en une minute." : "Cartes cadeaux, abonnements, packs : tout est dans le catalogue."}</p>
        <Link href={M.packBuilder ? "/composer" : "/catalogue"} className="btn btn-cobalt mt-8">{M.packBuilder ? "Composer mon pack" : "Voir le catalogue"}</Link>
      </div>
    );

  return (
    <div className="wrap py-10 sm:py-14">
      <h1 className="text-[clamp(32px,5vw,52px)] font-extrabold mb-8">Ton panier</h1>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] items-start">
        <ul className="divide-y divide-line border-y border-line">
          {lines.map((l) => (
            <li key={l.slug} className="py-5 flex items-center gap-4">
              <span className="w-16 h-12 rounded-xl shrink-0" style={{ background: l.color }} aria-hidden="true" />
              <div className="flex-1">
                {l.pack ? (
                  <>
                    <span className="font-bold">{l.name}</span>
                    <div className="text-soft text-sm">{l.pack.installments === 2 ? "Payé en 2 fois : 1re tranche aujourd'hui" : "Payé en une fois"}</div>
                  </>
                ) : (
                  <>
                    <Link href={`/produit/${l.slug}`} className="font-bold hover:underline">{l.name}</Link>
                    <div className="text-soft text-sm whitespace-nowrap">{money(l.price)} l&apos;unité</div>
                  </>
                )}
              </div>
              {!l.pack && (
                <div className="flex items-center rounded-full border-2 border-line h-11">
                  <button className="w-10 h-full font-bold" onClick={() => setQty(l.slug, l.qty - 1)} aria-label="Moins">−</button>
                  <span className="w-6 text-center font-bold tabular-nums">{l.qty}</span>
                  <button className="w-10 h-full font-bold" onClick={() => setQty(l.slug, l.qty + 1)} aria-label="Plus">+</button>
                </div>
              )}
              <div className="hidden sm:block w-28 text-right font-bold whitespace-nowrap tabular-nums">{money(l.price * l.qty)}</div>
              <button onClick={() => remove(l.slug)} className="w-11 h-11 rounded-full hover:bg-card text-xl" aria-label={`Retirer ${l.name}`}>×</button>
            </li>
          ))}
        </ul>

        <form onSubmit={onSubmit} className="rounded-[22px] bg-card p-6 sm:p-7 lg:sticky lg:top-24">
          <div className="flex justify-between items-baseline">
            <span className="font-semibold">{lines.some((l) => l.pack?.installments === 2) ? "À payer aujourd'hui" : "Total"}</span>
            <span className="font-display text-3xl font-bold whitespace-nowrap">{money(total)}</span>
          </div>

          <div className="mt-6 grid gap-4">
            <div>
              <label className="label" htmlFor="name">Nom complet</label>
              <input id="name" name="name" required className="field" autoComplete="name" />
            </div>
            <div>
              <label className="label" htmlFor="email">{M.id === "fr" ? "E-mail (confirmation et suivi)" : "E-mail (tes codes arrivent ici)"}</label>
              <input id="email" name="email" type="email" required className="field" autoComplete="email" />
            </div>
            <div>
              <label className="label" htmlFor="phone">Téléphone / WhatsApp</label>
              <input id="phone" name="phone" type="tel" className="field" autoComplete="tel" placeholder={M.phonePlaceholder} />
            </div>
            <div>
              <label className="label" htmlFor="note">Comptes à activer (pour les packs)</label>
              <textarea id="note" name="note" rows={3} className="field" placeholder={"Netflix : moi@gmail.com\nSpotify : moi@gmail.com"} />
              <p className="mt-1 text-[13px] text-soft">Indique seulement les e-mails. Ne donne jamais tes mots de passe.</p>
            </div>
          </div>

          <fieldset className="mt-6">
            <legend className="label">Paiement</legend>
            <div className="grid gap-2">
              {METHODS.map((m) => (
                <label key={m.id} className={`flex gap-3 items-start rounded-2xl border-2 p-4 cursor-pointer bg-[var(--bg)] ${method === m.id ? "border-cobalt" : "border-transparent"}`}>
                  <input type="radio" name="method" value={m.id} checked={method === m.id} onChange={() => setMethod(m.id)} className="mt-1 accent-[#1F3BFF] w-5 h-5" />
                  <span>
                    <span className="block font-bold">{m.title}</span>
                    <span className="block text-sm text-soft">{m.desc}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          {M.id === "fr" && (
            <label className="mt-6 flex gap-3 items-start text-[14px]">
              <input type="checkbox" required className="mt-0.5 w-5 h-5 accent-[#1F3BFF] shrink-0" />
              <span>
                Je demande l&apos;activation immédiate de mes abonnements et je reconnais perdre mon droit de rétractation une fois l&apos;activation faite (
                <Link href="/retractation" className="underline">en savoir plus</Link>).
              </span>
            </label>
          )}

          {error && <p className="mt-4 rounded-xl bg-coral/10 text-coral font-semibold p-3" role="alert">{error}</p>}

          <button disabled={busy} className="btn btn-cobalt w-full mt-6 !min-h-[56px] text-[17px] disabled:opacity-60">
            {busy ? "Un instant…" : method === "whatsapp" ? "Commander sur WhatsApp" : `Payer ${money(total)}`}
          </button>
          <p className="mt-3 text-[13px] text-soft">En commandant, tu acceptes nos <Link href="/cgv" className="underline">conditions de vente</Link>.</p>
        </form>
      </div>
    </div>
  );
}
