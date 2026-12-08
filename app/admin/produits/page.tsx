import Link from "next/link";
import { hasDb } from "@/lib/supabase";
import { getProducts, getStock } from "@/lib/products";
import { fromMinor, money } from "@/lib/format";
import { market } from "@/lib/market";
import { deleteProduct, saveProduct } from "../actions";
import NoDb from "@/components/NoDb";
import { PassVisual } from "@/components/PassCard";
import type { Product } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminProducts({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  if (!hasDb()) return <NoDb />;
  const { edit } = await searchParams;
  const [products, stock] = await Promise.all([getProducts({ all: true }), getStock()]);
  const current = edit === "new" ? null : products.find((p) => p.id === edit) ?? null;
  const showForm = edit === "new" || current;

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,460px)] items-start">
      <div>
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-3xl font-extrabold">Produits</h1>
          <Link href="/admin/produits?edit=new" className="btn btn-cobalt">Nouveau produit</Link>
        </div>
        <ul className="mt-6 grid gap-3">
          {products.map((p) => (
            <li key={p.id} className={`rounded-[18px] bg-[var(--bg)] border p-4 flex items-center gap-4 ${current?.id === p.id ? "border-cobalt" : "border-line"}`}>
              <span className="w-14 h-10 rounded-lg shrink-0" style={{ background: p.color }} />
              <div className="flex-1">
                <div className="font-bold">{p.name} {!p.active && <span className="text-soft font-normal">(masqué)</span>}</div>
                <div className="text-sm text-soft">
                  {p.category} · {p.delivery_mode === "auto" ? `auto · stock ${stock[p.id] ?? 0}` : "manuelle"}
                  {p.featured && " · en vedette"}
                </div>
              </div>
              <div className="font-bold whitespace-nowrap">{money(p.price)}</div>
              <Link href={`/admin/produits?edit=${p.id}`} className="btn btn-ink !min-h-[40px] !px-4">Modifier</Link>
            </li>
          ))}
        </ul>
      </div>

      {showForm && <ProductForm p={current} />}
    </div>
  );
}

function ProductForm({ p }: { p: Product | null }) {
  return (
    <div className="rounded-[22px] bg-[var(--bg)] border border-line p-6 xl:sticky xl:top-6">
      <h2 className="text-xl font-bold">{p ? "Modifier le produit" : "Nouveau produit"}</h2>
      {p && <PassVisual p={p} className="aspect-[4/3] mt-4 max-w-[260px]" />}
      <form action={saveProduct} className="mt-5 grid gap-4">
        {p && <input type="hidden" name="id" value={p.id} />}
        <F label="Nom" name="name" v={p?.name} required />
        <div className="grid grid-cols-2 gap-3">
          <F label="Catégorie" name="category" v={p?.category} placeholder="Cartes cadeaux" />
          <F label="Durée / format" name="duration_label" v={p?.duration_label} placeholder="1 mois" />
        </div>
        <F label="Accroche" name="tagline" v={p?.tagline} />
        <div>
          <label className="label" htmlFor="description">Description</label>
          <textarea id="description" name="description" rows={4} className="field" defaultValue={p?.description ?? ""} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <F label={`Prix (${market().currency === "EUR" ? "€" : "FCFA"})`} name="price" v={fromMinor(p?.price)} required placeholder={market().currency === "EUR" ? "59,99" : "18900"} />
          <F label="Prix barré" name="compare_price" v={fromMinor(p?.compare_price)} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="delivery_mode">Livraison</label>
            <select id="delivery_mode" name="delivery_mode" className="field" defaultValue={p?.delivery_mode ?? "manual"}>
              <option value="auto">Automatique (codes en stock)</option>
              <option value="manual">Manuelle</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor="color">Couleur du pass</label>
            <input id="color" name="color" type="color" className="field !p-1 h-12" defaultValue={p?.color ?? "#1F3BFF"} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <F label="Badge" name="badge" v={p?.badge} placeholder="Populaire" />
          <F label="Ordre d'affichage" name="sort" v={p?.sort ?? 100} type="number" />
        </div>
        <F label="Services inclus (pack), séparés par des virgules" name="includes" v={p?.includes?.join(", ")} placeholder="Netflix Standard, Spotify Premium" />
        <F label="Slug (URL)" name="slug" v={p?.slug} placeholder="généré depuis le nom" />
        <div className="flex flex-wrap gap-5">
          <label className="flex items-center gap-2 font-semibold"><input type="checkbox" name="active" defaultChecked={p?.active ?? true} className="w-5 h-5 accent-[#1F3BFF]" /> En ligne</label>
          <label className="flex items-center gap-2 font-semibold"><input type="checkbox" name="featured" defaultChecked={p?.featured ?? false} className="w-5 h-5 accent-[#1F3BFF]" /> En vedette</label>
        </div>
        <button className="btn btn-cobalt">Enregistrer</button>
      </form>
      {p && (
        <form action={deleteProduct} className="mt-3">
          <input type="hidden" name="id" value={p.id} />
          <button className="text-coral font-semibold underline">Supprimer ce produit</button>
        </form>
      )}
    </div>
  );
}

function F({ label, name, v, type = "text", required, placeholder }: { label: string; name: string; v?: string | number | null; type?: string; required?: boolean; placeholder?: string }) {
  return (
    <div>
      <label className="label" htmlFor={name}>{label}</label>
      <input id={name} name={name} type={type} required={required} placeholder={placeholder} defaultValue={v ?? ""} className="field" min={type === "number" ? 0 : undefined} />
    </div>
  );
}
