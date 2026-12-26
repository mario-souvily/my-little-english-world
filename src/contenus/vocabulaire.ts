/**
 * vocabulaire.ts — Les îles (catégories) et les leçons, tirées de contenus/vocabulaire-decouverte.json.
 *
 * RÈGLES :
 * - une île = une catégorie, dans l'ordre d'apprentissage (champ `ordre`) : saluer, couleurs, chiffres, formes,
 *   alphabet, puis le monde de l'enfant — ordre revu le 26/12/2026 à la demande de Mario (ADR-032) ;
 * - TROIS FICHIERS : niveau 1 (vocabulaire-decouverte.json), niveau 2 (niveau-2-phrases.json), îles de saison
 *   (iles-de-saison.json). Les niveaux 3 (dialogues) et 4 (lire et écrire) sont dans src/contenus/parcours.ts ;
 * - une leçon = 2 à 4 mots (4 au plus : des enfants de 4 ans retiennent mal davantage d'un coup) ; une catégorie longue est coupée en leçons de taille égale ;
 * - l'identifiant d'une leçon est « <catégorie>-<numéro> » (ex. politesse-1) : il sert dans les adresses
 *   et dans les progrès enregistrés. NE CHANGE PAS ces identifiants sans migrer les progrès.
 * - l'identifiant d'un mot est son texte anglais : il sert dans les progrès (mots réussis / ratés).
 * Pour ajouter des mots : modifie le fichier JSON ; les leçons se recalculent au build.
 * PIÈGE : ajouter un mot au milieu d'une catégorie redécoupe ses leçons (les étoiles restent attachées
 * aux identifiants, donc une leçon peut sembler « faite » avec un mot nouveau). Ajoute plutôt en fin.
 */
import brut from "../../contenus/vocabulaire-decouverte.json";
import brut2 from "../../contenus/niveau-2-phrases.json";
import saisons from "../../contenus/iles-de-saison.json";

export interface Mot {
  en: string;
  fr: string;
  /** traduction espagnole (familles hispanophones, ADR-035) */
  es?: string;
  /** catégorie (île) du mot : sert à choisir l'image quand un mot existe dans deux catégories (orange) */
  cat: string;
  /** photo d'un mot de la famille (stockage.ts, MonMot) : affichée à la place de l'image du vocabulaire */
  photo?: string;
}
export interface Lecon {
  id: string;
  ile: string;
  numero: number;
  mots: Mot[];
}
export interface Ile {
  cle: string;
  titreEn: string;
  titreFr: string;
  titreEs: string;
  couleur: string;
  emoji: string;
  lecons: Lecon[];
  /** 1 = premiers mots, 2 = petites phrases (ADR-032). Les niveaux 3 et 4 sont dans parcours.ts. */
  niveau: 1 | 2;
  /** île de saison : toujours ouverte, hors du parcours ; `mois` = mois où elle est mise en avant */
  bonus?: boolean;
  mois?: number[];
}
const TITRES_EN: Record<string, [string, string, string]> = {
  politesse: ["Hello!", "#FF9F6B", "👋"],
  politesse2: ["Magic words", "#FF8A65", "✨"],
  presentation: ["Me!", "#F58FB5", "🙋"],
  couleurs: ["Colours", "#A77BE0", "🎨"],
  chiffres: ["Numbers", "#5BA8F0", "🔢"],
  animaux: ["My pets", "#5CC08A", "🐾"],
  ferme: ["On the farm", "#A1887F", "🐄"],
  sauvages: ["Wild animals", "#FFA726", "🦁"],
  mer: ["In the sea", "#26C6DA", "🐬"],
  "petites-betes": ["Little bugs", "#9CCC65", "🐞"],
  fruits: ["Fruit", "#F25C54", "🍓"],
  legumes: ["Vegetables", "#43A047", "🥕"],
  aliments: ["Food", "#F5A65B", "🍞"],
  gouter: ["Snack time", "#EC407A", "🍪"],
  repas: ["At the table", "#8D6E63", "🍽️"],
  maison: ["Home", "#E07A5F", "🏠"],
  objets: ["My things", "#4DB6AC", "🎒"],
  vetements: ["Clothes", "#7E57C2", "👕"],
  transports: ["Let's go!", "#29B6F6", "🚗"],
  corps: ["My body", "#F28AB2", "🙌"],
  famille: ["Family", "#9575CD", "👨‍👩‍👧‍👧"],
  temps: ["Day and night", "#5C6BC0", "🌙"],
  meteo: ["Weather", "#4FC3F7", "🌈"],
  emotions: ["Feelings", "#FFB74D", "😀"],
  verbes: ["Let's move!", "#66BB6A", "🏃"],
  // Îles ajoutées le 26/12/2026 (ADR-032)
  formes: ["Shapes", "#26A69A", "🔷"],
  alphabet: ["ABC", "#EF5350", "🔤"],
  jours: ["Days of the week", "#5C6BC0", "📅"],
  ecole: ["At school", "#F9A825", "🏫"],
  metiers: ["Jobs", "#00897B", "🧑‍🚒"],
  nombres: ["Numbers 11 to 20", "#5BA8F0", "🔢"],
};

