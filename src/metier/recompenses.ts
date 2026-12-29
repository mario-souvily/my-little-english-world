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
 * Fonctions pures (sans stockage) sauf `acheterCadeau`, `basculerAccessoire`, `basculerPelage`, `choisirAmi`,
 * `acheterOeuf` et `eclore`, qui enregistrent.
 * POUR AJOUTER UN CADEAU : ajoute une ligne à ACCESSOIRES ou MEUBLES. Ne change JAMAIS un `id` existant
 * (les achats enregistrés le référencent) et ne baisse pas un prix sous zéro.
 *
 * ÉVOLUTIONS DU 29/12/2026 (ADR-040, les cinq pistes M1 à M5 validées par Mario) — avant, 182 étoiles suffisaient
 * pour tout acheter et le compagnon ne grandissait plus après 90, alors que le parcours en donne 522 :
 * - M1 : quatre PIÈCES à ouvrir (jardin, chambre, cuisine, salle de bains), six objets chacune ;
 * - M2 : quatre ÂGES de plus (Hero, Star, Rainbow, Legend), chacun avec un signe dessiné (cape, étoiles, arc-en-ciel,
 *        couronne) : ils se GAGNENT, ils ne s'achètent pas ;
 * - M3 : quatre PELAGES (pois, rayures, arc-en-ciel, galaxie) et huit accessoires de plus ;
 * - M4 : un ŒUF à acheter, qui éclot après cinq leçons : un petit AMI en sort (huit amis, un œuf à la fois) ;
 * - M5 : la MAISON vue de dehors grandit avec le total d'étoiles (cabane, maison, maison avec jardin, château).
 * OÙ C'EST RANGÉ (stockage.ts, Progres) : tout ce qui s'achète est dans `achats` (pièces « p- », pelages « c- »,
 * œufs « o-1 »… « o-8 ») ; ce qui est PORTÉ ou CHOISI est dans `tenue.liste` (accessoires « a- », un pelage « c- »,
 * un ami « f- ») ; l'œuf en cours est dans `oeuf`. Aucun autre champ : la fusion entre appareils reste simple.
 * IMAGES : chaque objet a son dessin public/images/maison/<id>.webp (scripts/images/generer_maison.py) ; on
 * n'affiche plus l'emoji du système (il changeait d'un téléphone à l'autre et manquait sur les vieux Android).
 */
import { enregistrerAchat, ecrireOeuf, ecrireTenue, lireProgres, type Progres } from "@/donnees/stockage";
import type { CleAnimal } from "@/metier/compagnons";

/** Adresse du dessin d'un objet de la maison (accessoire, meuble, pièce, ami, maison). */
export const imageMaison = (id: string): string => `${process.env.NEXT_PUBLIC_BASE ?? ""}/images/maison/${id}.webp`;

/**
 * Où se pose l'accessoire : sur la tête, sur les oreilles (casque), sur les yeux, au cou, tenu à côté, aux pieds.
 * Un seul accessoire porté par endroit.
 */
export type Endroit = "tete" | "oreilles" | "yeux" | "cou" | "main" | "pieds";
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
  { id: "a-balloon", emoji: "🎈", en: "a balloon", fr: "un ballon de baudruche", prix: 5, endroit: "main" },
  { id: "a-scarf", emoji: "🧣", en: "a scarf", fr: "une écharpe", prix: 6, endroit: "cou" },
  { id: "a-cap", emoji: "🧢", en: "a cap", fr: "une casquette", prix: 8, endroit: "tete" },
  { id: "a-flower", emoji: "🌸", en: "a flower", fr: "une fleur", prix: 8, endroit: "main" },
  { id: "a-hat", emoji: "🎩", en: "a hat", fr: "un chapeau", prix: 10, endroit: "tete" },
  { id: "a-wand", emoji: "🪄", en: "a magic wand", fr: "une baguette magique", prix: 14, endroit: "main" },
  { id: "a-crown", emoji: "👑", en: "a crown", fr: "une couronne", prix: 20, endroit: "tete" },
  // Ajouts du 29/12/2026 (M3)
  { id: "a-tie", emoji: "👔", en: "a tie", fr: "une cravate", prix: 5, endroit: "cou" },
  { id: "a-glasses", emoji: "👓", en: "glasses", fr: "des lunettes", prix: 5, endroit: "yeux" },
  { id: "a-sunglasses", emoji: "🕶️", en: "sunglasses", fr: "des lunettes de soleil", prix: 6, endroit: "yeux" },
  { id: "a-confetti", emoji: "🎉", en: "confetti", fr: "des confettis", prix: 6, endroit: "main" },
  { id: "a-headphones", emoji: "🎧", en: "headphones", fr: "un casque", prix: 8, endroit: "oreilles" },
  { id: "a-backpack", emoji: "🎒", en: "a backpack", fr: "un sac à dos", prix: 8, endroit: "main" },
  { id: "a-skates", emoji: "🛼", en: "roller skates", fr: "des patins à roulettes", prix: 10, endroit: "pieds" },
  { id: "a-gem", emoji: "💎", en: "a gem", fr: "un diamant", prix: 12, endroit: "main" },
];

