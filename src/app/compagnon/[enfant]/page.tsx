import { notFound } from "next/navigation";
import { ChoixCompagnon } from "@/composants/ChoixCompagnon";
import { EMPLACEMENTS, estEmplacement } from "@/donnees/enfants";

// Export statique : une page par enfant, générée au build (aucune autre adresse possible).
export const dynamicParams = false;
export function generateStaticParams() {
  return EMPLACEMENTS.map((cle) => ({ enfant: cle }));
}

export default async function Page({ params }: { params: Promise<{ enfant: string }> }) {
  const { enfant } = await params;
  if (!estEmplacement(enfant)) notFound();
  return <ChoixCompagnon enfant={enfant} />;
}
