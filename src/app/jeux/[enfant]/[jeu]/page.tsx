import { notFound } from "next/navigation";
import { EcranJeu } from "@/composants/EcranJeu";
import { EMPLACEMENTS, estEmplacement } from "@/donnees/enfants";
import { JEUX, estJeu } from "@/metier/jeux";

export const dynamicParams = false;
export function generateStaticParams() {
  return EMPLACEMENTS.flatMap((enfant) => JEUX.map((jeu) => ({ enfant, jeu })));
}

export default async function Page({ params }: { params: Promise<{ enfant: string; jeu: string }> }) {
  const { enfant, jeu } = await params;
  if (!estEmplacement(enfant) || !estJeu(jeu)) notFound();
  return <EcranJeu enfant={enfant} jeu={jeu} />;
}
