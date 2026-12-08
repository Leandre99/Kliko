import Link from "next/link";
import { notFound } from "next/navigation";
import { hasDb } from "@/lib/supabase";
import { getOrder } from "@/lib/orders";
import { orderLink } from "@/lib/mail";
import { money, STATUS_LABEL } from "@/lib/format";
import { cancelOrder, confirmPayment, confirmSecondPayment, deliverItem, retryAutoDelivery } from "../../actions";
import CopyButton from "@/components/CopyButton";

export const dynamic = "force-dynamic";

export default async function AdminOrder({ params }: { params: Promise<{ id: string }> }) {
  if (!hasDb()) notFound();
  const order = await getOrder((await params).id);
  if (!order) notFound();
  const items = order.order_items ?? [];
  const waNum = (order.customer_phone ?? "").replace(/\D/g, "");

  return (
    <div className="max-w-3xl">
      <Link href="/admin" className="text-soft hover:underline">← Commandes</Link>
      <h1 className="mt-2 text-3xl font-extrabold">{order.ref}</h1>
      <p className="mt-1 font-semibold">{STATUS_LABEL[order.status]} · {money(order.total)} · {order.payment_method}</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-[18px] bg-[var(--bg)] border border-line p-5">
          <div className="text-sm text-soft">Client</div>
          <div className="font-bold">{order.customer_name}</div>
          <div>{order.customer_email}</div>
          {order.customer_phone && <div>{order.customer_phone}</div>}
          {waNum && <a className="inline-block mt-2 underline font-semibold" href={`https://wa.me/${waNum}`}>Ouvrir WhatsApp</a>}
        </div>
        <div className="rounded-[18px] bg-[var(--bg)] border border-line p-5">
          <div className="text-sm text-soft mb-1">Lien de suivi client</div>
          <div className="flex gap-2 items-center">
            <code className="text-[13px] break-all flex-1">{orderLink(order)}</code>
            <CopyButton text={orderLink(order)} />
          </div>
          {order.payment_ref && <div className="text-sm text-soft mt-2 break-all">Réf. paiement : {order.payment_ref}</div>}
        </div>
      </div>

      {order.note && (
        <div className="mt-4 rounded-[18px] bg-[var(--bg)] border border-line p-5">
          <div className="text-sm text-soft mb-1">Infos d&apos;activation du client</div>
          <p className="whitespace-pre-wrap break-words">{order.note}</p>
        </div>
      )}

      {order.installments === 2 && (
        <div className={`mt-4 rounded-[18px] p-5 ${order.second_due > 0 ? "bg-[var(--bg)] border-2 border-cobalt" : "bg-[var(--bg)] border border-line"}`}>
          <div className="text-sm text-soft mb-1">Paiement en 2 fois</div>
          {order.second_due > 0 ? (
            <>
              <p className="font-semibold">
                2e tranche de {money(order.second_due)} à encaisser
                {order.second_due_at ? ` avant le ${new Date(order.second_due_at).toLocaleDateString("fr-FR")}` : ""}
                {order.second_due_at && new Date(order.second_due_at) < new Date() ? " : en retard" : ""}
              </p>
              <form action={confirmSecondPayment} className="mt-3 flex flex-wrap gap-3 items-end">
                <input type="hidden" name="id" value={order.id} />
                <div className="flex-1 min-w-[200px]">
                  <label className="label" htmlFor="second_ref">Réf. du paiement (optionnel)</label>
                  <input id="second_ref" name="ref" className="field" />
                </div>
                <button className="btn btn-ink">Marquer la 2e tranche payée</button>
              </form>
            </>
          ) : (
            <p className="font-semibold">Les deux tranches sont réglées{order.second_paid_at ? ` (2e le ${new Date(order.second_paid_at).toLocaleDateString("fr-FR")})` : ""}.</p>
          )}
        </div>
      )}

      {order.status === "pending" && (
        <div className="mt-6 rounded-[18px] bg-sun text-[#0e0e10] p-5 flex flex-wrap gap-3 items-end">
          <form action={confirmPayment} className="flex flex-wrap gap-3 items-end flex-1">
            <input type="hidden" name="id" value={order.id} />
            <div className="flex-1 min-w-[200px]">
              <label className="label" htmlFor="payment_ref">
                {order.payment_method === "momo" && order.payment_ref
                  ? `Vérifie dans ton historique marchand : ID ${order.payment_ref}, montant ${money(order.total - (order.second_due ?? 0))}`
                  : "Réf. du paiement reçu (optionnel)"}
              </label>
              <input id="payment_ref" name="payment_ref" className="field" placeholder="ID transaction MoMo" defaultValue={order.payment_ref ?? ""} />
            </div>
            <button className="btn btn-ink">Confirmer le paiement</button>
          </form>
          <form action={cancelOrder}>
            <input type="hidden" name="id" value={order.id} />
            <button className="btn btn-ghost">Annuler</button>
          </form>
        </div>
      )}

      <h2 className="mt-10 text-xl font-bold">Articles</h2>
      <ul className="mt-4 grid gap-4">
        {items.map((i) => (
          <li key={i.id} className="rounded-[18px] bg-[var(--bg)] border border-line p-5">
            <div className="flex justify-between gap-3">
              <div>
                <div className="font-bold">{i.quantity} × {i.name}</div>
                <div className="text-sm text-soft">{i.delivery_mode === "auto" ? "Automatique" : "Manuelle"} · {i.delivered ? "livré" : "à livrer"}</div>
              </div>
              <div className="font-bold whitespace-nowrap">{money(i.unit_price * i.quantity)}</div>
            </div>
            {i.delivery_content && <pre className="mt-3 rounded-xl bg-card p-3 whitespace-pre-wrap break-words text-[14px]">{i.delivery_content}</pre>}
            {!i.delivered && order.status !== "pending" && order.status !== "cancelled" && (
              <form action={deliverItem} className="mt-4 grid gap-3">
                <input type="hidden" name="order_id" value={order.id} />
                <input type="hidden" name="item_id" value={i.id} />
                <label className="label !mb-0" htmlFor={`c-${i.id}`}>Contenu à livrer (code, lien, instructions)</label>
                <textarea id={`c-${i.id}`} name="content" rows={3} required className="field" defaultValue={i.delivery_content ?? ""} />
                <button className="btn btn-cobalt justify-self-start">Livrer et prévenir le client</button>
              </form>
            )}
          </li>
        ))}
      </ul>

      {order.status === "paid" && items.some((i) => i.delivery_mode === "auto" && !i.delivered) && (
        <form action={retryAutoDelivery} className="mt-6">
          <input type="hidden" name="id" value={order.id} />
          <button className="btn btn-ink">Relancer la livraison auto (après ajout de stock)</button>
        </form>
      )}
    </div>
  );
}
