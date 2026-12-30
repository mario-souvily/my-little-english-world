import { notFound } from "next/navigation";
import { BilanNiveau } from "@/composants/BilanNiveau";
import { NIVEAUX } from "@/contenus/parcours";
import { EMPLACEMENTS, estEmplacement } from "@/donnees/enfants";

// Bilan de fin de niveau (ADR-041) : /bilan/<enfant>/<n° du niveau>/
export const dynamicParams = false;
export const generateStaticParams = () => EMPLACEMENTS.flatMap((enfant) => NIVEAUX.map((n) => ({ enfant, niveau: String(n.n) })));

export default async function Page({ params }: { params: Promise<{ enfant: string; niveau: string }> }) {
  const { enfant, niveau } = await params;
  const n = Number(niveau);
  if (!estEmplacement(enfant) || !NIVEAUX.some((x) => x.n === n)) notFound();
  return <BilanNiveau enfant={enfant} niveau={n} />;
}
