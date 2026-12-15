import { notFound } from "next/navigation";
import { EcranEnfant } from "@/composants/EcranEnfant";
import { ENFANTS, enfantDe } from "@/donnees/enfants";

export const dynamicParams = false;
export function generateStaticParams() {
  return ENFANTS.map((e) => ({ enfant: e.cle }));
}

export default async function Page({ params }: { params: Promise<{ enfant: string }> }) {
  const { enfant } = await params;
  const e = enfantDe(enfant);
  if (!e) notFound();
  return <EcranEnfant enfant={e.cle} prenom={e.prenom} />;
}
