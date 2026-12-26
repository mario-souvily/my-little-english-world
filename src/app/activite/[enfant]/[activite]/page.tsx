import { notFound } from "next/navigation";
import { EcranActivite } from "@/composants/EcranActivite";
import { ACTIVITES, activiteDe } from "@/contenus/parcours";
import { EMPLACEMENTS, estEmplacement } from "@/donnees/enfants";

// Export statique : une page par enfant et par activité des niveaux 3 et 4 (parcours.ts), générée au build.
export const dynamicParams = false;
export function generateStaticParams() {
  return EMPLACEMENTS.flatMap((cle) => ACTIVITES.map((a) => ({ enfant: cle, activite: a.id })));
}

export default async function Page({ params }: { params: Promise<{ enfant: string; activite: string }> }) {
  const { enfant, activite } = await params;
  if (!estEmplacement(enfant) || !activiteDe(activite)) notFound();
  return <EcranActivite enfant={enfant} id={activite} />;
}
