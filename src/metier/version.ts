/**
 * version.ts — Numéro de version installée + adresse de la page où trouver la dernière (ADR-023).
 *
 * POURQUOI : Android interdit à une appli d'installer un APK sans appui de l'adulte, et le dépôt GitHub est PRIVÉ :
 * l'appli ne peut donc pas interroger GitHub elle-même (il faudrait y mettre une clé, interdit). Le bouton de l'espace
 * parent ouvre la page des versions dans le navigateur du téléphone (déjà connecté à GitHub) et affiche le numéro installé :
 * le parent compare, télécharge le .apk le plus récent et l'installe par-dessus.
 * D'OÙ VIENT LE NUMÉRO : `NEXT_PUBLIC_BUILD` = numéro de build GitHub Actions, écrit dans le code au moment de la construction
 * (.github/workflows/apk.yml). En développement local il est absent : on affiche « développement ».
 */
export const NUMERO_VERSION: string = process.env.NEXT_PUBLIC_BUILD ?? "";
export const PAGE_VERSIONS = "https://github.com/mario-souvily/my-little-english-world/releases";
export const libelleVersion = () => (NUMERO_VERSION ? `test-${NUMERO_VERSION}` : "développement");
