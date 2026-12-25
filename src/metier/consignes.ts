/**
 * consignes.ts — Ce que l'appli dit pour guider l'enfant (consignes), en français puis peu à peu en anglais.
 *
 * PRINCIPE (validé par Mario le 15/12/2026) : les MOTS à apprendre restent en anglais (avec l'image et la
 * traduction française dite) ; les CONSIGNES (« touche le bon dessin »…) sont d'abord dites en français pour
 * que l'enfant comprenne ce qu'on attend d'elle, puis passent progressivement à l'anglais :
 *   - « fr »       : moins de 3 îles terminées → consigne en français seulement ;
 *   - « bilingue » : de 3 à 7 îles terminées   → français puis anglais (elle apprend la petite phrase) ;
 *   - « en »       : 8 îles terminées ou plus  → anglais seulement.
 * Une île est « terminée » quand toutes ses leçons ont au moins une étoile.
 * À l'écran : le titre reste en anglais ; une ligne en français s'affiche dessous tant que le mode n'est pas « en ».
 * Pour ajouter une consigne : ajoute-la dans CONSIGNES, puis utilise direConsigne / sousTitre.
 */
import { ILES } from "@/contenus/vocabulaire";
import type { Progres } from "@/donnees/stockage";
import type { Langue } from "@/metier/voix";

export type ModeConsigne = "fr" | "bilingue" | "en";

export const SEUIL_BILINGUE = 3;
export const SEUIL_ANGLAIS = 8;

export function ilesTerminees(p: Progres | null): number {
  if (!p) return 0;
  return ILES.filter((i) => i.lecons.every((l) => (p.lecons[l.id] ?? 0) > 0)).length;
}

export function modeConsigne(p: Progres | null): ModeConsigne {
  const n = ilesTerminees(p);
  return n >= SEUIL_ANGLAIS ? "en" : n >= SEUIL_BILINGUE ? "bilingue" : "fr";
}

export const CONSIGNES = {
  quiJoue: { fr: "Qui joue ? Touche ton image.", en: "Who's playing?" },
  meteo: { fr: "Quel temps fait-il aujourd'hui ? Touche le bon dessin.", en: "What's the weather like?" },
  carte: { fr: "Choisis une leçon. Touche le bouton qui saute.", en: "Where to?" },
  ami: { fr: "Choisis ton ami, puis sa couleur.", en: "Choose your friend!" },
  decouverte: { fr: "Écoute bien et répète le mot.", en: "Listen and say it!" },
  suivant: { fr: "Touche la flèche verte pour le mot suivant.", en: "Next!" },
  jeu: { fr: "Écoute le mot, et touche le bon dessin.", en: "Listen and find the right picture." },
  rate: { fr: "Essaie encore !", en: "Try again!" },
  bravo: { fr: "Bravo !", en: "Great job!" },
  revision: { fr: "On révise les mots que tu connais.", en: "Let's play again!" },
  geste: { fr: "Fais le geste en disant le mot !", en: "Do the action and say it!" },
  // Mini-jeux, maison, album (ADR-027)
  jeux: { fr: "Choisis un jeu !", en: "Let's play a game!" },
  vraifaux: { fr: "Regarde le dessin et écoute le mot. Si c'est le bon mot, touche le pouce vert. Sinon, touche le pouce rouge.", en: "Look and listen. Yes or no?" },
  memory: { fr: "Retourne deux cartes pour trouver les deux mêmes dessins.", en: "Find the pairs!" },
  glisser: { fr: "Touche un mot pour l'écouter, puis glisse-le sur le bon dessin.", en: "Drag the word to the right picture." },
  intrus: { fr: "Trois dessins vont ensemble. Touche celui qui ne va pas avec les autres.", en: "Which one is different?" },
  maison: { fr: "Voici la maison de ton ami. Avec tes étoiles, offre-lui des cadeaux !", en: "Welcome home!" },
  album: { fr: "Voici tes autocollants. Touche un dessin pour écouter le mot.", en: "Your stickers!" },
  mesMots: { fr: "Voici les mots de ta famille. Écoute et répète.", en: "My family words!" },
  duo: { fr: "On joue à deux, chacun son tour. Écoute le mot, et touche le bon dessin.", en: "Let's play together!" },
  pause: { fr: "Tu as bien travaillé ! C'est assez pour aujourd'hui. À demain !", en: "Well done! That's enough for today. See you tomorrow!" },
} as const;
export type CleConsigne = keyof typeof CONSIGNES;

/** Morceaux à dire (voix.ts, direSuite) pour une consigne, selon le mode. */
export function morceauxConsigne(cle: CleConsigne, mode: ModeConsigne): [string, Langue][] {
  const c = CONSIGNES[cle];
  if (mode === "fr") return [[c.fr, "fr"]];
  if (mode === "bilingue") return [[c.fr, "fr"], [c.en, "en"]];
  return [[c.en, "en"]];
}

/** Ligne en français à afficher sous un titre anglais (rien en mode « en »). */
export const sousTitre = (cle: CleConsigne, mode: ModeConsigne) => (mode === "en" ? null : CONSIGNES[cle].fr);