function decouper<T>(liste: T[], max = 4): T[][] {
  const n = Math.ceil(liste.length / max);
  const taille = Math.ceil(liste.length / n);
  const morceaux: T[][] = [];
  for (let i = 0; i < liste.length; i += taille) morceaux.push(liste.slice(i, i + taille));
  return morceaux;
}

type CategorieBrute = { cle: string; titre: string; titre_es?: string; titre_en?: string; couleur?: string; emoji?: string; ordre: number; mois?: number[]; mots: { en: string; fr: string; es?: string }[] };
const iles = (categories: CategorieBrute[], niveau: 1 | 2, bonus = false): Ile[] =>
  [...categories]
    .sort((a, b) => a.ordre - b.ordre)
    .map((c) => {
      const [titreEn, couleur, emoji] = TITRES_EN[c.cle] ?? [c.titre_en ?? c.titre, c.couleur ?? "#5BA8F0", c.emoji ?? "⭐"];
      return {
        cle: c.cle,
        titreEn,
        titreFr: c.titre,
        titreEs: c.titre_es ?? c.titre,
        couleur,
        emoji,
        niveau,
        ...(bonus ? { bonus: true, mois: c.mois ?? [] } : {}),
        lecons: decouper(c.mots.map((m) => ({ en: m.en, fr: m.fr, es: m.es, cat: c.cle }))).map((mots, i) => ({ id: `${c.cle}-${i + 1}`, ile: c.cle, numero: i + 1, mots })),
      };
    });
/** Toutes les îles « de mots » : niveau 1, puis niveau 2, puis les îles de saison (bonus). */
export const ILES: Ile[] = [...iles(brut.categories as CategorieBrute[], 1), ...iles(brut2.categories as CategorieBrute[], 2), ...iles(saisons.categories as CategorieBrute[], 1, true)];
export const LECONS: Lecon[] = ILES.flatMap((i) => i.lecons);
export const leconDe = (id: string) => LECONS.find((l) => l.id === id);
export const ileDe = (cle: string) => ILES.find((i) => i.cle === cle);
export const TOUS_LES_MOTS: Mot[] = LECONS.flatMap((l) => l.mots);

/** Les mots du niveau 1 seulement (un mot, une image) : pour ce qui ne convient pas aux phrases (intrus, mot du jour). */
export const MOTS_NIVEAU_1: Mot[] = ILES.filter((i) => i.niveau === 1).flatMap((i) => i.lecons.flatMap((l) => l.mots));
// L'ordre du parcours, l'ouverture des leçons et la prochaine leçon sont dans parcours.ts (niveaux 1 à 4).
