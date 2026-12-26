/**
 * edition.ts — Les deux éditions de l'appli (ADR-028).
 *
 * - édition FAMILLE (par défaut) : l'APK de test de Mario, le PC et Clara. Elle garde le bouton de mise à jour
 *   depuis GitHub et, quand il sera rebranché, le partage entre appareils.
 * - édition PUBLIQUE (`NEXT_PUBLIC_EDITION=play`, posée par .github/workflows/play.yml) : celle de Google Play.
 *   Elle ne contacte AUCUN serveur : pas de partage, pas de mise à jour hors Play, aucune donnée ne sort du téléphone.
 *   C'est ce qui permet de déclarer « aucune donnée collectée » à Google et de rester simple côté RGPD.
 * NE RÉACTIVE RIEN de réseau dans l'édition publique sans revoir docs/GOOGLE-PLAY.md (déclarations Google,
 * politique de confidentialité, consentement des parents).
 */
export const EDITION_PUBLIQUE: boolean = process.env.NEXT_PUBLIC_EDITION === "play";

/** Nom affiché comme éditeur, et adresse de contact (variable du dépôt MLEW_CONTACT, posée à la construction). */
export const EDITEUR = "Mario Souvily";
export const CONTACT: string = process.env.NEXT_PUBLIC_CONTACT ?? "";
/** Date de la dernière modification de la politique de confidentialité (à changer à chaque modification du texte). */
export const DATE_POLITIQUE = "26 décembre 2026";
