/**
 * memo.ts — Ce que contient le MÉMO de l'appli des petits (ADR-041) et la recherche d'un mot. Fonctions pures.
 * Le mémo ne montre QUE ce que l'enfant a déjà vu : les mots des leçons faites (niveaux 1 et 2, îles de saison), et
 * pour chaque île de grammaire commencée (niveau 5) sa règle, des exemples et ses tableaux de conjugaison.
 * `normaliser` sert aussi au mémo de My English World (src/grands/Memo.tsx).
 */
import { tableauxPetits, type Tableau } from "@/contenus/conjugaisons";
import { ILES_GRAMMAIRE, REGLES_GRAMMAIRE, type ExerciceGrammaire, type IleGrammaire } from "@/contenus/grammaire";
import { GROUPES } from "@/contenus/parcours";
import { LECONS, type Mot } from "@/contenus/vocabulaire";

type Etoiles = Record<string, number>;
/** Minuscules, sans accent ni ponctuation : « Écoute ! » et « ecoute » se trouvent l'un l'autre. */
export const normaliser = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9ñ' ]+/g, " ").replace(/\s+/g, " ").trim();
/** Vrai si l'un des textes contient ce qui est cherché (recherche vide : tout correspond). */
export const correspond = (cherche: string, ...textes: (string | undefined)[]) => { const c = normaliser(cherche); return c === "" || textes.some((x) => x && normaliser(x).includes(c)); };

export interface GroupeDeMots { cle: string; titreEn: string; titreFr: string; titreEs: string; emoji: string; mots: Mot[] }
/** Les mots des leçons faites, île par île, dans l'ordre du parcours. */
export function motsVus(lecons: Etoiles): GroupeDeMots[] {
  return GROUPES.map((g) => {
    const tous = LECONS.filter((l) => l.ile === g.cle && (lecons[l.id] ?? 0) > 0).flatMap((l) => l.mots);
    return { cle: g.cle, titreEn: g.titreEn, titreFr: g.titreFr, titreEs: g.titreEs, emoji: g.emoji, mots: tous.filter((m, i) => tous.findIndex((x) => x.en === m.en) === i) };
  }).filter((g) => g.mots.length > 0);
}

export interface FicheGrammaire { ile: IleGrammaire; regle: { fr: string; es: string }; exemples: ExerciceGrammaire[]; tableaux: Tableau[] }
/** Les fiches de grammaire des îles commencées : la règle, deux exemples par leçon faite (ses modèles), les tableaux. */
export function grammaireVue(lecons: Etoiles, toutOuvert = false): FicheGrammaire[] {
  const tableaux = tableauxPetits(lecons, toutOuvert);
  return ILES_GRAMMAIRE.map((ile) => {
    const faites = ile.lecons.filter((_, i) => toutOuvert || (lecons[`${ile.cle}-${i + 1}`] ?? 0) > 0);
    const [fr, es] = REGLES_GRAMMAIRE[ile.cle];
    return { ile, regle: { fr, es }, exemples: faites.flatMap((l) => l.slice(0, 2)), tableaux: tableaux.filter((t) => t.petits === ile.cle) };
  }).filter((f) => f.exemples.length > 0);
}
