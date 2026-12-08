"use client";
import Link from "next/link";
import { useCart } from "./CartProvider";
import { market } from "@/lib/market";

export default function Header() {
  const { count } = useCart();
  const m = market();
  return (
    <header className="sticky top-0 z-40 bg-[var(--bg)]/90 backdrop-blur border-b border-line">
      <div className="wrap flex items-center gap-4 h-16">
        <Link href="/" className="flex items-center gap-2 font-display text-xl font-bold" aria-label={`${m.brand}, accueil`}>
          <Logo />
          {m.brand}
        </Link>
        <nav className="ml-auto flex items-center gap-1 sm:gap-2 text-[15px] font-semibold">
          {m.packBuilder ? (
            <Link href="/composer" className="px-3 py-2 rounded-full hover:bg-card">Composer mon pack</Link>
          ) : (
            <Link href="/catalogue" className="px-3 py-2 rounded-full hover:bg-card">Catalogue</Link>
          )}
          <Link href="/aide" className="hidden sm:inline-flex px-3 py-2 rounded-full hover:bg-card">Aide</Link>
          <Link href="/panier" className="btn btn-ink !min-h-[42px] !px-4" aria-label={`Panier, ${count} article(s)`}>
            Panier
            <span className="grid place-items-center min-w-[24px] h-6 rounded-full bg-sun text-[#0e0e10] text-[13px] px-1.5 tabular-nums">{count}</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function Logo({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect x="2" y="6" width="22" height="16" rx="4" fill="#FFC700" transform="rotate(-10 13 14)" />
      <rect x="8" y="10" width="22" height="16" rx="4" fill="#1F3BFF" />
      <path d="M15 14v8M15 18l5-4M15 18l5 4" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" fill="none" />
    </svg>
  );
}
