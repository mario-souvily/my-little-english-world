"use client";
/**
 * Accueil « Who's playing? » : chaque enfant touche sa carte (son compagnon) pour entrer dans son espace.
 * Le petit cadenas en bas mène à l'espace parent (protégé par une question).
 * Les compagnons sont lus sur l'appareil APRÈS le premier affichage (useEffect) : la page est exportée
 * en HTML statique, sans accès au stockage pendant le build.
 */
import { AccueilGrands } from "@/grands/Ecrans";
import { APPLI_GRANDS } from "@/metier/appli";
import { useLangue } from "@/donnees/useLangue";
import { t } from "@/metier/langue";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Bienvenue } from "@/composants/Bienvenue";
import { BoutonSon } from "@/composants/BoutonSon";
import { CompagnonHabille } from "@/composants/CompagnonHabille";
import { ecrireReglagesCommuns, lireCompagnon, lireProgres, lireReglagesCommuns, surChangement } from "@/donnees/stockage";
import { Tutoriel } from "@/composants/Tutoriel";
import { accessoiresPortes, type Accessoire } from "@/metier/recompenses";
import { useFamille } from "@/donnees/useFamille";
import { hexDe, type ChoixCompagnon } from "@/metier/compagnons";
import { morceauxConsigne } from "@/metier/consignes";
import { direSuite } from "@/metier/voix";

function AccueilPetits() {
  const famille = useFamille(); // liste des enfants choisie par le parent (ADR-010)
  const langue = useLangue();
  const [choix, setChoix] = useState<Record<string, ChoixCompagnon>>({});
  const [tenues, setTenues] = useState<Record<string, Accessoire[]>>({}); // accessoires gagnés (recompenses.ts)
  useEffect(() => {
    if (!famille) return;
    const lire = () => {
      setChoix(Object.fromEntries(famille.map((e) => [e.cle, lireCompagnon(e.cle)])));
      setTenues(Object.fromEntries(famille.map((e) => [e.cle, accessoiresPortes(lireProgres(e.cle))])));
    };
    lire();
    return surChangement(lire);
  }, [famille]);

  // Tutoriel du parent (ADR-035) : montré une fois, après la création des enfants ; null = pas encore lu sur l'appareil.
  const [tutoriel, setTutoriel] = useState<boolean | null>(null);
  useEffect(() => setTutoriel(!lireReglagesCommuns().tutorielVu), []);

  if (famille && famille.length === 0) return <Bienvenue />; // édition publique, premier lancement (ADR-028)
  if (famille && tutoriel) return <Tutoriel onFin={() => { ecrireReglagesCommuns({ ...lireReglagesCommuns(), tutorielVu: true }); setTutoriel(false); }} />;

  return (
    <main className="min-h-screen bg-ciel flex flex-col items-center px-6 pt-14 pb-8 gap-7">
      <div className="flex flex-col items-center gap-1 mt-6">
        <p className="titre text-[22px] text-[#2B6CB0] tracking-wide">My Little English World</p>
        <h1 className="titre text-[46px] leading-none text-encre text-center">Who&apos;s playing?</h1>
        <p className="text-[17px] font-bold text-[#3D5A78] mt-1">{t("Qui joue ? Touche ton image.", "¿Quién juega? Toca tu dibujo.", langue)}</p>
      </div>
      <BoutonSon taille={76} onClick={() => direSuite(morceauxConsigne("quiJoue", "bilingue"))} etiquette="Écouter la question" />
      <div className="flex gap-5 flex-wrap justify-center">
        {(famille ?? []).map((e) => {
          const c = choix[e.cle];
          return (
            <Link key={e.cle} href={`/enfant/${e.cle}/`} className="w-[150px] flex flex-col items-center gap-2.5 bg-white rounded-[32px] px-3 py-5 shadow-[0_8px_0_#CFE3F5] active:translate-y-1">
              <span className="w-[104px] h-[104px] flex items-center justify-center">
                {c && <CompagnonHabille animal={c.animal} couleur={hexDe(c.couleur)} taille={104} accessoires={tenues[e.cle]} etiquette={`Compagnon de ${e.prenom}`} />}
              </span>
              <span className="titre text-[24px] text-encre">{e.prenom}</span>
            </Link>
          );
        })}
      </div>
      {(famille ?? []).length >= 2 && (
        <Link href="/duo/" className="titre h-[64px] px-8 rounded-full bg-[#F08A3C] shadow-[0_6px_0_#B85F1C] text-white text-[24px] flex items-center gap-2 active:translate-y-1">
          👭 Play together!
        </Link>
      )}
      <Link href="/parents/" className="mt-auto text-[15px] font-bold text-[#3D5A78] flex items-center gap-2 opacity-80">
        🔒 Parents
      </Link>
    </main>
  );
}

// Le dépôt fabrique deux applis (appli.ts, ADR-039) : My Little English World (cet écran) et My English World (9-15 ans).
export default function Page() {
  return APPLI_GRANDS ? <AccueilGrands /> : <AccueilPetits />;
}
