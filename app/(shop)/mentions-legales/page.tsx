import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { market } from "@/lib/market";

export const metadata: Metadata = { title: "Mentions légales" };

export default function Page() {
  const b = market().brand;
  return (
    <LegalPage
      title="Mentions légales"
      sections={[
        ["Éditeur du site", `Le site ${b} est édité par [raison sociale], [forme juridique] au capital de [montant], immatriculée sous le numéro [numéro], dont le siège est situé [adresse].\nDirecteur de la publication : [nom].\nContact : [e-mail] · WhatsApp : [numéro].`],
        ["Hébergement", "Le site est hébergé par Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis. Les données sont stockées chez Supabase (région Union européenne)."],
        ["Propriété intellectuelle", `Les textes, visuels et le code du site appartiennent à ${b}. Les noms de services cités (Netflix, Spotify, etc.) sont des marques de leurs propriétaires respectifs ; ${b} n'est affilié à aucun d'entre eux.`],
      ]}
    />
  );
}
