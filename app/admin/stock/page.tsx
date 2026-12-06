import { db, hasDb } from "@/lib/supabase";
import { getProducts, getStock } from "@/lib/products";
import { addCodes, deleteFreeCode } from "../actions";
import NoDb from "@/components/NoDb";

export const dynamic = "force-dynamic";

export default async function AdminStock() {
  if (!hasDb()) return <NoDb />;
  const [products, stock] = await Promise.all([getProducts({ all: true }), getStock()]);
  const autos = products.filter((p) => p.delivery_mode === "auto");
  const { data: free } = await db().from("codes").select("id, product_id, content, created_at").is("order_id", null).order("created_at", { ascending: false }).limit(300);

  return (
    <>
      <h1 className="text-3xl font-extrabold">Stock de codes</h1>
      <p className="mt-2 text-soft max-w-2xl">Chaque ligne = un code (ou un lien, ou des identifiants). Dès qu&apos;une commande est payée, un code libre est attribué et envoyé au client.</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {autos.map((p) => {
          const mine = (free ?? []).filter((c) => c.product_id === p.id);
          const n = stock[p.id] ?? 0;
          return (
            <section key={p.id} className="rounded-[22px] bg-[var(--bg)] border border-line p-6">
              <div className="flex items-center gap-3">
                <span className="w-10 h-8 rounded-md" style={{ background: p.color }} />
                <h2 className="font-bold text-lg flex-1">{p.name}</h2>
                <span className={`font-display font-bold text-xl ${n === 0 ? "text-coral" : n < 5 ? "text-[#c98a00]" : ""}`}>{n}</span>
              </div>
              <form action={addCodes} className="mt-4 grid gap-3">
                <input type="hidden" name="product_id" value={p.id} />
                <label className="label !mb-0" htmlFor={`codes-${p.id}`}>Ajouter des codes, un par ligne</label>
                <textarea id={`codes-${p.id}`} name="codes" rows={4} className="field font-mono text-[15px]" placeholder={"XXXX-XXXX-XXXX\nYYYY-YYYY-YYYY"} />
                <button className="btn btn-cobalt justify-self-start">Ajouter au stock</button>
              </form>
              {mine.length > 0 && (
                <details className="mt-4">
                  <summary className="cursor-pointer font-semibold">Voir les {mine.length} codes libres</summary>
                  <ul className="mt-3 grid gap-2">
                    {mine.map((c) => (
                      <li key={c.id} className="flex items-center gap-3 rounded-xl bg-card px-3 py-2">
                        <code className="flex-1 break-all text-[14px]">{c.content}</code>
                        <form action={deleteFreeCode}>
                          <input type="hidden" name="id" value={c.id} />
                          <button className="text-coral text-sm font-semibold">Retirer</button>
                        </form>
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </section>
          );
        })}
        {!autos.length && <p className="text-soft">Aucun produit en livraison automatique pour l&apos;instant.</p>}
      </div>
    </>
  );
}
