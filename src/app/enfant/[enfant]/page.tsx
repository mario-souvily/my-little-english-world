import { notFound } from "next/navigation";
import { Aujourdhui } from "@/composants/Aujourdhui";
import { ENFANTS, enfantDe } from "@/donnees/enfants";

export const dynamicParams = false;
export function generateStaticParams() {
  return ENFANTS.map((e) => ({ enfant: e.cle }));
}

export default async function Page({ params }: { params: Promise<{ enfant: string }> }) {
  const e = enfantDe((await params).enfant);
  if (!e) notFound();
  return <Aujourdhui enfant={e.cle} prenom={e.prenom} />;
}