/**
 * Les pièces de la maison (M1). Le salon est ouvert dès le début ; les autres s'ouvrent avec des étoiles, puis se
 * meublent. `id` = identifiant de l'achat (sauf le salon, jamais acheté).
 */
export const PIECES = [
  { id: "salon", emoji: "🛋️", en: "the living room", fr: "le salon", prix: 0 },
  { id: "p-garden", emoji: "🌳", en: "the garden", fr: "le jardin", prix: 15 },
  { id: "p-bedroom", emoji: "🛏️", en: "the bedroom", fr: "la chambre", prix: 20 },
  { id: "p-kitchen", emoji: "🍳", en: "the kitchen", fr: "la cuisine", prix: 20 },
  { id: "p-bathroom", emoji: "🛁", en: "the bathroom", fr: "la salle de bains", prix: 15 },
] as const;
export type Piece = (typeof PIECES)[number];
export type ClePiece = Piece["id"];
/** Vrai si la pièce est ouverte (le salon l'est toujours). */
export const pieceOuverte = (p: Progres, piece: ClePiece): boolean => piece === "salon" || (p.achats ?? []).includes(piece);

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
  /** pièce où il se pose ; absent = le salon (les meubles d'avant le 29/12/2026) */
  piece?: Exclude<ClePiece, "salon">;
  /** cadeau RARE (ADR-030) : ne s'achète pas ; se débloque avec ce nombre de médailles des défis de la semaine */
  medailles?: number;
}
export const MEUBLES: Meuble[] = [
  { id: "m-ball", emoji: "⚽", en: "a ball", fr: "un ballon", prix: 3, x: 79, y: 92, taille: 9 },
  { id: "m-window", emoji: "🪟", en: "a window", fr: "une fenêtre", prix: 4, x: 22, y: 24, taille: 20 },
  { id: "m-book", emoji: "📚", en: "books", fr: "des livres", prix: 5, x: 88, y: 78, taille: 11 },
  { id: "m-lamp", emoji: "💡", en: "a lamp", fr: "une lampe", prix: 6, x: 50, y: 9, taille: 12 },
  { id: "m-plant", emoji: "🪴", en: "a plant", fr: "une plante", prix: 6, x: 9, y: 70, taille: 15 },
  { id: "m-teddy", emoji: "🧸", en: "a teddy bear", fr: "un nounours", prix: 8, x: 25, y: 88, taille: 13 },
  { id: "m-clock", emoji: "🕰️", en: "a clock", fr: "une horloge", prix: 8, x: 50, y: 30, taille: 12 },
  { id: "m-chair", emoji: "🪑", en: "a chair", fr: "une chaise", prix: 10, x: 12, y: 86, taille: 16 },
  { id: "m-picture", emoji: "🖼️", en: "a picture", fr: "un tableau", prix: 10, x: 78, y: 22, taille: 16 },
  { id: "m-tv", emoji: "📺", en: "a television", fr: "une télévision", prix: 12, x: 88, y: 60, taille: 15 },
  { id: "m-sofa", emoji: "🛋️", en: "a sofa", fr: "un canapé", prix: 15, x: 30, y: 66, taille: 24 },
  { id: "m-bed", emoji: "🛏️", en: "a bed", fr: "un lit", prix: 20, x: 68, y: 66, taille: 26 },
];

