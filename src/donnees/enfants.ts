/**
 * enfants.ts — Profils des enfants, PROVISOIRE (ADR-006).
 *
 * En attendant l'espace parent et la base Supabase (phase 3), les deux profils sont fixés ici.
 * Ils ne contiennent que le prénom et une clé : aucune autre donnée sur les enfants.
 * Quand l'espace parent existera, ces profils viendront de la base et ce fichier disparaîtra.
 */
export const ENFANTS = [
  { cle: "alessia", prenom: "Alessia" },
  { cle: "eleanor", prenom: "Eléanor" },
] as const;

export type CleEnfant = (typeof ENFANTS)[number]["cle"];
export const enfantDe = (cle: string) => ENFANTS.find((e) => e.cle === cle);
