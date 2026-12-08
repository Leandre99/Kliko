import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = { title: "Droit de rétractation" };

export default function Page() {
  return (
    <LegalPage
      title="Droit de rétractation"
      sections={[
        ["Le principe", "Pour un achat en ligne, tu disposes en principe de 14 jours pour te rétracter (article L221-18 du Code de la consommation)."],
        ["Les abonnements numériques", "Pour un contenu ou un service numérique fourni immédiatement, le droit de rétractation ne s'applique plus une fois l'exécution commencée, si tu l'as expressément demandée et que tu as reconnu perdre ce droit (article L221-28). C'est la case à cocher lors de la commande."],
        ["Avant l'activation", "Tant que tes abonnements ne sont pas encore activés, tu peux annuler ta commande et être remboursé intégralement : écris-nous sur WhatsApp ou par e-mail avec ta référence de commande."],
        ["Paiement en 2 fois", "Si tu annules avant l'activation, aucune 2e tranche n'est due. Après l'activation, la 2e tranche reste due selon l'échéance indiquée sur ta commande."],
      ]}
    />
  );
}
