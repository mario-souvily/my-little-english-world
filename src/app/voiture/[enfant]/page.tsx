import { notFound } from "next/navigation";
import { Voiture } from "@/composants/Voiture";
import { EMPLACEMENTS, estEmplacement } from "@/donnees/enfants";

export const dynamicParams = false;
export function generateStaticParams() {
  return EMPLACEMENTS.map((cle) => ({ enfant: cle }));
}

export default async function Page({ params }: { params: Promise<{ enfant: string }> }) {
  const { enfant } = await params;
  if (!estEmplacement(enfant)) notFound();
  return <Voiture enfant={enfant} />;
}
