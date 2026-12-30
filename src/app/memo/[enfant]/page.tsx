import { notFound } from "next/navigation";
import { Memo } from "@/composants/Memo";
import { EMPLACEMENTS, estEmplacement } from "@/donnees/enfants";

// Mémo consultable hors leçon (ADR-041) : /memo/<enfant>/
export const dynamicParams = false;
export const generateStaticParams = () => EMPLACEMENTS.map((cle) => ({ enfant: cle }));

export default async function Page({ params }: { params: Promise<{ enfant: string }> }) {
  const { enfant } = await params;
  if (!estEmplacement(enfant)) notFound();
  return <Memo enfant={enfant} />;
}
