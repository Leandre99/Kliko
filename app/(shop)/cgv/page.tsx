import type { Metadata } from "next";
import { market } from "@/lib/market";

export const metadata: Metadata = { title: "Conditions générales de vente" };

// Modèle de base : à faire relire et compléter avec tes informations légales.
export default function CGV() {
  const m = market();
  const fr = m.id === "fr";
  return (
    <article className="wrap py-10 sm:py-14 max-w-3xl">
      <h1 className="text-[clamp(30px,5vw,48px)] font-extrabold">Conditions générales de vente</h1>
      <p className="mt-3 text-sm text-soft">Modèle à compléter avec les informations de ta société avant la mise en ligne.</p>
      <div className="mt-8 space-y-6 text-[17px] leading-relaxed">
        <section>
          <h2 className="text-xl font-bold mb-2">1. Vendeur</h2>
          <p>Le site {m.brand} est édité par [raison sociale], [adresse], [numéro d&apos;immatriculation], joignable par WhatsApp et par e-mail.</p>
        </section>
        <section>
          <h2 className="text-xl font-bold mb-2">2. Produits</h2>
          <p>{fr ? `${m.brand} vend des packs d'abonnements numériques composés par le client (${m.packSize} services au choix) pour une durée donnée, activés sur les propres comptes du client.` : `${m.brand} vend des produits numériques (cartes cadeaux, codes, accès à des contenus) et des services. Les cartes cadeaux sont achetées auprès de distributeurs autorisés. Chaque fiche précise la région, la durée et le mode de livraison.`}</p>
        </section>
        <section>
          <h2 className="text-xl font-bold mb-2">3. Prix et paiement</h2>
          <p>{fr ? "Les prix sont en euros, toutes taxes comprises. Le paiement se fait par carte bancaire via Stripe ou selon les instructions données sur WhatsApp. Le pack d'un an peut être réglé en deux fois sans frais : la moitié à la commande, le solde 30 jours plus tard. La commande est validée à la confirmation du premier paiement." : "Les prix sont en francs CFA (XOF), toutes taxes comprises. Le paiement se fait par Mobile Money (FedaPay), carte bancaire (Stripe) ou selon les instructions données sur WhatsApp. La commande est validée à la confirmation du paiement."}</p>
        </section>
        <section>
          <h2 className="text-xl font-bold mb-2">4. Livraison</h2>
          <p>Les produits à livraison automatique sont envoyés dès la confirmation du paiement par e-mail et sur la page de suivi. Les autres sont livrés sous 24 h ouvrées.</p>
        </section>
        <section>
          <h2 className="text-xl font-bold mb-2">5. Rétractation et remboursement</h2>
          <p>Le client reconnaît que la livraison d&apos;un contenu numérique commence immédiatement après paiement. Un code livré n&apos;est plus remboursable, sauf s&apos;il s&apos;avère invalide : il est alors remplacé ou remboursé après vérification.</p>
        </section>
        <section>
          <h2 className="text-xl font-bold mb-2">6. Données personnelles</h2>
          <p>Les données collectées (nom, e-mail, téléphone) servent uniquement au traitement des commandes et au support. Elles ne sont ni revendues ni cédées.</p>
        </section>
      </div>
    </article>
  );
}
