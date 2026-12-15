/**
 * config-partage.ts — Où se trouve la base du partage (ADR-008).
 *
 * `url` : adresse du projet Supabase (https://<ref>.supabase.co).
 * `cle` : clé PUBLIQUE « publishable » (sb_publishable_…) : faite pour être dans l'appli, elle ne donne
 *         accès qu'aux deux fonctions mlew_lire / mlew_ecrire (la table elle-même est fermée).
 * NE METS JAMAIS ICI la clé secrète (sb_secret_… ou service_role) : elle ouvrirait toute la base.
 * Vide = partage désactivé (l'appli marche seule sur chaque appareil).
 */
export const CONFIG_PARTAGE = {
  url: "",
  cle: "",
};