/**
 * Objets des quatre nouvelles pièces (M1). Les repères vont avec le décor dessiné dans Piece.tsx (étagère, plan de
 * travail, petite table) : si tu déplaces un objet, regarde la pièce ENTIÈRE, tous objets achetés.
 * Le MILIEU (x 31 à 76, y > 35) reste LIBRE : le compagnon s'y tient avec son ami et l'œuf, et l'arc-en-ciel d'une
 * légende monte haut derrière lui ; un objet posé là serait caché (la fontaine l'était, au premier essai).
 */
export const MEUBLES_PIECES: Meuble[] = [
  { id: "m-tulip", emoji: "🌷", en: "a tulip", fr: "une tulipe", prix: 4, x: 28, y: 92, taille: 9, piece: "p-garden" },
  { id: "m-sunflower", emoji: "🌻", en: "a sunflower", fr: "un tournesol", prix: 4, x: 91, y: 84, taille: 15, piece: "p-garden" },
  { id: "m-bird", emoji: "🐦", en: "a bird", fr: "un oiseau", prix: 6, x: 60, y: 17, taille: 9, piece: "p-garden" },
  { id: "m-tree", emoji: "🌳", en: "a tree", fr: "un arbre", prix: 8, x: 13, y: 36, taille: 30, piece: "p-garden" },
  { id: "m-slide", emoji: "🛝", en: "a slide", fr: "un toboggan", prix: 10, x: 83, y: 50, taille: 26, piece: "p-garden" },
  { id: "m-fountain", emoji: "⛲", en: "a fountain", fr: "une fontaine", prix: 12, x: 14, y: 79, taille: 21, piece: "p-garden" },

  { id: "m-crayon", emoji: "🖍️", en: "a crayon", fr: "un crayon de couleur", prix: 4, x: 77, y: 93, taille: 8, piece: "p-bedroom" },
  { id: "m-alarm", emoji: "⏰", en: "an alarm clock", fr: "un réveil", prix: 6, x: 86, y: 59, taille: 11, piece: "p-bedroom" },
  { id: "m-paints", emoji: "🎨", en: "paints", fr: "de la peinture", prix: 6, x: 25, y: 91, taille: 11, piece: "p-bedroom" },
  { id: "m-butterfly", emoji: "🦋", en: "a butterfly", fr: "un papillon", prix: 6, x: 73, y: 21, taille: 10, piece: "p-bedroom" },
  { id: "m-mirror", emoji: "🪞", en: "a mirror", fr: "un miroir", prix: 8, x: 19, y: 30, taille: 20, piece: "p-bedroom" },
  { id: "m-guitar", emoji: "🎸", en: "a guitar", fr: "une guitare", prix: 10, x: 9, y: 72, taille: 21, piece: "p-bedroom" },

  { id: "m-cookie", emoji: "🍪", en: "a cookie", fr: "un biscuit", prix: 3, x: 36, y: 19, taille: 8, piece: "p-kitchen" },
  { id: "m-apple", emoji: "🍎", en: "an apple", fr: "une pomme", prix: 3, x: 80, y: 18.5, taille: 9, piece: "p-kitchen" },
  { id: "m-cupcake", emoji: "🧁", en: "a cupcake", fr: "un petit gâteau", prix: 4, x: 20, y: 18, taille: 10, piece: "p-kitchen" },
  { id: "m-teapot", emoji: "🫖", en: "a teapot", fr: "une théière", prix: 6, x: 9, y: 46, taille: 14, piece: "p-kitchen" },
  { id: "m-pizza", emoji: "🍕", en: "a pizza", fr: "une pizza", prix: 6, x: 24, y: 48, taille: 12, piece: "p-kitchen" },
  { id: "m-cake", emoji: "🍰", en: "a cake", fr: "un gâteau", prix: 10, x: 84, y: 45, taille: 16, piece: "p-kitchen" },

  { id: "m-soap", emoji: "🧼", en: "soap", fr: "du savon", prix: 3, x: 78, y: 61, taille: 9, piece: "p-bathroom" },
  { id: "m-toothbrush", emoji: "🪥", en: "a toothbrush", fr: "une brosse à dents", prix: 4, x: 90, y: 58, taille: 10, piece: "p-bathroom" },
  { id: "m-bubbles", emoji: "🫧", en: "bubbles", fr: "des bulles", prix: 4, x: 12, y: 24, taille: 13, piece: "p-bathroom" },
  { id: "m-duck", emoji: "🦆", en: "a duck", fr: "un canard", prix: 5, x: 11, y: 55, taille: 10, piece: "p-bathroom" },
  { id: "m-shower", emoji: "🚿", en: "a shower", fr: "une douche", prix: 8, x: 85, y: 24, taille: 20, piece: "p-bathroom" },
  { id: "m-bath", emoji: "🛁", en: "a bath", fr: "une baignoire", prix: 12, x: 21, y: 68, taille: 34, piece: "p-bathroom" },
];

