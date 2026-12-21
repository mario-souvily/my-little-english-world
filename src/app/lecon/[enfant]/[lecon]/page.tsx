import { notFound } from "next/navigation";
import { EcranLecon } from "@/composants/EcranLecon";
import { LECONS, leconDe } from "@/contenus/vocabulaire";
import { EMPLACEMENTS, estEmplacement } from "@/donnees/enfants";

// Export statique : une page par enfant et par leçon, générée au build.
export const dynamicParams = false;
export function generateStaticParams() {
  return EMPLACEMENTS.flatMap((cle) => LECONS.map((l) => ({ enfant: cle, lecon: l.id })));
}

export default async function Page({ params }: { params: Promise<{ enfant: string; lecon: string }> }) {
  const { enfant, lecon } = await params;
  if (!estEmplacement(enfant) || !leconDe(lecon)) notFound();
  return <EcranLecon enfant={enfant} leconId={lecon} />;
}
