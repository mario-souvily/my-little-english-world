import { notFound } from "next/navigation";
import { ListeHistoires } from "@/composants/Histoires";
import { ENFANTS, enfantDe } from "@/donnees/enfants";

export const dynamicParams = false;
export function generateStaticParams() {
  return ENFANTS.map((e) => ({ enfant: e.cle }));
}

export default async function Page({ params }: { params: Promise<{ enfant: string }> }) {
  const e = enfantDe((await params).enfant);
  if (!e) notFound();
  return <ListeHistoires enfant={e.cle} />;
}
