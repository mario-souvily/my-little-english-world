"use client";
/**
 * MesMots.tsx — « My family words » côté enfant (ADR-027) : les mots ajoutés par le parent, avec leur photo.
 * Deux temps, comme une leçon : découverte (photo, mot dit, précédent / suivant), puis le jeu « Listen and find »
 * avec ces mots (au moins 2 mots). La partie donne des étoiles bonus. Aucun progrès mot par mot n'est enregistré
 * (ces mots ne sont pas dans le vocabulaire commun et ne sont pas partagés entre appareils).
 */
import { useTr } from "@/donnees/useTr";
import { useEffect, useState } from "react";
import { BoutonRetour } from "@/composants/BoutonRetour";
import { BoutonSon } from "@/composants/BoutonSon";
import { Bravo } from "@/composants/Bravo";
import { EnfantInconnu } from "@/composants/EnfantInconnu";
import { ImageMot } from "@/composants/ImageMot";
import { JeuEcoute } from "@/composants/JeuEcoute";
import type { Mot } from "@/contenus/vocabulaire";
import { ajouterBonus, lireCompagnon, lireMesMots, lireProgres, lireReglagesCommuns, lireReglagesEnfant } from "@/donnees/stockage";
import { useProfil } from "@/donnees/useFamille";
import type { ChoixCompagnon } from "@/metier/compagnons";
import { modeConsigne, morceauxConsigne, type ModeConsigne } from "@/metier/consignes";
import { etoilesPour, melanger, type Question } from "@/metier/jeu";
import { accessoiresPortes, type Accessoire } from "@/metier/recompenses";
import { direSuite, type Langue } from "@/metier/voix";

type Etape = { nom: "decouverte"; i: number } | { nom: "jeu"; questions: Question[] } | { nom: "bravo"; etoiles: number };

