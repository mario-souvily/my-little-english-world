/**
 * enfants.ts — Profils des enfants, PROVISOIRE (ADR-006).
 *
 * En attendant l'espace parent relié à Supabase (phase 3), les deux profils sont fixés ici.
 * Ils ne contiennent que le prénom, une clé, le compagnon par défaut et le niveau par défaut :
 * aucune autre donnée sur les enfants. Le niveau se change dans l'espace parent.
 * Compagnons par défaut choisis par Mario (15/12/2026) : licorne pour Alessia, papillon pour Eléanor.
 * Niveaux par défaut : Alessia « petit » (4 ans), Eléanor « grand » (bientôt 6 ans) — à corriger dans
 * l'espace parent si c'est l'inverse.
 */
import type { ChoixCompagnon } from "@/metier/compagnons";

export type Niveau = "petit" | "grand";

export const ENFANTS = [
  { cle: "alessia", prenom: "Alessia", compagnon: { animal: "unicorn", couleur: "pink" } as ChoixCompagnon, niveau: "petit" as Niveau },
  { cle: "eleanor", prenom: "Eléanor", compagnon: { animal: "butterfly", couleur: "purple" } as ChoixCompagnon, niveau: "grand" as Niveau },
] as const;

export type CleEnfant = (typeof ENFANTS)[number]["cle"];
export const enfantDe = (cle: string) => ENFANTS.find((e) => e.cle === cle);
