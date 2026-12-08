import Link from "next/link";
import type { Metadata } from "next";
import { Logo } from "@/components/Header";
import LogoutButton from "./LogoutButton";
import { market } from "@/lib/market";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-card">
      <header className="bg-[#0e0e10] text-white">
        <div className="wrap h-16 flex items-center gap-2 sm:gap-4 overflow-x-auto">
          <Link href="/admin" className="flex items-center gap-2 font-display font-bold shrink-0"><Logo size={26} /> Admin</Link>
          <nav className="flex gap-1 text-[15px] font-semibold ml-2 shrink-0">
            <Link href="/admin" className="px-3 py-2 rounded-full hover:bg-white/10">Commandes</Link>
            {market().packBuilder && <Link href="/admin/packs" className="px-3 py-2 rounded-full hover:bg-white/10">Packs</Link>}
            <Link href="/admin/produits" className="px-3 py-2 rounded-full hover:bg-white/10">Produits</Link>
            <Link href="/admin/stock" className="px-3 py-2 rounded-full hover:bg-white/10">Stock</Link>
          </nav>
          <div className="ml-auto flex gap-2 shrink-0">
            <Link href="/" className="px-3 py-2 rounded-full hover:bg-white/10 text-[15px]">Voir le site</Link>
            <LogoutButton />
          </div>
        </div>
      </header>
      <div className="wrap py-8">{children}</div>
    </div>
  );
}
