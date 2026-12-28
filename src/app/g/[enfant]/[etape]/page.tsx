import { notFound } from "next/navigation";
import { EMPLACEMENTS, estEmplacement } from "@/donnees/enfants";
import { TOUTES_LES_ETAPES, etapeDe } from "@/grands/contenu";
import { EcranEtape } from "@/grands/Ecrans";
import { APPLI_GRANDS } from "@/metier/appli";

// My English World (9-15 ans, ADR-039) : une étape (vocabulaire, grammaire, écoute, lecture, parler ou bilan).
export const dynamicParams = false;
// Dans l'appli des PETITS, ces pages ne servent pas : on n'en fabrique qu'une (l'export statique en exige au moins une)
// pour ne pas alourdir son APK de plusieurs centaines de pages.
export const generateStaticParams = () => EMPLACEMENTS.flatMap((enfant) => TOUTES_LES_ETAPES.map((e) => ({ enfant, etape: e.id }))).slice(0, APPLI_GRANDS ? undefined : 1);
export default async function Page({ params }: { params: Promise<{ enfant: string; etape: string }> }) {
  const { enfant, etape } = await params;
  if (!estEmplacement(enfant) || !etapeDe(etape)) notFound();
  return <EcranEtape enfant={enfant} id={etape} />;
}
