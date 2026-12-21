/**
 * enfants.ts — Les enfants de la famille : emplacements fixes + valeurs par défaut (ADR-006, ADR-010).
 *
 * PRINCIPE (ADR-010) : l'appli est exportée en HTML statique, donc chaque écran d'un enfant existe pour une
 * liste FIXE de clés : les 4 « emplacements » ci-dessous. Le parent choisit dans l'espace parent QUELS
 * emplacements sont utilisés et QUEL prénom ils portent ; cette liste est enregistrée sur l'appareil
 * (stockage.ts : lireFamille, ajouterEnfant…) et partagée entre appareils (fusion.ts).
 * Maximum 4 enfants. Aucune autre donnée sur les enfants que le prénom, le compagnon, le niveau et les progrès.
 * PIÈGE : « alessia » et « eleanor » sont les clés des deux premiers emplacements : les progrès déjà
 * enregistrés sont rangés sous ces clés. Ne les renomme JAMAIS (les progrès seraient perdus).
 */
import type { ChoixCompagnon } from "@/metier/compagnons";

export type Niveau = "petit" | "grand";

/** Les 4 emplacements (clés d'URL et de stockage). L'ordre est l'ordre d'attribution. */
export const EMPLACEMENTS = ["alessia", "eleanor", "enfant3", "enfant4"] as const;
export type CleEnfant = (typeof EMPLACEMENTS)[number];
export const MAX_ENFANTS = EMPLACEMENTS.length;
export const PRENOM_MAX = 20;

export interface Profil {
  cle: string;
  prenom: string;
}

/** Famille de départ (tant que le parent n'a rien changé) : les deux filles de Mario. */
export const FAMILLE_PAR_DEFAUT: Profil[] = [
  { cle: "alessia", prenom: "Alessia" },
  { cle: "eleanor", prenom: "Eléanor" },
];

/**
 * Compagnon et niveau par défaut choisis par Mario (15/12/2026) : licorne rose et « petit » pour Alessia,
 * papillon violet et « grand » pour Eléanor. Ils ne valent que pour le prénom d'origine : si le parent
 * donne un autre prénom à cet emplacement, l'enfant reçoit les valeurs neutres ci-dessous.
 */
const DEFAUTS_ORIGINE: Record<string, { prenom: string; compagnon: ChoixCompagnon; niveau: Niveau }> = {
  alessia: { prenom: "Alessia", compagnon: { animal: "unicorn", couleur: "pink" }, niveau: "petit" },
  eleanor: { prenom: "Eléanor", compagnon: { animal: "butterfly", couleur: "purple" }, niveau: "grand" },
};
const COMPAGNON_NEUTRE: ChoixCompagnon = { animal: "cat", couleur: "pink" };

export const estEmplacement = (cle: string): cle is CleEnfant => (EMPLACEMENTS as readonly string[]).includes(cle);

/** Compagnon par défaut d'un enfant (avant qu'il en choisisse un). */
export function compagnonParDefaut(cle: string, prenom?: string): ChoixCompagnon {
  const d = DEFAUTS_ORIGINE[cle];
  return d && (prenom === undefined || prenom === d.prenom) ? d.compagnon : COMPAGNON_NEUTRE;
}
/** Niveau par défaut d'un enfant. */
export function niveauParDefaut(cle: string, prenom?: string): Niveau {
  const d = DEFAUTS_ORIGINE[cle];
  return d && (prenom === undefined || prenom === d.prenom) ? d.niveau : "petit";
}
