/**
 * entrainement.ts — Ce qu'on fait travailler à l'enfant HORS des leçons : l'ENTRAÎNEMENT libre et le BILAN de fin de
 * niveau (ADR-041, 30/12/2026, demandes de Mario : « l'entraînement sans avoir à refaire les leçons » et « un bilan à
 * la fin de chaque niveau, 10 questions pour les petits »). Fonctions pures : aucun stockage, aucun écran.
 *
 * PRINCIPE : on ne pose JAMAIS une question sur une leçon que l'enfant n'a pas faite. `matiere(niveau, lecons)` ramasse
 * ce qu'il a vu dans un niveau ; `manches(…)` en tire une suite de petites parties (« manches »), chacune jouée par un
 * écran qui existe déjà (Manches.tsx) :
 *   niveau 1 et 2 → « ecoute »    : on entend le mot ou la phrase, on touche le bon dessin (JeuEcoute) ;
 *   niveau 3      → « dialogue »  : Max pose une question, on choisit la réponse (ActiviteDialogue, sans le dialogue) ;
 *   niveau 4      → « lecture »   : première lettre, lire un mot, épeler (ActiviteLecture) — le tracé n'est pas noté ;
 *   niveau 5      → « grammaire » : phrases à trou (ActiviteGrammaire, sans les modèles).
 * DEUX FAÇONS DE CHOISIR : "rates" (entraînement : ce que l'enfant a le plus raté revient en premier) et "hasard"
 * (bilan : au hasard dans tout ce qu'il a fait, pour mesurer honnêtement).
 * Les questions « libres » des dialogues (« Do you like chocolate? », toutes les réponses sont justes) ne sont pas
 * posées ici : elles ne mesurent rien.
 */
import type { Dialogue, QuestionDialogue } from "@/contenus/dialogues";
import type { ExerciceGrammaire } from "@/contenus/grammaire";
import { ACTIVITES, GROUPES, NIVEAUX } from "@/contenus/parcours";
import { LECONS, type Mot } from "@/contenus/vocabulaire";
import type { Niveau } from "@/donnees/enfants";
import { melanger, questionPour, type Question } from "@/metier/jeu";

type Etoiles = Record<string, number>;
type Erreurs = Record<string, { ok: number; ko: number }>;
export type SorteLecture = "sons" | "lire" | "epeler";
export type Manche =
  | { sorte: "ecoute"; questions: Question[] }
  | { sorte: "dialogue"; dialogue: Dialogue }
  | { sorte: "lecture"; quoi: SorteLecture; mots: Mot[] }
  | { sorte: "grammaire"; exercices: ExerciceGrammaire[] };
/** Nombre de questions d'une manche. */
export const tailleManche = (m: Manche): number => (m.sorte === "ecoute" ? m.questions.length : m.sorte === "dialogue" ? m.dialogue.questions.length : m.sorte === "lecture" ? m.mots.length : m.exercices.length);

/** Les cinq matières de l'entraînement, une par niveau du parcours (mêmes noms et emoji que les niveaux). */
export const MATIERES = NIVEAUX.map((n) => ({ niveau: n.n as number, en: ["Words", "Sentences", "Talk", "Read", "Grammar"][n.n - 1], fr: n.titreFr, es: n.titreEs, emoji: n.emoji }));

