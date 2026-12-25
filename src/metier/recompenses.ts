/**
 * recompenses.ts — Le compagnon qui grandit, ses accessoires et sa maison (ADR-027, demande de Mario du 25/12/2026).
 *
 * PRINCIPE :
 * - l'enfant gagne des étoiles : celles des leçons (1 à 3 par leçon, meilleur score) + les étoiles « bonus » des
 *   mini-jeux et du jeu à deux ;
 * - le compagnon GRANDIT avec le TOTAL gagné (jamais avec ce qui reste) : dépenser ne le fait pas rapetisser ;
 * - les étoiles servent aussi de monnaie : accessoires à porter et meubles pour la maison. Ce qui reste à
 *   dépenser = total gagné − prix des cadeaux déjà pris (`solde`).
 * - chaque cadeau porte un mot anglais, dit quand on le touche : la boutique est aussi du vocabulaire.
 * Fonctions pures (sans stockage) sauf `acheterCadeau` et `basculerAccessoire`, qui enregistrent.
 * POUR AJOUTER UN CADEAU : ajoute une ligne à ACCESSOIRES ou MEUBLES. Ne change JAMAIS un `id` existant
 * (les achats enregistrés le référencent) et ne baisse pas un prix sous zéro.
 */
import { enregistrerAchat, ecrireTenue, lireProgres, type Progres } from "@/donnees/stockage";
import type { CleAnimal } from "@/metier/compagnons";

/** Où se pose l'accessoire : sur la tête, au cou, ou tenu à côté. Un seul accessoire porté par endroit. */
export type Endroit = "tete" | "cou" | "main";
export interface Accessoire {
  id: string;
  emoji: string;
  en: string;
  fr: string;
  prix: number;
  endroit: Endroit;
}
export const ACCESSOIRES: Accessoire[] = [
  { id: "a-bow", emoji: "🎀", en: "a bow", fr: "un nœud", prix: 4, endroit: "tete" },
  { id: "a-balloon", emoji: "🎈", en: "a balloon", fr: "un ballon", prix: 5, endroit: "main" },
  { id: "a-scarf", emoji: "🧣", en: "a scarf", fr: "une écharpe", prix: 6, endroit: "cou" },
  { id: "a-cap", emoji: "🧢", en: "a cap", fr: "une casquette", prix: 8, endroit: "tete" },
  { id: "a-flower", emoji: "🌸", en: "a flower", fr: "une fleur", prix: 8, endroit: "main" },
  { id: "a-hat", emoji: "🎩", en: "a hat", fr: "un chapeau", prix: 10, endroit: "tete" },
  { id: "a-wand", emoji: "🪄", en: "a magic wand", fr: "une baguette magique", prix: 14, endroit: "main" },
  { id: "a-crown", emoji: "👑", en: "a crown", fr: "une couronne", prix: 20, endroit: "tete" },
];

/** Meuble de la maison : `x`, `y` = centre en % de la pièce ; `taille` = hauteur en % de la largeur de la pièce. */
export interface Meuble {
  id: string;
  emoji: string;
  en: string;
  fr: string;
  prix: number;
  x: number;
  y: number;
  taille: number;
}
export const MEUBLES: Meuble[] = [
  { id: "m-ball", emoji: "⚽", en: "a ball", fr: "un ballon", prix: 3, x: 70, y: 90, taille: 9 },
  { id: "m-window", emoji: "🪟", en: "a window", fr: "une fenêtre", prix: 4, x: 22, y: 24, taille: 20 },
  { id: "m-book", emoji: "📚", en: "books", fr: "des livres", prix: 5, x: 88, y: 78, taille: 11 },
  { id: "m-lamp", emoji: "💡", en: "a lamp", fr: "une lampe", prix: 6, x: 50, y: 9, taille: 12 },
  { id: "m-plant", emoji: "🪴", en: "a plant", fr: "une plante", prix: 6, x: 9, y: 70, taille: 15 },
  { id: "m-teddy", emoji: "🧸", en: "a teddy bear", fr: "un nounours", prix: 8, x: 30, y: 88, taille: 13 },
  { id: "m-clock", emoji: "🕰️", en: "a clock", fr: "une horloge", prix: 8, x: 50, y: 30, taille: 12 },
  { id: "m-chair", emoji: "🪑", en: "a chair", fr: "une chaise", prix: 10, x: 12, y: 86, taille: 16 },
  { id: "m-picture", emoji: "🖼️", en: "a picture", fr: "un tableau", prix: 10, x: 78, y: 22, taille: 16 },
  { id: "m-tv", emoji: "📺", en: "a television", fr: "une télévision", prix: 12, x: 88, y: 60, taille: 15 },
  { id: "m-sofa", emoji: "🛋️", en: "a sofa", fr: "un canapé", prix: 15, x: 30, y: 66, taille: 24 },
  { id: "m-bed", emoji: "🛏️", en: "a bed", fr: "un lit", prix: 20, x: 68, y: 66, taille: 26 },
];

export type Cadeau = Accessoire | Meuble;
export const CADEAUX: Cadeau[] = [...ACCESSOIRES, ...MEUBLES];
const cadeau = (id: string) => CADEAUX.find((c) => c.id === id);

