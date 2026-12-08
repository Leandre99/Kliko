"use client";
import { useState } from "react";

export default function SecondInstallment({ orderId, token, amount, dueDate, card, waUrl }: { orderId: string; token: string; amount: string; dueDate: string; card: boolean; waUrl: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function pay() {
    setBusy(true);
    setError("");
    const res = await fetch(`/api/orders/${orderId}/installment`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ t: token }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json.url) {
      setBusy(false);
      return setError(json.error || "Erreur, réessaie.");
    }
    window.location.href = json.url;
  }

  return (
    <div className="mt-8 rounded-[22px] border-2 border-cobalt p-6">
      <p className="font-display text-xl font-bold">2e tranche : {amount}</p>
      <p className="mt-1 text-soft">À régler avant le {dueDate}. Tu peux la payer dès maintenant.</p>
      <div className="mt-4 flex flex-wrap gap-3">
        {card && (
          <button onClick={pay} disabled={busy} className="btn btn-cobalt disabled:opacity-60">
            {busy ? "Un instant…" : `Payer ${amount} par carte`}
          </button>
        )}
        <a href={waUrl} className="btn btn-ghost">Payer sur WhatsApp</a>
      </div>
      {error && <p className="mt-3 text-coral font-semibold" role="alert">{error}</p>}
    </div>
  );
}
