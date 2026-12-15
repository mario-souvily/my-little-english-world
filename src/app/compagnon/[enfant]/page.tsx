import { notFound } from "next/navigation";
import { ChoixCompagnon } from "@/composants/ChoixCompagnon";
import { ENFANTS, enfantDe } from "@/donnees/enfants";

// Export statique : une page par enfant, générée au build (aucune autre adresse possible).
export const dynamicParams = false;
export function generateStaticParams() {
  return ENFANTS.map((e) => ({ enfant: e.cle }));
}

export default async function Page({ params }: { params: Promise<{ enfant: string }> }) {
  const { enfant } = await params;
  const e = enfantDe(enfant);
  if (!e) notFound();
  return <ChoixCompagnon enfant={e.cle} prenom={e.prenom} />;
}