/** Total d'étoiles gagnées depuis le début (leçons + bonus). */
export function totalEtoiles(p: Progres): number {
  return Object.values(p.lecons ?? {}).reduce((n, e) => n + (e || 0), 0) + (p.bonus ?? 0);
}
/** Étoiles restant à dépenser (jamais négatif, même si un prix a changé depuis l'achat). */
export function solde(p: Progres): number {
  const depense = (p.achats ?? []).reduce((n, id) => n + (cadeau(id)?.prix ?? 0), 0);
  return Math.max(0, totalEtoiles(p) - depense);
}

/** Les âges du compagnon : seuil en étoiles gagnées, nom anglais (dit), nom français, taille relative. */
export const AGES = [
  { seuil: 0, en: "Baby", fr: "Bébé", echelle: 0.62 },
  { seuil: 6, en: "Little", fr: "Petit", echelle: 0.72 },
  { seuil: 15, en: "Big", fr: "Grand", echelle: 0.82 },
  { seuil: 30, en: "Strong", fr: "Costaud", echelle: 0.9 },
  { seuil: 55, en: "Super", fr: "Super", echelle: 0.96 },
  { seuil: 90, en: "Champion", fr: "Champion", echelle: 1 },
] as const;
/** Âge atteint, rang (0 = bébé), étoiles manquantes pour le suivant (null au dernier), avancement 0..1. */
export function ageDe(total: number) {
  let rang = 0;
  AGES.forEach((a, i) => {
    if (total >= a.seuil) rang = i;
  });
  const suivant = AGES[rang + 1];
  const depuis = AGES[rang].seuil;
  return {
    rang,
    age: AGES[rang],
    manque: suivant ? suivant.seuil - total : null,
    avancement: suivant ? Math.min(1, (total - depuis) / (suivant.seuil - depuis)) : 1,
  };
}

/** Accessoires réellement portés : achetés, connus, un seul par endroit (le dernier de la liste gagne). */
export function accessoiresPortes(p: Progres): Accessoire[] {
  const parEndroit = new Map<Endroit, Accessoire>();
  for (const id of p.tenue?.liste ?? []) {
    const a = ACCESSOIRES.find((x) => x.id === id);
    if (a && (p.achats ?? []).includes(id)) parEndroit.set(a.endroit, a);
  }
  return [...parEndroit.values()];
}

/** Achète un cadeau si l'enfant a assez d'étoiles. Un accessoire acheté est mis tout de suite. Renvoie true si acheté. */
export function acheterCadeau(enfant: string, id: string): boolean {
  const p = lireProgres(enfant);
  const c = cadeau(id);
  if (!c || (p.achats ?? []).includes(id) || solde(p) < c.prix) return false;
  if ("endroit" in c) {
    const autres = accessoiresPortes(p).filter((a) => a.endroit !== c.endroit).map((a) => a.id);
    enregistrerAchat(enfant, id, [...autres, id]);
  } else enregistrerAchat(enfant, id);
  return true;
}

/** Met ou enlève un accessoire déjà acheté (il remplace celui du même endroit). */
export function basculerAccessoire(enfant: string, id: string): void {
  const p = lireProgres(enfant);
  const a = ACCESSOIRES.find((x) => x.id === id);
  if (!a || !(p.achats ?? []).includes(id)) return;
  const portes = accessoiresPortes(p);
  const deja = portes.some((x) => x.id === id);
  ecrireTenue(enfant, deja ? portes.filter((x) => x.id !== id).map((x) => x.id) : [...portes.filter((x) => x.endroit !== a.endroit).map((x) => x.id), id]);
}

/**
 * Où poser l'accessoire sur chaque dessin (Compagnon.tsx, repère 0..100) : centre x, y, taille.
 * Relevés à l'œil sur une planche de contrôle (tous les animaux × tous les accessoires, page temporaire photographiée
 * puis supprimée, 25/12/2026). Si tu ajoutes un animal ou un accessoire, refais cette planche et regarde-la ENTIÈRE.
 */
export const REPERES: Record<CleAnimal, Record<Endroit, [number, number, number]>> = {
  cat: { tete: [50, 27, 30], cou: [50, 93, 22], main: [90, 40, 26] },
  dog: { tete: [50, 20, 30], cou: [50, 93, 22], main: [92, 30, 26] },
  rabbit: { tete: [50, 40, 24], cou: [50, 94, 20], main: [90, 46, 26] },
  unicorn: { tete: [68, 30, 24], cou: [56, 95, 20], main: [92, 46, 26] },
  wolf: { tete: [50, 28, 28], cou: [50, 95, 20], main: [92, 40, 26] },
  fish: { tete: [36, 24, 26], cou: [44, 78, 22], main: [60, 14, 24] },
  bee: { tete: [26, 42, 22], cou: [50, 90, 22], main: [90, 44, 26] },
  butterfly: { tete: [50, 16, 22], cou: [50, 88, 20], main: [92, 84, 24] },
  turtle: { tete: [86, 39, 16], cou: [76, 69, 16], main: [14, 22, 26] },
};
