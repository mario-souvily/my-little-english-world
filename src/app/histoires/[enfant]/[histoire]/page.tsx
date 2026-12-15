import { notFound } from "next/navigation";
import { LecteurHistoire } from "@/composants/Histoires";
import { HISTOIRES, histoireDe } from "@/contenus/histoires";
import { ENFANTS, enfantDe } from "@/donnees/enfants";

// Export statique : une page par enfant et par histoire.
export const dynamicParams = false;
export function generateStaticParams() {
  return ENFANTS.flatMap((e) => HISTOIRES.map((h) => ({ enfant: e.cle, histoire: h.id })));
}

export default async function Page({ params }: { params: Promise<{ enfant: string; histoire: string }> }) {
  const { enfant, histoire } = await params;
  const e = enfantDe(enfant);
  const h = histoireDe(histoire);
  if (!e || !h) notFound();
  return <LecteurHistoire enfant={e.cle} histoire={h} />;
}
