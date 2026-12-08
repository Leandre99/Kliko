import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { market } from "@/lib/market";
import { getPackDurations, getPackServices } from "@/lib/packs";
import { hasDb } from "@/lib/supabase";
import PackBuilder from "@/components/PackBuilder";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Composer mon pack" };

export default async function ComposerPage() {
  const m = market();
  if (!m.packBuilder) notFound();
  const [services, durations] = await Promise.all([getPackServices(), getPackDurations()]);

  return (
    <div className="wrap py-10 sm:py-14">
      <h1 className="text-[clamp(32px,5vw,52px)] font-extrabold max-w-3xl">Compose ton pack de {m.packSize} abonnements</h1>
      <p className="mt-3 text-lg text-soft max-w-2xl">Streaming, sport, musique et IA : prends les {m.packSize} qui te ressemblent, un seul prix quelle que soit ta sélection.</p>
      {!hasDb() && <p className="mt-2 text-sm text-soft">Services et prix d&apos;exemple : branche ta base pour afficher les tiens.</p>}
      <div className="mt-10">
        {services.length >= m.packSize && durations.length ? (
          <PackBuilder services={services} durations={durations} size={m.packSize} />
        ) : (
          <p className="rounded-[22px] bg-card p-8 font-semibold">Le composeur arrive bientôt.</p>
        )}
      </div>
    </div>
  );
}
