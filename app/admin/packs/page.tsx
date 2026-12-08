import { notFound } from "next/navigation";
import { hasDb } from "@/lib/supabase";
import { market } from "@/lib/market";
import { getPackDurations, getPackServices } from "@/lib/packs";
import { fromMinor, money } from "@/lib/format";
import NoDb from "@/components/NoDb";
import { deletePackDuration, deletePackService, savePackDuration, savePackService } from "../actions";
import type { PackDuration, PackService } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminPacks() {
  const m = market();
  if (!m.packBuilder) notFound();
  if (!hasDb()) return <NoDb />;
  const [services, durations] = await Promise.all([getPackServices(true), getPackDurations(true)]);
  const activeServices = services.filter((s) => s.active).length;

  return (
    <div className="grid gap-12">
      <section>
        <h1 className="text-3xl font-extrabold">Durées et prix du pack</h1>
        <p className="mt-2 text-soft">Le client choisit {m.packSize} services, puis une durée. Le prix dépend uniquement de la durée.</p>
        <div className="mt-6 overflow-x-auto rounded-[18px] bg-[var(--bg)] border border-line">
          <table className="w-full text-left text-[15px] min-w-[860px]">
            <thead className="text-soft text-sm">
              <tr>
                <th className="p-3">Libellé</th><th className="p-3">Mois</th><th className="p-3">Prix (€)</th><th className="p-3">Prix barré</th>
                <th className="p-3">Par mois</th><th className="p-3">2 fois</th><th className="p-3">Badge</th><th className="p-3">En ligne</th><th className="p-3" />
              </tr>
            </thead>
            <tbody>
              {durations.map((d) => <DurationRow key={d.id} d={d} />)}
              <DurationRow d={null} />
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-3xl font-extrabold">Services proposés</h2>
        <p className={`mt-2 ${activeServices < m.packSize ? "text-coral font-semibold" : "text-soft"}`}>
          {activeServices} services en ligne{activeServices < m.packSize ? ` : il en faut au moins ${m.packSize} pour que le composeur fonctionne.` : "."}
        </p>
        <ul className="mt-6 grid gap-3">
          {services.map((s) => <ServiceRow key={s.id} s={s} />)}
          <ServiceRow s={null} />
        </ul>
      </section>
    </div>
  );
}

function DurationRow({ d }: { d: PackDuration | null }) {
  const formId = `dur-${d?.id ?? "new"}`;
  return (
    <tr className="border-t border-line align-middle">
      <td className="p-2">
        <form id={formId} action={savePackDuration}>{d && <input type="hidden" name="id" value={d.id} />}</form>
        <input form={formId} name="label" defaultValue={d?.label ?? ""} placeholder="Nouvelle durée" required className="field !min-h-[42px] w-32" aria-label="Libellé" />
      </td>
      <td className="p-2"><input form={formId} name="months" type="number" min={1} defaultValue={d?.months ?? ""} required className="field !min-h-[42px] w-20" aria-label="Mois" /></td>
      <td className="p-2"><input form={formId} name="price" inputMode="decimal" defaultValue={fromMinor(d?.price)} required className="field !min-h-[42px] w-28" aria-label="Prix" /></td>
      <td className="p-2"><input form={formId} name="compare_price" inputMode="decimal" defaultValue={fromMinor(d?.compare_price)} className="field !min-h-[42px] w-28" aria-label="Prix barré" /></td>
      <td className="p-2 whitespace-nowrap text-soft">{d ? money(Math.round(d.price / d.months)) : ""}</td>
      <td className="p-2"><input form={formId} name="allow_two_installments" type="checkbox" defaultChecked={d?.allow_two_installments ?? false} className="w-5 h-5 accent-[#1F3BFF]" aria-label="Payable en 2 fois" /></td>
      <td className="p-2"><input form={formId} name="badge" defaultValue={d?.badge ?? ""} className="field !min-h-[42px] w-36" aria-label="Badge" /></td>
      <td className="p-2"><input form={formId} name="active" type="checkbox" defaultChecked={d?.active ?? true} className="w-5 h-5 accent-[#1F3BFF]" aria-label="En ligne" /></td>
      <td className="p-2 whitespace-nowrap">
        <input form={formId} type="hidden" name="sort" value={d?.sort ?? 100} />
        <button form={formId} className="btn btn-cobalt !min-h-[40px] !px-4">{d ? "Enregistrer" : "Ajouter"}</button>
        {d && (
          <form action={deletePackDuration} className="inline">
            <input type="hidden" name="id" value={d.id} />
            <button className="ml-3 text-coral font-semibold">Supprimer</button>
          </form>
        )}
      </td>
    </tr>
  );
}

function ServiceRow({ s }: { s: PackService | null }) {
  return (
    <li className="rounded-[18px] bg-[var(--bg)] border border-line p-4">
      <form action={savePackService} className="flex flex-wrap items-end gap-3">
        {s && <input type="hidden" name="id" value={s.id} />}
        <input name="color" type="color" defaultValue={s?.color ?? "#1F3BFF"} className="field !p-1 !min-h-[42px] w-14" aria-label="Couleur" />
        <div className="flex-1 min-w-[160px]">
          <label className="label">Service</label>
          <input name="name" defaultValue={s?.name ?? ""} placeholder="Nouveau service" required className="field !min-h-[42px]" />
        </div>
        <div className="flex-1 min-w-[160px]">
          <label className="label">Précision (optionnel)</label>
          <input name="detail" defaultValue={s?.detail ?? ""} placeholder="ex. Ligue 1+ inclus" className="field !min-h-[42px]" />
        </div>
        <div className="w-20">
          <label className="label">Ordre</label>
          <input name="sort" type="number" defaultValue={s?.sort ?? 100} className="field !min-h-[42px]" />
        </div>
        <label className="flex items-center gap-2 font-semibold min-h-[42px]">
          <input name="active" type="checkbox" defaultChecked={s?.active ?? true} className="w-5 h-5 accent-[#1F3BFF]" /> En ligne
        </label>
        <button className="btn btn-cobalt !min-h-[42px] !px-4">{s ? "Enregistrer" : "Ajouter"}</button>
      </form>
      {s && (
        <form action={deletePackService} className="mt-2">
          <input type="hidden" name="id" value={s.id} />
          <button className="text-coral text-sm font-semibold">Supprimer ce service</button>
        </form>
      )}
    </li>
  );
}
