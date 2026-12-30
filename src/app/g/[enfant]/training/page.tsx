import { notFound } from "next/navigation";
import { EMPLACEMENTS, estEmplacement } from "@/donnees/enfants";
import { Entrainement } from "@/grands/Entrainement";
import { APPLI_GRANDS } from "@/metier/appli";

// My English World (ADR-041) : l'entraînement libre, hors parcours. Dossier fixe : il passe avant la page d'étape « [etape] ».
export const dynamicParams = false;
// Dans l'appli des PETITS, cette page ne sert pas : on n'en fabrique qu'une (l'export statique en exige au moins une).
export const generateStaticParams = () => EMPLACEMENTS.map((enfant) => ({ enfant })).slice(0, APPLI_GRANDS ? undefined : 1);
export default async function Page({ params }: { params: Promise<{ enfant: string }> }) {
  const { enfant } = await params;
  if (!estEmplacement(enfant)) notFound();
  return <Entrainement enfant={enfant} />;
}
