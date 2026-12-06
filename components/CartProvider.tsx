"use client";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import type { CartLine } from "@/lib/types";

interface Cart {
  lines: CartLine[];
  count: number;
  total: number;
  add: (l: Omit<CartLine, "qty">, qty?: number) => void;
  setQty: (slug: string, qty: number) => void;
  remove: (slug: string) => void;
  clear: () => void;
  ready: boolean;
}

const Ctx = createContext<Cart | null>(null);
const KEY = "kliko_cart_v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setLines(JSON.parse(raw));
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(lines));
    } catch {}
  }, [lines, ready]);

  const add: Cart["add"] = (l, qty = 1) =>
    setLines((prev) => {
      const ex = prev.find((p) => p.slug === l.slug);
      if (ex) return prev.map((p) => (p.slug === l.slug ? { ...p, qty: Math.min(20, p.qty + qty) } : p));
      return [...prev, { ...l, qty }];
    });
  const setQty = (slug: string, qty: number) =>
    setLines((prev) => prev.map((p) => (p.slug === slug ? { ...p, qty: Math.max(1, Math.min(20, qty)) } : p)));
  const remove = (slug: string) => setLines((prev) => prev.filter((p) => p.slug !== slug));
  const clear = () => setLines([]);

  const count = lines.reduce((s, l) => s + l.qty, 0);
  const total = lines.reduce((s, l) => s + l.qty * l.price, 0);

  return <Ctx.Provider value={{ lines, count, total, add, setQty, remove, clear, ready }}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart hors CartProvider");
  return c;
}