export interface Matiere {
  mots: Mot[];
  questions: QuestionDialogue[];
  lecture: Record<SorteLecture, Mot[]>;
  exercices: ExerciceGrammaire[];
}
/** Tout ce que l'enfant a déjà vu dans un niveau (leçons et activités qui ont au moins une étoile). */
export function matiere(niveau: number, lecons: Etoiles): Matiere {
  const cles = new Set(GROUPES.filter((g) => g.niveau === niveau && !g.bonus).map((g) => g.cle));
  const faites = ACTIVITES.filter((a) => cles.has(a.groupe) && (lecons[a.id] ?? 0) > 0);
  const sansDoublon = (l: Mot[]) => l.filter((m, i) => l.findIndex((x) => x.en === m.en) === i);
  const deLecture = (s: SorteLecture) => sansDoublon(faites.filter((a) => a.sorte === s).flatMap((a) => a.mots ?? []));
  return {
    mots: sansDoublon(LECONS.filter((l) => cles.has(l.ile) && (lecons[l.id] ?? 0) > 0).flatMap((l) => l.mots)),
    questions: faites.flatMap((a) => a.dialogue?.questions ?? []).filter((q) => !q.libre),
    lecture: { sons: deLecture("sons"), lire: deLecture("lire"), epeler: deLecture("epeler") },
    exercices: faites.flatMap((a) => a.exercices ?? []),
  };
}
/** Y a-t-il assez de matière vue pour s'entraîner sur ce niveau ? (4 dessins différents pour un jeu d'écoute, etc.) */
export function assezDeMatiere(niveau: number, lecons: Etoiles): boolean {
  const m = matiere(niveau, lecons);
  if (niveau <= 2) return m.mots.length >= 4;
  if (niveau === 3) return m.questions.length >= 3;
  if (niveau === 4) return m.lecture.sons.length + m.lecture.lire.length + m.lecture.epeler.length >= 3;
  return m.exercices.length >= 3;
}

/** Trie du plus raté au moins raté (ordre au hasard entre égaux), ou mélange simplement. */
function choisir<T>(liste: T[], cle: (x: T) => string, combien: number, erreurs: Erreurs, facon: "rates" | "hasard"): T[] {
  const hasard = melanger(liste);
  if (facon === "hasard") return hasard.slice(0, combien);
  const score = (x: T) => { const s = erreurs[cle(x)] ?? { ok: 0, ko: 0 }; return s.ko - s.ok * 0.5; };
  return melanger(hasard.sort((a, b) => score(b) - score(a)).slice(0, combien));
}
/** Répartit `combien` questions entre plusieurs réserves, le plus également possible, sans dépasser aucune réserve. */
export function repartir(reserves: number[], combien: number): number[] {
  const parts = reserves.map(() => 0);
  let reste = Math.min(combien, reserves.reduce((a, b) => a + b, 0));
  while (reste > 0) {
    for (let i = 0; i < reserves.length && reste > 0; i++) {
      if (parts[i] < reserves[i]) { parts[i] += 1; reste -= 1; }
    }
  }
  return parts;
}

/**
 * Les manches d'un entraînement ou d'un bilan sur un niveau : `combien` questions en tout (moins si l'enfant n'a pas
 * vu assez de choses). `reglage` : « petit » = 2 dessins au choix, « grand » = 4.
 */
export function manches(niveau: number, lecons: Etoiles, erreurs: Erreurs, reglage: Niveau, combien: number, facon: "rates" | "hasard"): Manche[] {
  const m = matiere(niveau, lecons);
  if (niveau <= 2) {
    const mots = choisir(m.mots, (x) => x.en, combien, erreurs, facon);
    return mots.length ? [{ sorte: "ecoute", questions: mots.map((x) => questionPour(x, reglage === "petit" ? 2 : 4, null)) }] : [];
  }
  if (niveau === 3) {
    const questions = choisir(m.questions, (q) => q.en, combien, erreurs, facon);
    return questions.length ? [{ sorte: "dialogue", dialogue: { id: "entrainement", titreEn: "Let's talk!", titreFr: "", titreEs: "", emoji: "💬", repliques: [], questions } }] : [];
  }
  if (niveau === 4) {
    const sortes: SorteLecture[] = ["sons", "lire", "epeler"];
    const parts = repartir(sortes.map((s) => m.lecture[s].length), combien);
    return sortes.flatMap((s, i): Manche[] => (parts[i] ? [{ sorte: "lecture", quoi: s, mots: choisir(m.lecture[s], (x) => x.en, parts[i], erreurs, facon) }] : []));
  }
  const exercices = choisir(m.exercices, (e) => e.phrase, combien, erreurs, facon);
  return exercices.length ? [{ sorte: "grammaire", exercices }] : [];
}
