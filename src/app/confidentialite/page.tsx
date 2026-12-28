/** Page « Politique de confidentialité » de l'espace parent (ADR-028). Texte dans src/contenus/mentions.tsx. */
import { ECRAN_PARENTS } from "@/metier/appli";
import { BoutonRetour } from "@/composants/BoutonRetour";
import { TextePolitique } from "@/contenus/mentions";

export default function Page() {
  return (
    <main className="min-h-screen bg-ciel flex flex-col px-5 pt-5 pb-10 gap-4 max-w-[640px] mx-auto w-full">
      <div className="flex items-center gap-4">
        <BoutonRetour vers={ECRAN_PARENTS} />
        <h1 className="titre text-[26px] leading-tight">Politique de confidentialité</h1>
      </div>
      <article className="mentions bg-white rounded-[30px] p-5 flex flex-col gap-3 shadow-[0_6px_0_#CFE3F5] select-text">
        <TextePolitique />
      </article>
    </main>
  );
}
