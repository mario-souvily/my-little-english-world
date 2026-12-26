/**
 * jeux.ts — Fabrique les parties des mini-jeux (ADR-027) : vrai ou faux, memory, glisser, intrus, jeu à deux.
 *
 * RÈGLES COMMUNES :
 * - on joue avec les mots DÉJÀ APPRIS (leçons qui ont une étoile) : on ne teste pas un mot jamais présenté.
 *   Il faut au moins MIN_MOTS mots appris pour ouvrir les jeux (comme la révision) ;
 * - deux mots de même image (`signature`) ou de même texte anglais ne sont jamais dans la même manche ;
 * - niveau « petit » : moins de cartes ; niveau « grand » : davantage.
 * EXCEPTION : l'intrus est un jeu de LOGIQUE (trois dessins vont ensemble, un non). Si l'enfant n'a pas encore
 * appris de catégorie « concrète » (animaux, fruits…), il utilise quand même les couleurs, chiffres et animaux :
 * chaque dessin dit son mot quand on le touche, donc l'enfant les découvre.
 * Fonctions pures (hasard injecté par `melanger`) : testées par tests/recompenses.test.ts.
 */
import { imageDe } from "@/contenus/images";
import { ILES, LECONS, MOTS_NIVEAU_1, TOUS_LES_MOTS, type Mot } from "@/contenus/vocabulaire";
import type { Niveau } from "@/donnees/enfants";
import type { Progres } from "@/donnees/stockage";
import { melanger, signature } from "@/metier/jeu";

export const MIN_MOTS = 4;
export const JEUX = ["memory", "glisser", "intrus", "vraifaux", "simon", "bingo", "puzzle", "coloriage"] as const;
/** Jeux qui se jouent sans avoir appris de mots (ils n'utilisent pas les mots de l'enfant). */
export const JEUX_LIBRES: readonly string[] = ["simon", "coloriage"];
export type CleJeu = (typeof JEUX)[number];
export const estJeu = (x: string): x is CleJeu => (JEUX as readonly string[]).includes(x);

/** Titre anglais, sous-titre français, emoji et couleurs de chaque jeu (menu et en-tête). */
export const FICHES: Record<CleJeu, { titre: string; fr: string; emoji: string; couleur: string; ombre: string }> = {
  memory: { titre: "Memory", fr: "Trouve les paires", emoji: "🃏", couleur: "#7E57C2", ombre: "#4E3496" },
  glisser: { titre: "Drag and drop", fr: "Glisse le mot sur le dessin", emoji: "👆", couleur: "#29B6F6", ombre: "#0B7FB8" },
  intrus: { titre: "Odd one out", fr: "Trouve l'intrus", emoji: "🕵️", couleur: "#EC407A", ombre: "#AD1457" },
  vraifaux: { titre: "Yes or no?", fr: "Vrai ou faux", emoji: "👍", couleur: "#26875C", ombre: "#1C6646" },
  // Jeux ajoutés le 26/12/2026 (ADR-034, JeuxPlus.tsx)
  simon: { titre: "Simon says", fr: "Jacques a dit", emoji: "🙌", couleur: "#F08A3C", ombre: "#B85F1C" },
  bingo: { titre: "Bingo", fr: "Le loto des mots", emoji: "🎱", couleur: "#E0A100", ombre: "#A87900" },
  puzzle: { titre: "Puzzle", fr: "Refais le dessin", emoji: "🧩", couleur: "#3B82F6", ombre: "#2563C7" },
  coloriage: { titre: "Colouring", fr: "Colorie en anglais", emoji: "🖍️", couleur: "#C2185B", ombre: "#880E4F" },
};

/** Les mots des leçons qui ont au moins une étoile. */
export function motsAppris(p: Progres): Mot[] {
  return LECONS.filter((l) => (p.lecons[l.id] ?? 0) > 0).flatMap((l) => l.mots);
}

/** Garde des mots tous différents à l'œil et à l'oreille, dans l'ordre donné. */
export function distincts(mots: Mot[], combien: number): Mot[] {
  const vus = new Set<string>();
  const dits = new Set<string>();
  const r: Mot[] = [];
  for (const m of mots) {
    if (r.length >= combien) break;
    const s = signature(m);
    if (vus.has(s) || dits.has(m.en.toLowerCase())) continue;
    vus.add(s);
    dits.add(m.en.toLowerCase());
    r.push(m);
  }
  return r;
}

/* ---------- Vrai ou faux ---------- */
export interface QuestionVraiFaux {
  /** le dessin montré */
  image: Mot;
  /** le mot dit par l'appli */
  dit: Mot;
  vrai: boolean;
}
export function partieVraiFaux(pool: Mot[], combien = 8): QuestionVraiFaux[] {
  const images = distincts(melanger(pool), combien);
  return images.map((image, i) => {
    const autre = melanger(pool).find((m) => signature(m) !== signature(image) && m.en.toLowerCase() !== image.en.toLowerCase());
    // Une question sur deux est vraie en moyenne ; la première est toujours vraie (l'enfant comprend la règle).
    const vrai = i === 0 || !autre || Math.random() < 0.5;
    return { image, dit: vrai ? image : autre!, vrai };
  });
}

