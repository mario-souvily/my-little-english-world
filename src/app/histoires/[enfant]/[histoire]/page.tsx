import { notFound } from "next/navigation";
import { LecteurHistoire } from "@/composants/Histoires";
import { HISTOIRES, histoireDe } from "@/contenus/histoires";
import { EMPLACEMENTS, estEmplacement } from "@/donnees/enfants";

// Export statique : une page par enfant et par histoire.
export const dynamicParams = false;
export function generateStaticParams() {
  return EMPLACEMENTS.flatMap((cle) => HISTOIRES.map((h) => ({ enfant: cle, histoire: h.id })));
}

export default async function Page({ params }: { params: Promise<{ enfant: string; histoire: string }> }) {
  const { enfant, histoire } = await params;
  const h = histoireDe(histoire);
  if (!estEmplacement(enfant) || !h) notFound();
  return <LecteurHistoire enfant={enfant} histoire={h} />;
}
