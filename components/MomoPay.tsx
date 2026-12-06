"use client";
import { useState } from "react";
import CopyButton from "./CopyButton";

export default function MomoPay({ orderId, token, amount, ref, declared }: { orderId: string; token: string; amount: string; ref: string; declared: string | null }) {
  const merchant = process.env.NEXT_PUBLIC_MOMO_MERCHANT ?? "";
  const name = process.env.NEXT_PUBLIC_MOMO_MERCHANT_NAME ?? "Kliko";
  const [sent, setSent] = useState(Boolean(declared));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    const res = await fetch(`/api/orders/${orderId}/momo`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ t: token, txId: f.get("txId"), payer: f.get("payer") }),
    });
    const json = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(json.error || "Erreur, réessaie.");
    setSent(true);
  }

  return (
    <div className="mt-8 rounded-[22px] bg-sun text-[#0e0e10] p-6">
      <p className="font-display text-xl font-bold">Paie {amount} par Mobile Money</p>
      <ol className="mt-4 grid gap-3 text-[16px]">
        <li className="flex flex-wrap items-center gap-2">
          <span className="font-bold">1.</span> Ouvre ton menu Mobile Money et choisis <b>Paiement marchand</b>.
        </li>
        <li className="flex flex-wrap items-center gap-2">
          <span className="font-bold">2.</span> Numéro marchand : <b className="font-display text-lg tabular-nums">{merchant}</b> ({name})
          <CopyButton text={merchant} />
        </li>
        <li className="flex flex-wrap items-center gap-2">
          <span className="font-bold">3.</span> Montant exact : <b>{amount}</b>, motif : <b>{ref}</b>
        </li>
        <li><span className="font-bold">4.</span> Entre ci-dessous l&apos;ID de transaction reçu par SMS.</li>
      </ol>

      {sent ? (
        <p className="mt-5 rounded-xl bg-white/70 p-4 font-semibold" role="status">
          Merci ! Ton paiement{declared ? ` (ID ${declared})` : ""} est en cours de vérification. Tu recevras ta livraison dès qu&apos;il est confirmé.
        </p>
      ) : (
        <form onSubmit={submit} className="mt-5 grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-end">
          <div>
            <label className="label" htmlFor="txId">ID de transaction</label>
            <input id="txId" name="txId" required minLength={4} className="field !bg-white" placeholder="ex. 7612345678" />
          </div>
          <div>
            <label className="label" htmlFor="payer">Numéro qui a payé</label>
            <input id="payer" name="payer" type="tel" className="field !bg-white" placeholder="01 00 00 00 00" />
          </div>
          <button disabled={busy} className="btn btn-ink !min-h-[48px] disabled:opacity-60">{busy ? "Envoi…" : "J'ai payé"}</button>
          {error && <p className="sm:col-span-3 text-[#b3261e] font-semibold" role="alert">{error}</p>}
        </form>
      )}
    </div>
  );
}