/** Cadeaux rares : gratuits, débloqués par les médailles des défis de la semaine (defis.ts). */
export const RARES: Meuble[] = [
  { id: "r-rainbow", emoji: "🌈", en: "a rainbow", fr: "un arc-en-ciel", prix: 0, x: 34, y: 11, taille: 15, medailles: 1 },
  { id: "r-kite", emoji: "🪁", en: "a kite", fr: "un cerf-volant", prix: 0, x: 91, y: 40, taille: 12, medailles: 2 },
  { id: "r-rocket", emoji: "🚀", en: "a rocket", fr: "une fusée", prix: 0, x: 93, y: 93, taille: 11, medailles: 3 },
];
/** Les meubles du SALON (achetables puis rares) : nom gardé d'avant le 29/12/2026. */
export const TOUS_LES_MEUBLES: Meuble[] = [...MEUBLES, ...RARES];
/** Les meubles d'une pièce, dans l'ordre de la boutique. */
export const meublesDe = (piece: ClePiece): Meuble[] => (piece === "salon" ? TOUS_LES_MEUBLES : MEUBLES_PIECES.filter((m) => m.piece === piece));

/** Les pelages (M3) : un motif posé sur la couleur du compagnon. Un seul porté à la fois ; aucun = couleur unie. */
export const PELAGES = [
  { id: "c-spots", cle: "spots", en: "spots", fr: "à pois", prix: 20 },
  { id: "c-stripes", cle: "stripes", en: "stripes", fr: "à rayures", prix: 20 },
  { id: "c-rainbow", cle: "rainbow", en: "rainbow", fr: "arc-en-ciel", prix: 30 },
  { id: "c-galaxy", cle: "galaxy", en: "galaxy", fr: "galaxie", prix: 30 },
] as const;
export type Pelage = (typeof PELAGES)[number];
export type ClePelage = Pelage["cle"];

/** Les petits amis qui naissent des œufs (M4). */
export const AMIS = [
  { id: "f-chick", emoji: "🐥", en: "a chick", fr: "un poussin" },
  { id: "f-ladybird", emoji: "🐞", en: "a ladybird", fr: "une coccinelle" },
  { id: "f-snail", emoji: "🐌", en: "a snail", fr: "un escargot" },
  { id: "f-mouse", emoji: "🐭", en: "a mouse", fr: "une souris" },
  { id: "f-hamster", emoji: "🐹", en: "a hamster", fr: "un hamster" },
  { id: "f-hedgehog", emoji: "🦔", en: "a hedgehog", fr: "un hérisson" },
  { id: "f-frog", emoji: "🐸", en: "a frog", fr: "une grenouille" },
  { id: "f-bird", emoji: "🐦", en: "a bird", fr: "un oiseau" },
] as const;
export type Ami = (typeof AMIS)[number];
/** Prix d'un œuf, et nombre de leçons à finir pour qu'il soit prêt à éclore. */
export const PRIX_OEUF = 25;
export const LECONS_POUR_ECLORE = 5;
const idOeuf = (n: number) => `o-${n}`;
const estOeuf = (id: string) => /^o-[1-8]$/.test(id);

