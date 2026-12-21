"use client";
/**
 * Accueil « Who's playing? » : chaque enfant touche sa carte (son compagnon) pour entrer dans son espace.
 * Le petit cadenas en bas mène à l'espace parent (protégé par une question).
 * Les compagnons sont lus sur l'appareil APRÈS le premier affichage (useEffect) : la page est exportée
 * en HTML statique, sans accès au stockage pendant le build.
 */
import Link from "next/link";
import { useEffect, useState } from "react";
import { BoutonSon } from "@/composants/BoutonSon";
import { Compagnon } from "@/composants/Compagnon";
import { lireCompagnon, surChangement } from "@/donnees/stockage";
import { useFamille } from "@/donnees/useFamille";
import { hexDe, type ChoixCompagnon } from "@/metier/compagnons";
import { morceauxConsigne } from "@/metier/consignes";
import { direSuite } from "@/metier/voix";

export default function Accueil() {
  const famille = useFamille(); // liste des enfants choisie par le parent (ADR-010)
  const [choix, setChoix] = useState<Record<string, ChoixCompagnon>>({});
  useEffect(() => {
    if (!famille) return;
    const lire = () => setChoix(Object.fromEntries(famille.map((e) => [e.cle, lireCompagnon(e.cle)])));
    lire();
    return surChangement(lire);
  }, [famille]);

  return (
    <main className="min-h-screen bg-ciel flex flex-col items-center px-6 pt-14 pb-8 gap-7">
      <div className="flex flex-col items-center gap-1 mt-6">
        <p className="titre text-[22px] text-[#2B6CB0] tracking-wide">My Little English World</p>
        <h1 className="titre text-[46px] leading-none text-encre text-center">Who&apos;s playing?</h1>
        <p className="text-[17px] font-bold text-[#3D5A78] mt-1">Qui joue ? Touche ton image.</p>
      </div>
      <BoutonSon taille={76} onClick={() => direSuite(morceauxConsigne("quiJoue", "bilingue"))} etiquette="Écouter la question" />
      <div className="flex gap-5 flex-wrap justify-center">
        {(famille ?? []).map((e) => {
          const c = choix[e.cle];
          return (
            <Link key={e.cle} href={`/enfant/${e.cle}/`} className="w-[150px] flex flex-col items-center gap-2.5 bg-white rounded-[32px] px-3 py-5 shadow-[0_8px_0_#CFE3F5] active:translate-y-1">
              <span className="w-[104px] h-[104px] flex items-center justify-center">
                {c && <Compagnon animal={c.animal} couleur={hexDe(c.couleur)} taille={104} etiquette={`Compagnon de ${e.prenom}`} />}
              </span>
              <span className="titre text-[24px] text-encre">{e.prenom}</span>
            </Link>
          );
        })}
      </div>
      <Link href="/parents/" className="mt-auto text-[15px] font-bold text-[#3D5A78] flex items-center gap-2 opacity-80">
        🔒 Parents
      </Link>
    </main>
  );
}
