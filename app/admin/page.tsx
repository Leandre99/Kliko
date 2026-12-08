import Link from "next/link";
import { db, hasDb } from "@/lib/supabase";
import { money, STATUS_LABEL } from "@/lib/format";
import type { Order } from "@/lib/types";
import NoDb from "@/components/NoDb";

export const dynamic = "force-dynamic";

const COLORS: Record<string, string> = {
  pending: "bg-sun text-[#0e0e10]",
  paid: "bg-cobalt text-white",
  delivered: "bg-mint text-white",
  cancelled: "bg-line text-soft",
};

export default async function AdminOrders({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  if (!hasDb()) return <NoDb />;
  const { s } = await searchParams;
  let q = db().from("orders").select("*").order("created_at", { ascending: false }).limit(200);
  if (s) q = q.eq("status", s);
  const { data } = await q;
  const orders = (data ?? []) as Order[];

  const since = new Date();
  since.setDate(since.getDate() - 30);
  const { data: month } = await db().from("orders").select("total,status").gte("created_at", since.toISOString()).in("status", ["paid", "delivered"]);
  const revenue = (month ?? []).reduce((a, o) => a + o.total, 0);
  const { count: toDeliver } = await db().from("orders").select("id", { count: "exact", head: true }).eq("status", "paid");
  const { data: dues } = await db().from("orders").select("second_due, second_due_at").gt("second_due", 0).in("status", ["paid", "delivered"]);
  const dueTotal = (dues ?? []).reduce((a, o) => a + o.second_due, 0);
  const overdue = (dues ?? []).filter((o) => o.second_due_at && new Date(o.second_due_at) < new Date()).length;
  const { count: toCheck } = await db().from("orders").select("id", { count: "exact", head: true }).eq("status", "pending").eq("payment_method", "momo").not("payment_ref", "is", null);

  return (
    <>
      <h1 className="text-3xl font-extrabold">Commandes</h1>
      <div className="mt-6 grid gap-4 grid-cols-[repeat(auto-fit,minmax(200px,1fr))]">
        <Stat label="Chiffre d'affaires 30 j" value={money(revenue)} />
        <Stat label="Commandes payées 30 j" value={String(month?.length ?? 0)} />
        <Stat label="Paiements MoMo à vérifier" value={String(toCheck ?? 0)} hot={(toCheck ?? 0) > 0} />
        {(dues?.length ?? 0) > 0 && (
          <Stat label={`2e tranches à encaisser${overdue ? ` (${overdue} en retard)` : ""}`} value={money(dueTotal)} hot={overdue > 0} />
        )}
        <Stat label="À livrer maintenant" value={String(toDeliver ?? 0)} hot={(toDeliver ?? 0) > 0} />
      </div>

      <div className="mt-8 flex gap-2 overflow-x-auto">
        {[["", "Toutes"], ["pending", "En attente"], ["paid", "À livrer"], ["delivered", "Livrées"], ["cancelled", "Annulées"]].map(([v, l]) => (
          <Link key={v} href={v ? `/admin?s=${v}` : "/admin"} className={`shrink-0 px-4 py-2 rounded-full font-semibold ${(s ?? "") === v ? "bg-ink text-[var(--bg)]" : "bg-[var(--bg)]"}`}>
            {l}
          </Link>
        ))}
      </div>

      <div className="mt-4 overflow-x-auto rounded-[18px] bg-[var(--bg)] border border-line">
        <table className="w-full text-left text-[15px]">
          <thead className="text-soft text-sm">
            <tr>
              <th className="p-3">Réf.</th><th className="p-3">Client</th><th className="p-3">Paiement</th><th className="p-3">Statut</th><th className="p-3 text-right">Total</th><th className="p-3">Date</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-t border-line hover:bg-card">
                <td className="p-3 font-bold whitespace-nowrap"><Link href={`/admin/commandes/${o.id}`} className="underline">{o.ref}</Link></td>
                <td className="p-3">{o.customer_name}<div className="text-soft text-sm">{o.customer_email}</div></td>
                <td className="p-3 capitalize">{o.payment_method}</td>
                <td className="p-3">{o.status === "pending" && o.payment_ref && o.payment_method === "momo" ? (
                  <span className="text-[13px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap bg-coral text-white">Paiement à vérifier</span>
                ) : (
                  <span className={`text-[13px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap ${COLORS[o.status]}`}>{STATUS_LABEL[o.status]}</span>
                )}</td>
                <td className="p-3 text-right font-bold whitespace-nowrap tabular-nums">{money(o.total)}</td>
                <td className="p-3 whitespace-nowrap text-soft">{new Date(o.created_at).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })}</td>
              </tr>
            ))}
            {!orders.length && (
              <tr><td colSpan={6} className="p-8 text-center text-soft">Aucune commande pour l&apos;instant.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

function Stat({ label, value, hot }: { label: string; value: string; hot?: boolean }) {
  return (
    <div className={`rounded-[18px] p-5 ${hot ? "bg-coral text-white" : "bg-[var(--bg)] border border-line"}`}>
      <div className={`text-sm ${hot ? "text-white/85" : "text-soft"}`}>{label}</div>
      <div className="font-display text-2xl font-bold mt-1 whitespace-nowrap">{value}</div>
    </div>
  );
}
