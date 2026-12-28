import { notFound } from "next/navigation";
import { EMPLACEMENTS, estEmplacement } from "@/donnees/enfants";
import { Hub } from "@/grands/Ecrans";

// My English World (9-15 ans, ADR-039) : tableau des paliers d'un joueur.
export const dynamicParams = false;
export const generateStaticParams = () => EMPLACEMENTS.map((enfant) => ({ enfant }));
export default async function Page({ params }: { params: Promise<{ enfant: string }> }) {
  const { enfant } = await params;
  if (!estEmplacement(enfant)) notFound();
  return <Hub enfant={enfant} />;
}
