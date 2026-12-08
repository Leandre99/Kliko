import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { market } from "@/lib/market";

export const metadata: Metadata = { title: "Politique de confidentialité" };

export default function Page() {
  const b = market().brand;
  return (
    <LegalPage
      title="Politique de confidentialité"
      sections={[
        ["Responsable du traitement", `${b}, [raison sociale et adresse], contact : [e-mail].`],
        ["Données collectées", "Nom, e-mail, téléphone, e-mails des comptes à activer et historique de commandes. Aucun mot de passe n'est demandé. Les données de carte bancaire sont traitées uniquement par Stripe et ne transitent pas par nos serveurs."],
        ["Finalités et base légale", "Traitement des commandes et activation des abonnements (exécution du contrat), service client, obligations comptables (obligation légale)."],
        ["Durée de conservation", "Données de commande : 10 ans pour les obligations comptables. Données de contact sans commande : 3 ans après le dernier échange."],
        ["Destinataires", "Stripe (paiement), Supabase (hébergement des données), Resend (envoi des e-mails), Vercel (hébergement du site). Aucune donnée n'est vendue."],
        ["Tes droits", "Accès, rectification, effacement, limitation, opposition et portabilité : écris à [e-mail]. Tu peux aussi saisir la CNIL (cnil.fr)."],
      ]}
    />
  );
}
