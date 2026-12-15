"use client";
/**
 * Accueil « Who's playing? » : chaque enfant touche son compagnon.
 * Pas encore de compagnon → l'écran de choix ; sinon → son écran à lui.
 * Les compagnons sont lus sur l'appareil APRÈS le premier affichage (useEffect) : la page est exportée
 * en HTML statique, sans accès au stockage pendant le build.
 */
import Link from "next/link";
import { useEffect, useState } from "react";
import { Compagnon } from "@/composants/Compagnon";
import { ENFANTS } from "@/donnees/enfants";
import { lireCompagnon, surChangement } from "@/donnees/stockage";
import { hexDe, type ChoixCompagnon } from "@/metier/compagnons";
import { dire } from "@/metier/voix";

export default function Accueil() {
  const [choix, setChoix] = useState<Record<string, ChoixCompagnon | null>>({});
  useEffect(() => {
    const lire = () => setChoix(Object.fromEntries(ENFANTS.map((e) => [e.cle, lireCompagnon(e.cle)])));
    lire();
    return surChangement(lire);
  }, []);

  return (
    <main className="min-h-screen bg-ciel flex flex-col items-center px-6 pt-16 pb-10 gap-7">
      <div className="flex flex-col items-center gap-1 mt-6">
        <p className="titre text-[22px] text-[#2B6CB0] tracking-wide">My Little English World</p>
        <h1 className="titre text-[46px] leading-none text-encre">Who&apos;s playing?</h1>
      </div>
      <button type="button" aria-label="Écouter la question" onClick={() => dire("Who's playing?")} className="w-[76px] h-[76px] rounded-full bg-corail shadow-[0_6px_0_#A93A20] flex items-center justify-center">
        <svg aria-hidden="true" width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M19 5a10 10 0 0 1 0 14" /></svg>
      </button>
      <div className="flex gap-5 flex-wrap justify-center">
        {ENFANTS.map((e) => {
          const c = choix[e.cle];
          return (
            <Link key={e.cle} href={c ? `/enfant/${e.cle}/` : `/compagnon/${e.cle}/`} className="w-[150px] flex flex-col items-center gap-2.5 bg-white rounded-[32px] px-3 py-5 shadow-[0_8px_0_#CFE3F5]">
              {c ? (
                <Compagnon animal={c.animal} couleur={hexDe(c.couleur)} taille={104} etiquette={`Compagnon de ${e.prenom}`} />
              ) : (
                <span aria-hidden="true" className="titre w-[104px] h-[104px] rounded-full bg-lilas flex items-center justify-center text-[56px] text-[#A77BE0]">?</span>
              )}
              <span className="titre text-[24px] text-encre">{e.prenom}</span>
            </Link>
          );
        })}
      </div>
    </main>
  );
}
