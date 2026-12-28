/**
 * appli.ts — Quelle appli est en train d'être construite ? (ADR-039)
 * Le dépôt fabrique DEUX applis avec le même moteur :
 *   - My Little English World (3-8 ans) : par défaut ;
 *   - My English World (9-15 ans) : quand la variable NEXT_PUBLIC_APPLI vaut « grands » au build
 *     (workflow .github/workflows/grands.yml). Son code est dans src/grands et src/app/g.
 * PIÈGE (comme pour edition.ts) : la comparaison avec process.env doit être écrite ICI, en toutes lettres, pour
 * que le build retire le code de l'autre appli.
 */
export const APPLI_GRANDS = process.env.NEXT_PUBLIC_APPLI === "grands";
export const NOM_APPLI = APPLI_GRANDS ? "My English World" : "My Little English World";
/** Écran des parents de l'appli en cours : c'est là que reviennent les pages légales (confidentialité, crédits). */
export const ECRAN_PARENTS = APPLI_GRANDS ? "/g/reglages/" : "/parents/";
