import Link from "next/link";
import { Logo } from "./Header";
import { market } from "@/lib/market";

export default function Footer() {
  const wa = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;
  const m = market();
  const fr = m.id === "fr";
  return (
    <footer className="bg-[#0e0e10] text-white mt-20">
      <div className="wrap py-14 grid gap-10 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <div className="flex items-center gap-2 font-display text-2xl font-bold"><Logo size={34} /> {m.brand}</div>
          <p className="mt-3 text-white/70 max-w-sm">{fr ? "Tes abonnements streaming, sport et IA réunis dans un seul pack. Paiement par carte, l'année en 2 fois." : "Cartes cadeaux, abonnements et packs numériques. Paiement Mobile Money, carte ou WhatsApp, livraison en minutes."}</p>
        </div>
        <div>
          <h3 className="font-display text-base mb-3">Boutique</h3>
          <ul className="space-y-2 text-white/75">
            {fr ? (
              <li><Link href="/composer" className="hover:text-white">Composer mon pack</Link></li>
            ) : (
              <li><Link href="/catalogue" className="hover:text-white">Tout le catalogue</Link></li>
            )}
            <li><Link href="/panier" className="hover:text-white">Mon panier</Link></li>
            <li><Link href="/aide" className="hover:text-white">Aide et FAQ</Link></li>
            <li><Link href="/cgv" className="hover:text-white">Conditions de vente</Link></li>
            {fr && <li><Link href="/mentions-legales" className="hover:text-white">Mentions légales</Link></li>}
            {fr && <li><Link href="/confidentialite" className="hover:text-white">Confidentialité</Link></li>}
            {fr && <li><Link href="/retractation" className="hover:text-white">Droit de rétractation</Link></li>}
          </ul>
        </div>
        <div>
          <h3 className="font-display text-base mb-3">Contact</h3>
          <ul className="space-y-2 text-white/75">
            {wa && <li><a href={`https://wa.me/${wa}`} className="hover:text-white">WhatsApp : +{wa}</a></li>}
            <li>{m.city}</li>
            <li>7 j/7, 8 h – 22 h</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="wrap py-5 text-sm text-white/55 flex flex-wrap gap-x-6 gap-y-2">
          <span>© {new Date().getFullYear()} {m.brand}</span>
          <span>{fr ? "Paiements sécurisés par Stripe" : "Paiements sécurisés par FedaPay et Stripe"}</span>
        </div>
      </div>
    </footer>
  );
}