export type Cadeau = Accessoire | Meuble;
export const CADEAUX: Cadeau[] = [...ACCESSOIRES, ...TOUS_LES_MEUBLES, ...MEUBLES_PIECES];
/** Vrai si le cadeau peut être pris : assez d'étoiles, pièce ouverte, et assez de médailles pour un cadeau rare. */
export function accessible(p: Progres, c: Cadeau): boolean {
  const medailles = "medailles" in c ? (c.medailles ?? 0) : 0;
  const piece = "piece" in c && c.piece ? c.piece : "salon";
  return solde(p) >= c.prix && (p.trophees ?? []).length >= medailles && pieceOuverte(p, piece);
}
const cadeau = (id: string) => CADEAUX.find((c) => c.id === id);
/** Prix de tout ce qui s'achète, par identifiant : cadeaux, pièces, pelages, œufs. Inconnu = 0. */
export function prixDe(id: string): number {
  if (estOeuf(id)) return PRIX_OEUF;
  return (cadeau(id) ?? PIECES.find((x) => x.id === id) ?? PELAGES.find((x) => x.id === id))?.prix ?? 0;
}

/** Total d'étoiles gagnées depuis le début (leçons + bonus). */
export function totalEtoiles(p: Progres): number {
  return Object.values(p.lecons ?? {}).reduce((n, e) => n + (e || 0), 0) + (p.bonus ?? 0);
}
/** Étoiles restant à dépenser (jamais négatif, même si un prix a changé depuis l'achat). */
export function solde(p: Progres): number {
  const depense = (p.achats ?? []).reduce((n, id) => n + prixDe(id), 0);
  return Math.max(0, totalEtoiles(p) - depense);
}

/**
 * Les âges du compagnon : seuil en étoiles gagnées, nom anglais (dit), nom français, taille relative.
 * À partir de « Hero » (M2, 29/12/2026) la taille ne change plus : chaque âge ajoute un SIGNE dessiné autour du
 * compagnon (CompagnonHabille.tsx), et les signes s'additionnent : cape, puis étoiles, puis arc-en-ciel, puis couronne.
 * Le dernier seuil (450) reste sous les 522 étoiles du parcours : on l'atteint vers la fin, sans tout réussir à 3 étoiles.
 */
export const AGES = [
  { seuil: 0, en: "Baby", fr: "Bébé", echelle: 0.62 },
  { seuil: 6, en: "Little", fr: "Petit", echelle: 0.72 },
  { seuil: 15, en: "Big", fr: "Grand", echelle: 0.82 },
  { seuil: 30, en: "Strong", fr: "Costaud", echelle: 0.9 },
  { seuil: 55, en: "Super", fr: "Super", echelle: 0.96 },
  { seuil: 90, en: "Champion", fr: "Champion", echelle: 1 },
  { seuil: 150, en: "Hero", fr: "Héros", echelle: 1 },
  { seuil: 250, en: "Star", fr: "Star", echelle: 1 },
  { seuil: 350, en: "Rainbow", fr: "Arc-en-ciel", echelle: 1 },
  { seuil: 450, en: "Legend", fr: "Légende", echelle: 1 },
] as const;
/** Rang du premier âge qui porte un signe (Hero) : rang ≥ 6 cape, ≥ 7 étoiles, ≥ 8 arc-en-ciel, ≥ 9 couronne. */
export const RANG_HERO = 6;

/** Palier atteint dans une liste triée par seuil : rang, étoiles manquantes pour le suivant (null au dernier), avancement 0..1. */
function palier<T extends { seuil: number }>(liste: readonly T[], total: number) {
  let rang = 0;
  liste.forEach((a, i) => {
    if (total >= a.seuil) rang = i;
  });
  const suivant = liste[rang + 1];
  const depuis = liste[rang].seuil;
  return { rang, manque: suivant ? suivant.seuil - total : null, avancement: suivant ? Math.min(1, (total - depuis) / (suivant.seuil - depuis)) : 1 };
}
/** Âge atteint, rang (0 = bébé), étoiles manquantes pour le suivant (null au dernier), avancement 0..1. */
export function ageDe(total: number) {
  const x = palier(AGES, total);
  return { ...x, age: AGES[x.rang] };
}

/**
 * La maison vue de dehors (M5) : elle grandit avec le TOTAL d'étoiles gagnées, comme le compagnon. Elle se gagne,
 * elle ne s'achète pas. Montrée sur la carte (tuile « My house ») et en haut de l'écran de la maison.
 */
