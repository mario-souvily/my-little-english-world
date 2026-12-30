"use client";
/**
 * Manches.tsx — Joue une suite de « manches » l'une après l'autre (entraînement libre et bilan de niveau, ADR-041).
 * Une manche = une petite partie jouée par un écran qui existe déjà (voir metier/entrainement.ts) : jeu d'écoute,
 * questions de dialogue, lecture, phrases à trou. Ce composant ne fait que les enchaîner et additionner les résultats.
 * `onFin` est appelé UNE fois, après la dernière manche, avec :
 *   - `resultats` : mots et phrases réussis ou ratés (statistiques par mot, stockage.ts) ;
 *   - `erreurs`   : nombre de mauvais touchers (pour les étoiles d'un entraînement) ;
 *   - `bonnes` / `total` : questions réussies DU PREMIER COUP sur le nombre de questions (pour la note d'un bilan).
 * `strict` (bilan) : un mot raté n'est pas reposé en fin de partie, pour garder exactement le nombre de questions.
 */
import { useRef, useState } from "react";
import { JeuEcoute } from "@/composants/JeuEcoute";
import { ActiviteDialogue } from "@/composants/activites/ActiviteDialogue";
import { ActiviteGrammaire } from "@/composants/activites/ActiviteGrammaire";
import { ActiviteLecture } from "@/composants/activites/ActivitesLecture";
import { reussies, type ResultatActivite } from "@/composants/activites/commun";
import type { Niveau } from "@/donnees/enfants";
import type { ModeConsigne } from "@/metier/consignes";
import { tailleManche, type Manche } from "@/metier/entrainement";

export interface ResultatManches { resultats: { mot: string; ok: boolean }[]; erreurs: number; bonnes: number; total: number }

export function Manches({ manches, niveau, mode, strict = false, onFin }: { manches: Manche[]; niveau: Niveau; mode: ModeConsigne; strict?: boolean; onFin: (r: ResultatManches) => void }) {
  const [i, setI] = useState(0);
  const cumul = useRef<ResultatManches>({ resultats: [], erreurs: 0, bonnes: 0, total: 0 });
  const manche = manches[i];
  if (!manche) return null;
  function suite(r: ResultatActivite) {
    const c = cumul.current;
    cumul.current = { resultats: [...c.resultats, ...r.resultats], erreurs: c.erreurs + r.erreurs, bonnes: c.bonnes + Math.min(reussies(r), tailleManche(manche)), total: c.total + tailleManche(manche) };
    if (i + 1 < manches.length) setI(i + 1);
    else onFin(cumul.current);
  }
  const commun = { niveau, mode, onFin: suite };
  return (
    <div key={i} className="w-full flex flex-col items-center" data-manche={manche.sorte} data-manche-numero={i}>
      {manche.sorte === "ecoute" && <JeuEcoute questions={manche.questions} ileCle={null} mode={mode} sansRattrapage={strict} onFin={suite} />}
      {manche.sorte === "dialogue" && <ActiviteDialogue {...commun} dialogue={manche.dialogue} sansEcoute />}
      {manche.sorte === "lecture" && <ActiviteLecture {...commun} sorte={manche.quoi} mots={manche.mots} />}
      {manche.sorte === "grammaire" && <ActiviteGrammaire {...commun} exercices={manche.exercices} sansModeles />}
    </div>
  );
}
