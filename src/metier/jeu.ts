/**
 * jeu.ts — Fabrique les questions du jeu « Listen and find » (on entend un mot, on touche le bon dessin).
 *
 * DIFFICULTÉ PROGRESSIVE :
 * - niveau « petit » (3-4 ans) : 2 dessins au choix ;
 * - niveau « grand » (5-6 ans) : 3 dessins, puis 4 à partir de la 4e île ;
 * - chaque mot de la leçon est demandé une fois ; un mot raté revient à la fin (une seule fois de plus) ;
 * - des mots déjà appris reviennent (rappel espacé) : 1 au niveau « petit », 2 au niveau « grand ».
 * Les intrus viennent de la même île d'abord (plus difficile à distinguer), puis de tout le vocabulaire.
 * Deux mots ayant la même image, ou le même mot anglais, ne sont jamais proposés ensemble.
 */
import { imageDe } from "@/contenus/images";
import { LECONS, TOUS_LES_MOTS, ileDe, type Lecon, type Mot } from "@/contenus/vocabulaire";
import type { Niveau } from "@/donnees/enfants";

export interface Question {
  mot: Mot;
  choix: Mot[];
}

export function melanger<T>(liste: T[]): T[] {
  const r = [...liste];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

/** Identité visuelle d'un mot : deux mots de même signature ont la même image et ne sont jamais proposés ensemble. */
export const signature = (m: Mot) => (m.photo ? `photo:${m.en}` : JSON.stringify(imageDe(m.en, m.cat)));

export function nombreDeChoix(niveau: Niveau, ileCle: string | null): number {
  if (niveau === "petit") return 2;
  const rang = ileCle ? LECONS.findIndex((l) => l.ile === ileCle) : 99;
  const indexIle = rang < 0 ? 0 : new Set(LECONS.slice(0, rang).map((l) => l.ile)).size;
  return indexIle >= 3 ? 4 : 3;
}

export function questionPour(mot: Mot, n: number, ileCle: string | null): Question {
  const proches = ileCle ? (ileDe(ileCle)?.lecons.flatMap((l) => l.mots) ?? []) : [];
  const vus = new Set([signature(mot)]);
  const motsVus = new Set([mot.en.toLowerCase()]); // jamais deux fois le même mot anglais (orange couleur / fruit)
  const intrus: Mot[] = [];
  for (const m of [...melanger(proches), ...melanger(TOUS_LES_MOTS)]) {
    if (intrus.length >= n - 1) break;
    const s = signature(m);
    if (vus.has(s) || motsVus.has(m.en.toLowerCase())) continue;
    vus.add(s);
    motsVus.add(m.en.toLowerCase());
    intrus.push(m);
  }
  return { mot, choix: melanger([mot, ...intrus]) };
}

/** Questions d'une leçon (mots de la leçon, + révision pour les grands). */
export function questionsLecon(lecon: Lecon, niveau: Niveau, motsAppris: Mot[]): Question[] {
  const n = nombreDeChoix(niveau, lecon.ile);
  // Rappel espacé : des mots des leçons d'avant reviennent dans le jeu (1 pour les petits, 2 pour les grands).
  const enRevision = melanger(motsAppris.filter((m) => !lecon.mots.some((x) => x.en === m.en))).slice(0, niveau === "grand" ? 2 : 1);
  return melanger([...lecon.mots, ...enRevision]).map((m) => questionPour(m, n, lecon.ile));
}

/** Questions de révision : les mots déjà vus, en priorité ceux qui ont été le plus ratés. */
export function questionsRevision(motsAppris: Mot[], erreurs: Record<string, { ok: number; ko: number }>, niveau: Niveau, combien = 8): Question[] {
  const n = niveau === "petit" ? 2 : 4;
  const tries = melanger(motsAppris).sort((a, b) => {
    const sa = erreurs[a.en] ?? { ok: 0, ko: 0 };
    const sb = erreurs[b.en] ?? { ok: 0, ko: 0 };
    return sb.ko - sb.ok * 0.5 - (sa.ko - sa.ok * 0.5);
  });
  return melanger(tries.slice(0, combien)).map((m) => questionPour(m, n, null));
}

/** Étoiles d'une partie : 3 sans erreur, 2 avec une ou deux erreurs, 1 sinon (on gagne toujours). */
export const etoilesPour = (erreurs: number) => (erreurs === 0 ? 3 : erreurs <= 2 ? 2 : 1);
