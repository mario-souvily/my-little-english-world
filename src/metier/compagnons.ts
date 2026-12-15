/**
 * compagnons.ts — Les compagnons que chaque enfant choisit (écran « Choose your friend! »).
 *
 * RÔLE : liste des animaux et des couleurs proposés, avec leur nom anglais (dit et affiché) et français.
 * Les animaux et couleurs viennent de la demande de Mario (15/12/2026) ; les dessins sont dans
 * src/composants/Compagnon.tsx (dessins ORIGINAUX : aucun personnage de dessin animé, ADR-005).
 * Pour ajouter un animal : ajoute-le ici ET son dessin dans Compagnon.tsx (même clé).
 */
export const ANIMAUX = [
  { cle: "cat", en: "cat", fr: "chat" },
  { cle: "dog", en: "dog", fr: "chien" },
  { cle: "rabbit", en: "rabbit", fr: "lapin" },
  { cle: "unicorn", en: "unicorn", fr: "licorne" },
  { cle: "wolf", en: "wolf", fr: "loup" },
  { cle: "fish", en: "fish", fr: "poisson" },
  { cle: "bee", en: "bee", fr: "abeille" },
  { cle: "butterfly", en: "butterfly", fr: "papillon" },
  { cle: "turtle", en: "turtle", fr: "tortue" },
] as const;

export const COULEURS = [
  { cle: "pink", en: "pink", fr: "rose", hex: "#F58FB5" },
  { cle: "purple", en: "purple", fr: "violet", hex: "#A77BE0" },
  { cle: "green", en: "green", fr: "vert", hex: "#5CC08A" },
  { cle: "blue", en: "blue", fr: "bleu", hex: "#5BA8F0" },
  { cle: "yellow", en: "yellow", fr: "jaune", hex: "#F5C842" },
] as const;

export type CleAnimal = (typeof ANIMAUX)[number]["cle"];
export type CleCouleur = (typeof COULEURS)[number]["cle"];
export interface ChoixCompagnon {
  animal: CleAnimal;
  couleur: CleCouleur;
}

export const hexDe = (c: CleCouleur): string => COULEURS.find((x) => x.cle === c)?.hex ?? "#F58FB5";

/** Phrase anglaise simple, dite et affichée : « A pink unicorn! » (« An » devant une voyelle). */
export function phrase(choix: ChoixCompagnon): string {
  const article = /^[aeiou]/.test(choix.couleur) ? "An" : "A";
  return `${article} ${choix.couleur} ${choix.animal}!`;
}