export const MAISONS = [
  { id: "h-hut", seuil: 0, emoji: "🛖", en: "a hut", fr: "une cabane" },
  { id: "h-house", seuil: 60, emoji: "🏠", en: "a house", fr: "une maison" },
  { id: "h-garden", seuil: 150, emoji: "🏡", en: "a house with a garden", fr: "une maison avec jardin" },
  { id: "h-castle", seuil: 350, emoji: "🏰", en: "a castle", fr: "un château" },
] as const;
export function maisonDe(total: number) {
  const x = palier(MAISONS, total);
  return { ...x, maison: MAISONS[x.rang] };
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

/** Pelage porté : le dernier pelage ACHETÉ de la tenue ; aucun = couleur unie. */
export function pelagePorte(p: Progres): ClePelage | undefined {
  let porte: ClePelage | undefined;
  for (const id of p.tenue?.liste ?? []) {
    const x = PELAGES.find((y) => y.id === id);
    if (x && (p.achats ?? []).includes(id)) porte = x.cle;
  }
  return porte;
}

/**
 * Ordre dans lequel les amis sortent des œufs pour CET enfant : toujours le même pour une même place (alessia,
 * enfant1…), différent d'un enfant à l'autre. C'est la « surprise » : l'enfant ne sait pas qui va naître.
 * POURQUOI pas un tirage au hasard enregistré : deux appareils de la même famille tireraient deux amis différents
 * pour le même œuf, et la fusion (fusion.ts) devrait en retirer un à l'enfant. Ici, rien à fusionner.
 */
export function ordreAmis(enfant: string): Ami[] {
  let graine = 7;
  for (const c of enfant) graine = (graine * 31 + c.charCodeAt(0)) >>> 0;
  const liste = [...AMIS];
  for (let i = liste.length - 1; i > 0; i--) {
    graine = (graine * 1103515245 + 12345) >>> 0;
    const j = (graine >>> 8) % (i + 1);
    [liste[i], liste[j]] = [liste[j], liste[i]];
  }
  return liste;
}
/** L'œuf acheté qui n'a pas encore éclos (null s'il n'y en a pas) : `fait` leçons finies, `pret` = il peut éclore. */
export function oeufEnCours(p: Progres): { id: string; fait: number; pret: boolean } | null {
  const o = p.oeuf;
  if (!o || o.eclos || !(p.achats ?? []).includes(o.id)) return null;
  const fait = Math.max(0, Math.min(LECONS_POUR_ECLORE, o.fait || 0));
  return { id: o.id, fait, pret: fait >= LECONS_POUR_ECLORE };
}
/** Les amis déjà nés, dans l'ordre de naissance : un par œuf acheté, sauf l'œuf en cours. */
export function amisNes(p: Progres, enfant: string): Ami[] {
  const enCours = oeufEnCours(p)?.id;
  const ordre = ordreAmis(enfant);
  return [1, 2, 3, 4, 5, 6, 7, 8].filter((n) => (p.achats ?? []).includes(idOeuf(n)) && idOeuf(n) !== enCours).map((n) => ordre[n - 1]);
}
/** L'ami qui suit le compagnon : celui choisi dans la tenue s'il est né, sinon le dernier né ; aucun avant le premier œuf. */
export function amiActif(p: Progres, enfant: string): Ami | undefined {
  const nes = amisNes(p, enfant);
  const choisi = [...(p.tenue?.liste ?? [])].reverse().find((id) => nes.some((a) => a.id === id));
  return nes.find((a) => a.id === choisi) ?? nes[nes.length - 1];
}
/** Identifiant du prochain œuf à acheter ; null s'il y en a déjà un en cours ou si les huit amis sont nés. */
export function prochainOeuf(p: Progres): string | null {
  if (oeufEnCours(p)) return null;
  const n = [1, 2, 3, 4, 5, 6, 7, 8].find((i) => !(p.achats ?? []).includes(idOeuf(i)));
  return n ? idOeuf(n) : null;
}

/** Tout ce qui se voit sur le compagnon et à côté de lui : à passer tel quel à CompagnonHabille (`{...allureDe(p)}`). */
export interface Allure {
  accessoires: Accessoire[];
  pelage?: ClePelage;
  /** rang de l'âge (AGES) : décide des signes (cape, étoiles, arc-en-ciel, couronne) */
  rang: number;
}
export const allureDe = (p: Progres): Allure => ({ accessoires: accessoiresPortes(p), pelage: pelagePorte(p), rang: ageDe(totalEtoiles(p)).rang });

/** Les identifiants de la tenue qui ne sont pas des accessoires (pelage, ami) : à garder quand on change d'accessoire. */
const horsAccessoires = (p: Progres) => (p.tenue?.liste ?? []).filter((id) => !ACCESSOIRES.some((a) => a.id === id));

/** Achète un cadeau si l'enfant a assez d'étoiles. Un accessoire acheté est mis tout de suite. Renvoie true si acheté. */
export function acheterCadeau(enfant: string, id: string): boolean {
  const p = lireProgres(enfant);
  const c = cadeau(id);
  if (!c || (p.achats ?? []).includes(id) || !accessible(p, c)) return false;
  if ("endroit" in c) {
    const autres = accessoiresPortes(p).filter((a) => a.endroit !== c.endroit).map((a) => a.id);
    enregistrerAchat(enfant, id, [...horsAccessoires(p), ...autres, id]);
  } else enregistrerAchat(enfant, id);
  return true;
}

/** Ouvre une pièce (M1) si l'enfant a assez d'étoiles. Renvoie true si elle vient d'être ouverte. */
export function ouvrirPiece(enfant: string, piece: ClePiece): boolean {
  const p = lireProgres(enfant);
  const x = PIECES.find((y) => y.id === piece);
  if (!x || pieceOuverte(p, piece) || solde(p) < x.prix) return false;
  enregistrerAchat(enfant, piece);
  return true;
}

/**
 * Pelage (M3) : achète le pelage s'il ne l'est pas (et le met), sinon le met ou l'enlève.
 * Renvoie "achete", "mis", "enleve", ou "cher" s'il manque des étoiles.
 */
export function basculerPelage(enfant: string, id: string): "achete" | "mis" | "enleve" | "cher" {
  const p = lireProgres(enfant);
  const x = PELAGES.find((y) => y.id === id);
  if (!x) return "cher";
  const sansPelage = (p.tenue?.liste ?? []).filter((i) => !PELAGES.some((y) => y.id === i));
  if (!(p.achats ?? []).includes(id)) {
    if (solde(p) < x.prix) return "cher";
    enregistrerAchat(enfant, id, [...sansPelage, id]);
    return "achete";
  }
  const porte = pelagePorte(p) === x.cle;
  ecrireTenue(enfant, porte ? sansPelage : [...sansPelage, id]);
  return porte ? "enleve" : "mis";
}

/** Choisit l'ami qui suit le compagnon (M4), parmi les amis nés. */
export function choisirAmi(enfant: string, id: string): void {
  const p = lireProgres(enfant);
  if (!amisNes(p, enfant).some((a) => a.id === id)) return;
  ecrireTenue(enfant, [...(p.tenue?.liste ?? []).filter((i) => !AMIS.some((a) => a.id === i)), id]);
}

/** Achète un œuf (M4) : un seul à la fois, huit en tout. Renvoie true si acheté. */
export function acheterOeuf(enfant: string): boolean {
  const p = lireProgres(enfant);
  const id = prochainOeuf(p);
  if (!id || solde(p) < PRIX_OEUF) return false;
  enregistrerAchat(enfant, id);
  ecrireOeuf(enfant, { id, fait: 0 });
  return true;
}

/** Fait éclore l'œuf s'il est prêt : l'ami né suit aussitôt le compagnon. Renvoie l'ami, ou null si rien n'a éclos. */
export function eclore(enfant: string): Ami | null {
  const p = lireProgres(enfant);
  const o = oeufEnCours(p);
  if (!o || !o.pret) return null;
  ecrireOeuf(enfant, { id: o.id, fait: o.fait, eclos: true });
  const ami = ordreAmis(enfant)[Number(o.id.slice(2)) - 1];
  choisirAmi(enfant, ami.id);
  return ami;
}

/** Met ou enlève un accessoire déjà acheté (il remplace celui du même endroit). */
export function basculerAccessoire(enfant: string, id: string): void {
  const p = lireProgres(enfant);
  const a = ACCESSOIRES.find((x) => x.id === id);
  if (!a || !(p.achats ?? []).includes(id)) return;
  const portes = accessoiresPortes(p);
  const deja = portes.some((x) => x.id === id);
  ecrireTenue(enfant, [...horsAccessoires(p), ...(deja ? portes.filter((x) => x.id !== id).map((x) => x.id) : [...portes.filter((x) => x.endroit !== a.endroit).map((x) => x.id), id])]);
}

/**
 * Où poser l'accessoire sur chaque dessin (Compagnon.tsx, repère 0..100) : centre x, y, taille.
 * `pieds` a une quatrième valeur quand l'animal a deux pieds : le x du second patin (dessiné en miroir).
 * `oreilles` est à part : centre de la tête x, y, demi-largeur, demi-hauteur. Le casque est DESSINÉ à ces mesures
 * (CompagnonHabille.tsx) : une image carrée posée sur la tête cachait les yeux.
 * Relevés à l'œil sur une planche de contrôle (tous les animaux × tous les accessoires, page temporaire photographiée
 * puis supprimée ; refaite le 29/12/2026 avec les dessins public/images/maison et les endroits « oreilles », « yeux »,
 * « pieds »). Si tu ajoutes un animal ou un accessoire, refais cette planche et regarde-la ENTIÈRE.
 */
export const REPERES: Record<CleAnimal, Record<Endroit, number[]>> = {
  cat: { tete: [50, 17, 26], oreilles: [50, 42, 29, 24], yeux: [50, 40, 46], cou: [50, 68, 20], main: [90, 44, 24], pieds: [61, 93, 18, 39] },
  dog: { tete: [50, 13, 26], oreilles: [50, 40, 30, 25], yeux: [50, 37, 44], cou: [50, 68, 20], main: [92, 34, 24], pieds: [61, 93, 18, 39] },
  rabbit: { tete: [50, 29, 20], oreilles: [50, 50, 25, 22], yeux: [50, 47, 42], cou: [50, 72, 18], main: [90, 50, 24], pieds: [61, 94, 18, 39] },
  unicorn: { tete: [64, 23, 20], oreilles: [50, 45, 22.5, 21], yeux: [50, 44, 46], cou: [50, 70, 18], main: [93, 46, 24], pieds: [65, 92, 16, 38] },
  wolf: { tete: [50, 19, 24], oreilles: [50, 42, 32, 25], yeux: [50, 39, 48], cou: [50, 71, 20], main: [92, 42, 24], pieds: [61, 93, 18, 39] },
  fish: { tete: [42, 25, 24], oreilles: [44, 52, 33, 25], yeux: [33, 46, 30], cou: [44, 80, 18], main: [66, 10, 22], pieds: [44, 82, 20] },
  bee: { tete: [50, 12, 22], oreilles: [50, 34, 22, 22], yeux: [50, 32, 40], cou: [50, 55, 18], main: [90, 54, 24], pieds: [50, 94, 18] },
  butterfly: { tete: [50, 15, 18], oreilles: [50, 30, 15, 15], yeux: [50, 28, 25], cou: [50, 47, 14], main: [90, 86, 18], pieds: [50, 92, 16] },
  turtle: { tete: [82, 30, 18], oreilles: [82, 46, 15, 15], yeux: [83.5, 44, 27], cou: [74, 64, 14], main: [12, 26, 24], pieds: [60, 90, 16, 26] },
};

/**
 * La cape du héros (M2) pour chaque dessin : x, y du col, demi-largeur en bas, hauteur, rotation en degrés.
 * Elle est dessinée DERRIÈRE le compagnon et dépasse des deux côtés du corps. Relevée sur la même planche de contrôle.
 */
export const CAPES: Record<CleAnimal, [number, number, number, number, number]> = {
  cat: [50, 62, 34, 32, 0],
  dog: [50, 60, 34, 34, 0],
  rabbit: [50, 66, 33, 28, 0],
  unicorn: [52, 62, 36, 30, 0],
  wolf: [50, 62, 34, 32, 0],
  fish: [62, 40, 26, 44, -70],
  bee: [50, 52, 36, 42, 0],
  butterfly: [50, 56, 22, 44, 0],
  turtle: [44, 44, 30, 40, 62],
};
