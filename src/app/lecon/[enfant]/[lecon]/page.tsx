import { notFound } from "next/navigation";
import { EcranLecon } from "@/composants/EcranLecon";
import { LECONS, leconDe } from "@/contenus/vocabulaire";
import { ENFANTS, enfantDe } from "@/donnees/enfants";

// Export statique : une page par enfant et par leçon, générée au build.
export const dynamicParams = false;
export function generateStaticParams() {
  return ENFANTS.flatMap((e) => LECONS.map((l) => ({ enfant: e.cle, lecon: l.id })));
}

export default async function Page({ params }: { params: Promise<{ enfant: string; lecon: string }> }) {
  const { enfant, lecon } = await params;
  const e = enfantDe(enfant);
  if (!e || !leconDe(lecon)) notFound();
  return <EcranLecon enfant={e.cle} leconId={lecon} />;
}
