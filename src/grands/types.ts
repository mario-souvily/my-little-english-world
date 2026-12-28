/**
 * types.ts — Formes du contenu de My English World (9-15 ans, ADR-039). Voir contenu.ts pour l'explication du parcours.
 * Fichier à part pour que contenu.ts, fabrique.ts et les fichiers de palier puissent tous les importer sans boucle.
 */
import type { Dialogue } from "@/contenus/dialogues";

export type Tranche = "9-11" | "12-15";
export interface MotG { en: string; fr: string; es: string; image?: [string, string] }
export interface Trou { phrase: string; trou: string; faux: string[]; fr: string; es: string }
export interface Phrase { en: string; fr: string; es: string }
export type Section = "v" | "g" | "e" | "l" | "s";
export interface Etape {
  id: string;
  section: Section | "bilan";
  titreEn: string;
  titreFr: string;
  titreEs: string;
  emoji: string;
  mots?: MotG[];
  regle?: { fr: string; es: string };
  trous?: Trou[];
  dialogue?: Dialogue;
  texte?: Phrase[];
  questions?: { en: string; choix: string[] }[];
  phrases?: Phrase[];
}
export interface Palier { n: number; nom: string; cadre: string; fr: string; es: string; etapes: Etape[] }

