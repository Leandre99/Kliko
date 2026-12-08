import type { Metadata } from "next";
import { waLink } from "@/lib/format";
import { market } from "@/lib/market";

export const metadata: Metadata = { title: "Aide et FAQ" };

const FAQ_BJ = [
  ["Combien de temps pour recevoir ma commande ?", "Les produits marqués « Livraison instantanée » sont envoyés automatiquement dès que le paiement est confirmé, par e-mail et sur ta page de commande. Les produits « Livré par notre équipe » sont traités sous 24 h, souvent bien plus vite."],
  ["Quels moyens de paiement acceptez-vous ?", "MTN Mobile Money et Moov Money via FedaPay, les cartes Visa et Mastercard via Stripe, ou un paiement guidé sur WhatsApp."],
  ["Je n'ai pas reçu mon e-mail.", "Vérifie tes spams, puis ouvre le lien de suivi de ta commande. Si le paiement est confirmé mais rien n'apparaît, écris-nous sur WhatsApp avec ta référence (KL-…)."],
  ["Les cartes cadeaux marchent-elles dans mon pays ?", "Chaque fiche produit indique la région de la carte. Vérifie que ton compte (Google, Apple, PlayStation…) est dans la même région avant d'acheter."],
  ["Puis-je être remboursé ?", "Un code livré et visible ne peut plus être remboursé. Si un code ne fonctionne pas, contacte-nous : on vérifie et on le remplace."],
];

const FAQ_FR = [
  ["Comment fonctionne le pack ?", "Tu choisis 5 services parmi la liste, puis une durée. Le prix dépend seulement de la durée, pas des services choisis."],
  ["Comment mes abonnements sont-ils activés ?", "Sur tes propres comptes. Tu nous indiques l'e-mail de chaque compte au moment de la commande, jamais ton mot de passe. Tu reçois un e-mail dès que tout est actif."],
  ["Comment payer l'année en 2 fois ?", "Choisis « 1 an », puis « 2 fois ». Tu paies la moitié à la commande et le reste 30 jours plus tard, depuis le lien de suivi de ta commande. Sans frais."],
  ["Quels moyens de paiement acceptez-vous ?", "Carte bancaire (Visa, Mastercard), Apple Pay et Google Pay via Stripe, ou un paiement guidé sur WhatsApp."],
  ["Puis-je changer un service en cours de route ?", "Écris-nous sur WhatsApp avec ta référence de commande : on regarde ce qui est possible selon le service."],
];

export default function Aide() {
  const FAQ = market().id === "fr" ? FAQ_FR : FAQ_BJ;
  return (
    <div className="wrap py-10 sm:py-14 grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
      <div>
        <h1 className="text-[clamp(32px,5vw,52px)] font-extrabold">Aide</h1>
        <p className="mt-4 text-lg text-soft">Une question avant ou après ta commande ? Les réponses rapides sont ici, sinon on répond sur WhatsApp.</p>
        <a href={waLink("Bonjour, j'ai une question.")} className="btn btn-cobalt mt-6">Écrire sur WhatsApp</a>
      </div>
      <div className="grid gap-3">
        {FAQ.map(([q, a]) => (
          <details key={q} className="group rounded-[22px] bg-card p-5 open:bg-[var(--bg)] open:border open:border-line">
            <summary className="cursor-pointer font-bold text-[17px] list-none flex justify-between gap-4">
              {q}
              <span className="text-2xl leading-none transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 text-soft text-[16px] leading-relaxed">{a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
