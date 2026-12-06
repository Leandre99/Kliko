"use client";
import { useState } from "react";
import Link from "next/link";
import { useCart } from "./CartProvider";
import type { Product } from "@/lib/types";

export default function AddToCart({ p, compact = false }: { p: Product; compact?: boolean }) {
  const { add } = useCart();
  const [done, setDone] = useState(false);
  const [qty, setQty] = useState(1);

  const onAdd = () => {
    add({ slug: p.slug, name: p.name, price: p.price, color: p.color }, compact ? 1 : qty);
    setDone(true);
    setTimeout(() => setDone(false), 1800);
  };

  if (compact)
    return (
      <button onClick={onAdd} className="btn btn-ink !min-h-[44px] !px-4 text-[15px]" aria-live="polite">
        {done ? "Ajouté ✓" : "Ajouter"}
      </button>
    );

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center rounded-full border-2 border-line h-[52px]">
        <button className="w-12 h-full text-xl font-bold" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Moins">−</button>
        <span className="w-8 text-center font-bold tabular-nums" aria-live="polite">{qty}</span>
        <button className="w-12 h-full text-xl font-bold" onClick={() => setQty((q) => Math.min(20, q + 1))} aria-label="Plus">+</button>
      </div>
      <button onClick={onAdd} className="btn btn-cobalt !min-h-[52px] flex-1 sm:flex-none text-[16px]">
        {done ? "Ajouté au panier ✓" : "Ajouter au panier"}
      </button>
      {done && <Link href="/panier" className="font-semibold underline">Voir le panier</Link>}
    </div>
  );
}
