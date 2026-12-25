/**
 * vocabulaire.ts — Les îles (catégories) et les leçons, tirées de contenus/vocabulaire-decouverte.json.
 *
 * RÈGLES :
 * - une île = une catégorie, dans l'ordre du fichier : du plus simple (Hello, Yes, No, couleurs, chiffres) au plus
 *   difficile (phrases « What's your name? » en dernier) — ordre revu le 15/12/2026 à la demande de Mario ;
 * - une leçon = 2 à 4 mots (4 au plus : des enfants de 4 ans retiennent mal davantage d'un coup) ; une catégorie longue est coupée en leçons de taille égale ;
 * - l'identifiant d'une leçon est « <catégorie>-<numéro> » (ex. politesse-1) : il sert dans les adresses
 *   et dans les progrès enregistrés. NE CHANGE PAS ces identifiants sans migrer les progrès.
 * - l'identifiant d'un mot est son texte anglais : il sert dans les progrès (mots réussis / ratés).
 * Pour ajouter des mots : modifie le fichier JSON ; les leçons se recalculent au build.
 * PIÈGE : ajouter un mot au milieu d'une catégorie redécoupe ses leçons (les étoiles restent attachées
 * aux identifiants, donc une leçon peut sembler « faite » avec un mot nouveau). Ajoute plutôt en fin.
 */
import brut from "../../contenus/vocabulaire-decouverte.json";

export interface Mot {
  en: string;
  fr: string;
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
  couleur: string;
  emoji: string;
  lecons: Lecon[];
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
};

function decouper<T>(liste: T[], max = 4): T[][] {
  const n = Math.ceil(liste.length / max);
  const taille = Math.ceil(liste.length / n);
  const morceaux: T[][] = [];
  for (let i = 0; i < liste.length; i += taille) morceaux.push(liste.slice(i, i + taille));
  return morceaux;
}

export const ILES: Ile[] = [...brut.categories]
  .sort((a, b) => a.ordre - b.ordre)
  .map((c) => {
    const [titreEn, couleur, emoji] = TITRES_EN[c.cle] ?? [c.titre, "#5BA8F0", "⭐"];
    return {
      cle: c.cle,
      titreEn,
      titreFr: c.titre,
      couleur,
      emoji,
      lecons: decouper(c.mots.map((m) => ({ en: m.en, fr: m.fr, cat: c.cle }))).map((mots, i) => ({ id: `${c.cle}-${i + 1}`, ile: c.cle, numero: i + 1, mots })),
    };
  });

export const LECONS: Lecon[] = ILES.flatMap((i) => i.lecons);
export const leconDe = (id: string) => LECONS.find((l) => l.id === id);
export const ileDe = (cle: string) => ILES.find((i) => i.cle === cle);
export const TOUS_LES_MOTS: Mot[] = LECONS.flatMap((l) => l.mots);

/** Une leçon est ouverte si c'est la première, ou si la leçon d'avant a au moins une étoile. */
export function estOuverte(id: string, lecons: Record<string, number>): boolean {
  const i = LECONS.findIndex((l) => l.id === id);
  return i <= 0 || (lecons[LECONS[i - 1].id] ?? 0) > 0;
}

/** La prochaine leçon à faire (la première sans étoile), ou null si tout est fini. */
export const prochaineLecon = (lecons: Record<string, number>) => LECONS.find((l) => !lecons[l.id]) ?? null;
