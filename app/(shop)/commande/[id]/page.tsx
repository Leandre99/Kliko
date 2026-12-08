import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { hasDb } from "@/lib/supabase";
import { getOrder, markPaid } from "@/lib/orders";
import { getFedapayStatus } from "@/lib/fedapay";
import { money, STATUS_LABEL, waLink } from "@/lib/format";
import CopyButton from "@/components/CopyButton";
import MomoPay from "@/components/MomoPay";
import SecondInstallment from "@/components/SecondInstallment";
import { market } from "@/lib/market";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Ma commande", robots: { index: false } };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ t?: string }> };

export default async function OrderPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { t } = await searchParams;
  if (!hasDb()) notFound();
  let order = await getOrder(id);
  if (!order || !t || order.access_token !== t) notFound();

  // Filet de sécurité si le webhook FedaPay n'est pas encore arrivé
  if (order.status === "pending" && order.payment_method === "fedapay" && order.payment_ref) {
    if ((await getFedapayStatus(order.payment_ref)) === "approved") {
      await markPaid(order.id);
      order = (await getOrder(id))!;
    }
  }

  const items = order.order_items ?? [];
  const secondDue = order.second_due ?? 0;
  const dueNow = order.total - (order.installments === 2 && !order.second_paid_at ? secondDue : 0);
  const dueDate = order.second_due_at ? new Date(order.second_due_at).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "";
  const steps = ["pending", "paid", "delivered"];
  const current = steps.indexOf(order.status);

  return (
    <div className="wrap py-10 sm:py-14 max-w-3xl">
      <p className="text-soft font-semibold">Commande {order.ref}</p>
      <h1 className="mt-1 text-[clamp(30px,5vw,48px)] font-extrabold">{STATUS_LABEL[order.status]}</h1>

      {order.status !== "cancelled" && (
        <ol className="mt-8 grid grid-cols-3 gap-2">
          {["Commande", "Paiement", "Livraison"].map((s, i) => (
            <li key={s}>
              <div className={`h-2 rounded-full ${i <= current ? "bg-cobalt" : "bg-line"}`} />
              <div className={`mt-2 text-sm font-semibold ${i <= current ? "" : "text-soft"}`}>{s}</div>
            </li>
          ))}
        </ol>
      )}

      {order.status === "pending" && order.payment_method === "momo" && (
        <MomoPay orderId={order.id} token={order.access_token} amount={money(dueNow)} ref={order.ref} declared={order.payment_ref} />
      )}

      {order.status === "pending" && order.payment_method === "whatsapp" && (
        <div className="mt-8 rounded-[22px] bg-sun text-[#0e0e10] p-6">
          <p className="font-bold text-lg">Paiement à finaliser sur WhatsApp</p>
          <p className="mt-1">Envoie-nous ta référence {order.ref}, on te donne le numéro Mobile Money à payer.</p>
          <a className="btn btn-ink mt-4" href={waLink(`Bonjour, je veux payer ma commande ${order.ref} (${money(dueNow)}).`)}>Écrire sur WhatsApp</a>
        </div>
      )}

      {secondDue > 0 && (order.status === "paid" || order.status === "delivered") && (
        <SecondInstallment
          orderId={order.id}
          token={order.access_token}
          amount={money(secondDue)}
          dueDate={dueDate}
          card={market().payments.includes("stripe")}
          waUrl={waLink(`Bonjour, je veux payer la 2e tranche de ma commande ${order.ref} (${money(secondDue)}).`)}
        />
      )}

      <ul className="mt-10 grid gap-4">
        {items.map((i) => (
          <li key={i.id} className="rounded-[22px] border border-line p-5">
            <div className="flex justify-between gap-4">
              <div>
                <div className="font-bold">{i.quantity} × {i.name}</div>
                <div className="text-sm text-soft">{i.delivery_mode === "auto" ? "Livraison automatique" : "Livré par notre équipe"}</div>
              </div>
              <div className="font-bold whitespace-nowrap tabular-nums">{money(i.unit_price * i.quantity)}</div>
            </div>
            {i.delivery_content ? (
              <div className="mt-4 rounded-2xl bg-card p-4">
                <div className="flex items-center justify-between gap-3 mb-2">
                  <span className="text-sm font-semibold">Ta livraison</span>
                  <CopyButton text={i.delivery_content} />
                </div>
                <pre className="whitespace-pre-wrap break-words font-mono text-[15px]">{i.delivery_content}</pre>
              </div>
            ) : order.status !== "pending" ? (
              <p className="mt-3 text-sm text-soft">En préparation : tu recevras un e-mail dès que c&apos;est prêt.</p>
            ) : null}
          </li>
        ))}
      </ul>

      <div className="mt-6 flex justify-between items-baseline border-t border-line pt-5">
        <span className="font-semibold">Total</span>
        <span className="font-display text-2xl font-bold whitespace-nowrap">{money(order.total)}</span>
      </div>
      {order.installments === 2 && (
        <p className="mt-2 text-soft text-right">
          {order.status === "pending"
            ? `Payé en 2 fois : ${money(dueNow)} à la commande, puis ${money(secondDue)} dans 30 jours`
            : secondDue > 0
              ? `Payé en 2 fois : ${money(order.total - secondDue)} réglé, ${money(secondDue)} restant`
              : "Payé en 2 fois : tout est réglé"}
        </p>
      )}

      <p className="mt-10 text-soft">
        Garde le lien de cette page : il donne accès à tes codes. Un souci ?{" "}
        <a className="underline" href={waLink(`Bonjour, j'ai une question sur ma commande ${order.ref}.`)}>Écris-nous sur WhatsApp</a>.
      </p>
      <Link href="/catalogue" className="btn btn-ink mt-6">Continuer mes achats</Link>
    </div>
  );
}
