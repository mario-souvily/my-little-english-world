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
// Écrit ICI (et pas importé de edition.ts) : le compilateur ne supprime une adresse ou un prénom de l'édition publique
// que si la condition est dans le MÊME fichier (ADR-028, vérifié par play.yml).
const EDITION_PUBLIQUE = process.env.NEXT_PUBLIC_EDITION === "play";

export const NUMERO_VERSION: string = process.env.NEXT_PUBLIC_BUILD ?? "";
export const PAGE_VERSIONS = EDITION_PUBLIQUE ? "" : "https://github.com/mario-souvily/my-little-english-world/releases"; // absent de l'édition publique (ADR-028)
export const libelleVersion = () => (NUMERO_VERSION ? `test-${NUMERO_VERSION}` : "développement");

/**
 * Détection automatique (ADR-023, mise à jour du 21/12/2026) : si la construction GitHub a reçu la clé de LECTURE
 * `MLEW_LECTURE_TOKEN` (secret du dépôt, jamais écrit dans le code), elle est glissée dans l'APK SEULEMENT (pas dans les versions PC/Clara).
 * L'appli interroge alors GitHub pour savoir si une version plus récente existe. Sans clé : on retombe sur le simple bouton.
 * La clé doit être « fine-grained », limitée à CE dépôt, droit « Contents : lecture seule » : elle ne peut rien modifier.
 */
export const JETON_LECTURE: string = EDITION_PUBLIQUE ? "" : (process.env.NEXT_PUBLIC_LECTURE_TOKEN ?? "");
const API_VERSIONS = EDITION_PUBLIQUE ? "" : "https://api.github.com/repos/mario-souvily/my-little-english-world/releases?per_page=10";

export type EtatVersion =
  | { etat: "inconnu" }
  | { etat: "a-jour" }
  | { etat: "disponible"; numero: number; page: string }
  | { etat: "erreur" };

/** Demande à GitHub la liste des versions et compare avec le numéro installé. Ne lance jamais d'exception. */
export async function chercherMiseAJour(): Promise<EtatVersion> {
  if (!JETON_LECTURE) return { etat: "inconnu" };
  try {
    const rep = await fetch(API_VERSIONS, {
      headers: { Authorization: `Bearer ${JETON_LECTURE}`, Accept: "application/vnd.github+json" },
    });
    if (!rep.ok) return { etat: "erreur" };
    const liste = (await rep.json()) as { tag_name: string; html_url: string }[];
    let meilleur: { numero: number; page: string } | null = null;
    for (const v of liste) {
      const n = Number(/^test-(\d+)$/.exec(v.tag_name)?.[1]);
      if (Number.isFinite(n) && (!meilleur || n > meilleur.numero)) meilleur = { numero: n, page: v.html_url };
    }
    if (!meilleur) return { etat: "erreur" };
    const installee = Number(NUMERO_VERSION);
    return installee && meilleur.numero > installee ? { etat: "disponible", ...meilleur } : { etat: "a-jour" };
  } catch {
    return { etat: "erreur" };
  }
}
