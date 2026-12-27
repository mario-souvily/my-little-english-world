/**
 * defis.ts — Les défis de la semaine (ADR-030, idée 4 retenue par Mario le 25/12/2026).
 *
 * TROIS DÉFIS, les mêmes chaque semaine, remis à zéro chaque LUNDI :
 *   jouer JOURS_BUT jours différents · finir LECONS_BUT leçons · réussir MOTS_BUT mots différents.
 * Calculés à partir de ce qui est déjà enregistré (jours joués, journal du bilan) : rien de plus à stocker,
 * sauf la médaille réclamée (stockage.ts, `trophees` = identifiants de semaine).
 * RÉCOMPENSE : une médaille par semaine réussie (+5 étoiles) ; 1, 2, 3 médailles débloquent les cadeaux RARES de
 * la maison (recompenses.ts, RARES).
 * ESPRIT : jamais de défi perdu ni de série cassée affichée à l'enfant ; une semaine non réussie disparaît
 * simplement le lundi. Les buts sont faits pour être atteints en jouant 10 minutes, 4 jours.
 * Fonctions pures : testées par tests/recompenses.test.ts.
 */
import type { Progres } from "@/donnees/stockage";

export const JOURS_BUT = 4;
export const LECONS_BUT = 3;
export const MOTS_BUT = 15;

const cle = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Les 7 jours (AAAA-MM-JJ) de la semaine de `maintenant`, du lundi au dimanche. Le premier sert d'identifiant de semaine. */
export function joursDeLaSemaine(maintenant = new Date()): string[] {
  const depuisLundi = (maintenant.getDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, i) => cle(new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate() - depuisLundi + i)));
}

export interface Defi {
  cle: "jours" | "lecons" | "mots";
  emoji: string;
  en: string;
  fr: string;
  es: string;
  fait: number;
  but: number;
}
export interface Semaine {
  id: string;
  defis: Defi[];
  reussie: boolean;
  /** médaille déjà réclamée pour cette semaine */
  reclamee: boolean;
  medailles: number;
}

export function semaineDe(p: Progres, maintenant = new Date()): Semaine {
  const jours = joursDeLaSemaine(maintenant);
  let lecons = 0;
  const mots = new Set<string>();
  for (const j of jours) {
    const x = p.journal?.[j];
    if (!x) continue;
    lecons += x.lecons ?? 0;
    for (const m of x.ok ?? []) mots.add(m);
  }
  const joues = jours.filter((j) => (p.jours ?? []).includes(j)).length;
  const defis: Defi[] = [
    { cle: "jours", emoji: "📅", en: `Play ${JOURS_BUT} days`, fr: `Joue ${JOURS_BUT} jours cette semaine`, es: `Juega ${JOURS_BUT} días esta semana`, fait: Math.min(joues, JOURS_BUT), but: JOURS_BUT },
    { cle: "lecons", emoji: "🏝️", en: `Finish ${LECONS_BUT} lessons`, fr: `Termine ${LECONS_BUT} leçons`, es: `Termina ${LECONS_BUT} lecciones`, fait: Math.min(lecons, LECONS_BUT), but: LECONS_BUT },
    { cle: "mots", emoji: "⭐", en: `Get ${MOTS_BUT} words right`, fr: `Réussis ${MOTS_BUT} mots différents`, es: `Acierta ${MOTS_BUT} palabras diferentes`, fait: Math.min(mots.size, MOTS_BUT), but: MOTS_BUT },
  ];
  const trophees = p.trophees ?? [];
  return { id: jours[0], defis, reussie: defis.every((d) => d.fait >= d.but), reclamee: trophees.includes(jours[0]), medailles: trophees.length };
}
