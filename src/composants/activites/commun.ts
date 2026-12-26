/**
 * commun.ts — Ce que partagent les activités des niveaux 3 et 4 (EcranActivite.tsx) : le résultat d'une partie
 * et quelques outils. Chaque activité appelle `onFin` une seule fois, quand elle est terminée.
 */
import type { Niveau } from "@/donnees/enfants";
import type { ModeConsigne } from "@/metier/consignes";

export interface ResultatActivite {
  /** mots réussis ou ratés (statistiques par mot, stockage.ts) ; vide pour un dialogue ou le tracé */
  resultats: { mot: string; ok: boolean }[];
  erreurs: number;
}
export interface PropsActivite {
  niveau: Niveau;
  mode: ModeConsigne;
  onFin: (r: ResultatActivite) => void;
}
/** Barre d'avancement commune (même dessin que dans les leçons). */
export const pointsAvancement = (total: number, index: number) => Array.from({ length: total }, (_, i) => (i < index ? "bg-feuille" : i === index ? "bg-[#F08A3C]" : "bg-white"));