export function MesMots({ enfant }: { enfant: string }) {
  const tr = useTr(); // textes dans la langue de la famille (useTr.ts)
  const profil = useProfil(enfant);
  const [mots, setMots] = useState<Mot[] | null>(null);
  const [etape, setEtape] = useState<Etape>({ nom: "decouverte", i: 0 });
  const [compagnon, setCompagnon] = useState<ChoixCompagnon | null>(null);
  const [accessoires, setAccessoires] = useState<Accessoire[]>([]);
  const [mode, setMode] = useState<ModeConsigne>("fr");
  const [direFr, setDireFr] = useState(true);
  const [partie, setPartie] = useState(0);
  useEffect(() => {
    const p = lireProgres(enfant);
    setMots(lireMesMots().map((m) => ({ en: m.en, fr: m.fr, cat: "", photo: m.photo })));
    setCompagnon(lireCompagnon(enfant));
    setAccessoires(accessoiresPortes(p));
    setMode(modeConsigne(p));
    setDireFr(lireReglagesCommuns().direFrancais);
  }, [enfant, partie]);
  const mot = mots && etape.nom === "decouverte" ? (mots[etape.i] ?? null) : null;
  useEffect(() => {
    if (!mot) return;
    const dit: [string, Langue][] = direFr && mot.fr ? [[mot.fr, tr.langue], [mot.en, "en"]] : [[mot.en, "en"]];
    const premier = etape.nom === "decouverte" && etape.i === 0;
    const t = setTimeout(() => direSuite(premier ? [...morceauxConsigne("mesMots", mode), ...dit] : dit), 400);
    return () => clearTimeout(t);
  }, [mot, etape, mode, direFr]);
  if (profil === undefined || !mots) return <main className="min-h-screen bg-[#FFF1E2]" />;
  if (profil === null) return <EnfantInconnu />;
  const menu = `/jeux/${enfant}/`;

  function lancerJeu() {
    if (!mots) return;
    const n = Math.min(mots.length, lireReglagesEnfant(enfant).niveau === "petit" ? 2 : 4);
    const questions = melanger(mots).slice(0, 8).map((m) => ({ mot: m, choix: melanger([m, ...melanger(mots.filter((x) => x.en !== m.en)).slice(0, n - 1)]) }));
    setEtape({ nom: "jeu", questions });
  }

  return (
    <main className="min-h-screen bg-[#FFF1E2] flex flex-col items-center px-5 pt-5 pb-8 gap-5 max-w-[520px] mx-auto w-full">
      <div className="self-stretch flex items-center justify-between gap-3">
        <BoutonRetour vers={menu} />
        <span className="titre text-[20px] text-[#8A4B14] text-center">📸 My family words</span>
        <span className="w-[52px]" />
      </div>
      {mots.length === 0 && <p className="text-[18px] font-bold text-center mt-10 text-[#8A4B14]">{tr("Pas encore de mots. Demande à papa ou maman d'en ajouter dans l'espace parent !")}</p>}
      {etape.nom === "decouverte" && mot && (
        <>
          <div className="flex gap-1.5 w-full">
            {mots.map((_, i) => (
              <span key={i} className={`h-3 flex-1 rounded-full ${i <= etape.i ? "bg-[#F08A3C]" : "bg-[#F6D2B2]"}`} />
            ))}
          </div>
          <div className="w-full bg-white rounded-[40px] shadow-[0_10px_0_#F6D2B2] flex flex-col items-center gap-3 py-7 px-4">
            <ImageMot en={mot.en} photo={mot.photo} taille={210} />
            <span className="titre text-[44px] leading-none text-encre text-center">{mot.en}</span>
            {mot.fr && <span className="text-[20px] text-[#8A4B14] font-bold">{mot.fr}</span>}
          </div>
          <div className="flex items-center gap-3 w-full">
            <button type="button" aria-label="Mot précédent" disabled={etape.i === 0} onClick={() => setEtape({ nom: "decouverte", i: etape.i - 1 })} className="titre w-[72px] h-[72px] shrink-0 rounded-full bg-[#F08A3C] shadow-[0_7px_0_#B85F1C] text-white text-[30px] active:translate-y-1 disabled:opacity-30 disabled:shadow-none">
              ←
            </button>
            <BoutonSon taille={72} onClick={() => direSuite([[mot.en, "en"]], 0.6)} etiquette="Écouter lentement" />
            {etape.i + 1 < mots.length ? (
              <button type="button" onClick={() => setEtape({ nom: "decouverte", i: etape.i + 1 })} className="titre flex-1 h-[72px] rounded-full bg-feuille shadow-[0_7px_0_#1C6646] text-white text-[26px] active:translate-y-1">
                Next →
              </button>
            ) : mots.length >= 2 ? (
              <button type="button" onClick={lancerJeu} className="titre flex-1 h-[72px] rounded-full bg-feuille shadow-[0_7px_0_#1C6646] text-white text-[26px] active:translate-y-1">
                Let&apos;s play!
              </button>
            ) : (
              <span className="flex-1" />
            )}
          </div>
        </>
      )}
      {etape.nom === "jeu" && (
        <JeuEcoute
          key={partie}
          questions={etape.questions}
          ileCle={null}
          mode={mode}
          sansRattrapage
          onRetour={() => setEtape({ nom: "decouverte", i: mots.length - 1 })}
          onFin={({ erreurs }) => {
            const etoiles = etoilesPour(erreurs);
            ajouterBonus(enfant, etoiles);
            setEtape({ nom: "bravo", etoiles });
          }}
        />
      )}
      {etape.nom === "bravo" && compagnon && (
        <Bravo
          etoiles={etape.etoiles}
          mode={mode}
          compagnon={compagnon}
          accessoires={accessoires}
          carte={menu}
          retour="Games"
          message={tr("+ {0} ⭐ pour la maison de ton ami !", etape.etoiles)}
          rejouer={() => {
            setPartie(partie + 1);
            setEtape({ nom: "decouverte", i: 0 });
          }}
        />
      )}
    </main>
  );
}