/* ---------- Memory ---------- */
export const pairesMemory = (niveau: Niveau) => (niveau === "petit" ? 3 : 6);
/** Les mots des paires (une carte image + une carte image identique par mot). */
export const partieMemory = (pool: Mot[], niveau: Niveau): Mot[] => distincts(melanger(pool), pairesMemory(niveau));
/** Étoiles du memory : selon le nombre de retournements de paires ratés. */
export const etoilesMemory = (rates: number, paires: number) => (rates <= paires ? 3 : rates <= paires * 2 ? 2 : 1);

/* ---------- Glisser ---------- */
/** Plusieurs manches ; dans chacune, autant de mots que de dessins. */
export function partieGlisser(pool: Mot[], niveau: Niveau): Mot[][] {
  const taille = niveau === "petit" ? 2 : 3;
  const manches = niveau === "petit" ? 3 : 3;
  const r: Mot[][] = [];
  let reste = melanger(pool);
  for (let i = 0; i < manches; i++) {
    let lot = distincts(reste, taille);
    if (lot.length < taille) lot = distincts(melanger(pool), taille); // pas assez de mots neufs : on reprend dans tout
    if (lot.length < 2) break;
    r.push(lot);
    reste = reste.filter((m) => !lot.includes(m));
  }
  return r;
}

/* ---------- Intrus ---------- */
/** Familles de catégories : l'intrus vient TOUJOURS d'une autre famille (un chat parmi des fruits, pas parmi des vaches). */
const FAMILLES: Record<string, string> = {
  couleurs: "couleurs", chiffres: "chiffres",
  animaux: "animaux", ferme: "animaux", sauvages: "animaux", mer: "animaux", "petites-betes": "animaux",
  fruits: "manger", legumes: "manger", aliments: "manger", gouter: "manger",
  vetements: "vetements", transports: "transports", corps: "corps", maison: "maison",
};
export interface QuestionIntrus {
  choix: Mot[];
  intrus: Mot;
  /** nom anglais de l'île des trois autres (dit après la réponse) */
  groupe: string;
}
export function partieIntrus(pool: Mot[], combien = 6): QuestionIntrus[] {
  const concrets = (mots: Mot[]) => mots.filter((m) => m.cat in FAMILLES);
  const appris = concrets(pool);
  const catsApprises = [...new Set(appris.map((m) => m.cat))].filter((c) => distincts(appris.filter((m) => m.cat === c), 3).length >= 3);
  // Catégories jouables : celles apprises (3 mots au moins) ; s'il y en a moins de 2 familles, on ajoute les plus simples.
  const cats = [...catsApprises];
  for (const c of ["couleurs", "chiffres", "animaux", "fruits"]) if (new Set(cats.map((x) => FAMILLES[x])).size < 2 && !cats.includes(c)) cats.push(c);
  const motsDe = (cat: string) => {
    const connus = appris.filter((m) => m.cat === cat);
    const tous = TOUS_LES_MOTS.filter((m) => m.cat === cat);
    return [...melanger(connus), ...melanger(tous)]; // les mots appris d'abord
  };
  const r: QuestionIntrus[] = [];
  for (let i = 0; i < combien * 4 && r.length < combien; i++) {
    const cat = melanger(cats)[0];
    const trois = distincts(motsDe(cat), 3);
    const ailleurs = melanger(cats.filter((c) => FAMILLES[c] !== FAMILLES[cat]));
    const intrus = ailleurs.length ? distincts(motsDe(ailleurs[0]).filter((m) => !trois.some((t) => signature(t) === signature(m) || t.en === m.en)), 1)[0] : undefined;
    if (trois.length < 3 || !intrus) continue;
    r.push({ choix: melanger([...trois, intrus]), intrus, groupe: ILES.find((x) => x.cle === cat)?.titreEn ?? "" });
  }
  return r;
}

/* ---------- Jeu à deux ---------- */
/** Mots d'un joueur : ses mots appris ; s'il en a moins de MIN_MOTS, les mots des deux premières îles. */
export function motsPourDuo(p: Progres): Mot[] {
  const a = motsAppris(p);
  return a.length >= MIN_MOTS ? a : ILES.slice(0, 2).flatMap((i) => i.lecons.flatMap((l) => l.mots));
}

/* ---------- Jeux ajoutés le 26/12/2026 (JeuxPlus.tsx) ---------- */
/** Simon says : 8 ordres ; pour les grands, un ordre sur trois environ est dit sans « Simon says » (jamais le premier). */
export function partieSimon<T>(ordres: T[], niveau: Niveau, combien = 8): { ordre: T; simon: boolean }[] {
  return melanger(ordres).slice(0, combien).map((ordre, i) => ({ ordre, simon: niveau === "petit" || i === 0 || Math.random() > 0.34 }));
}
/** Bingo : 9 mots à images différentes ; les mots appris d'abord, complétés par les premiers mots du niveau 1. */
export function partieBingo(pool: Mot[]): Mot[] {
  return melanger(distincts([...melanger(pool), ...MOTS_NIVEAU_1], 9));
}
/** Puzzle : 3 mots appris dont l'image est un fichier (une photo de famille ou un dessin tracé ne se découpe pas). */
export function partiePuzzle(pool: Mot[], combien = 3): Mot[] {
  const decoupable = (m: Mot) => !m.photo && imageDe(m.en, m.cat).type === "fichier" && !("scene" in imageDe(m.en, m.cat) && (imageDe(m.en, m.cat) as { scene?: boolean }).scene);
  return distincts([...melanger(pool.filter(decoupable)), ...MOTS_NIVEAU_1.filter(decoupable)], combien);
}
