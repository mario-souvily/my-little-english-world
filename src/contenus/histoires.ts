/**
 * histoires.ts — Histoires et comptines (ADR-015, refaites par l'ADR-018).
 *
 * POURQUOI : chansons, comptines et histoires sont un pilier de l'apprentissage d'une langue entre 3 et 7 ans
 * (recommandations maternelle 2019, ADR-014).
 * DEUX SORTES, toutes deux ENREGISTRÉES par de vraies voix humaines (LibriVox, domaine public) : voir contes-audio.ts.
 * Les anciennes histoires écrites par nous (retirées le 21/12/2026) et les comptines jouées par la synthèse
 * vocale du téléphone (qui ne sait pas chanter) ont été remplacées (ADR-019).
 * - « histoire » : conte lu ; « comptine » : chanson chantée.
 * LECTURE : continue, sans bouton à toucher (Histoires.tsx). Une page = ce qui s'affiche pendant qu'on l'entend.
 * `dire` : petite phrase que l'enfant répète ; le lecteur laisse un silence après la page pour qu'elle le fasse.
 * RÈGLES : n'ajoute QUE des textes du domaine public (avant 1929, date sûre) ou écrits par nous ; jamais de
 * chanson récente ni de personnage existant. Chaque image citée doit exister (« mot », « catégorie » de images-3d.ts).
 */
import { CONTES_AUDIO } from "@/contenus/contes-audio";
import { HISTOIRES_PERSO } from "@/contenus/histoires-perso";
import { HISTOIRES_SIMPLES } from "@/contenus/histoires-simples";
import type { Langue } from "@/metier/voix";

export interface PageHistoire {
  images: ([string, string] | [string])[]; // [mot anglais, catégorie] ; sans catégorie : image « emoji » du mot (images.ts)
  morceaux: [string, Langue][];
  affiche: string;
  dire?: string; // phrase à répéter : le lecteur laisse un silence après la page
  notes?: [number, number][]; // air joué avant la voix (intro des comptines seulement)
  /** CONTES AUDIO (ADR-019) : seconde du fichier audio où la page commence ; `anglais` = texte lu ; `francais` = résumé pour le parent */
  debut?: number;
  anglais?: string;
  francais?: string;
  /** traduction espagnole de la page (histoires-simples.ts) : dite et affichée à la place du français (ADR-035) */
  espagnol?: string;
}
/** Enregistrement humain (LibriVox, domaine public) lu à la place de la synthèse vocale : voir contes-audio.ts. */
export interface AudioHistoire {
  fichier: string; // chemin sous public/ (le préfixe NEXT_PUBLIC_BASE est ajouté à la lecture)
  lecteur: string; // lecteur cité à la fin
  source: string; // page LibriVox du recueil (pour la documentation)
}
export interface Histoire {
  id: string;
  sorte: "histoire" | "comptine";
  titreEn: string;
  titreFr: string;
  titreEs?: string;
  emoji: string;
  pages: PageHistoire[];
  audio?: AudioHistoire;
  /** histoire personnalisée (histoires-perso.ts) : textes à marqueurs {prenom}, {ami}… dits par la synthèse vocale */
  perso?: boolean;
}

/** Les histoires d'aujourd'hui (écrites pour l'appli, voix enregistrée), les chansons (LibriVox), puis les histoires personnalisées. */
export const HISTOIRES: Histoire[] = [...HISTOIRES_SIMPLES, ...CONTES_AUDIO, ...HISTOIRES_PERSO];

export const histoireDe = (id: string) => HISTOIRES.find((h) => h.id === id);
