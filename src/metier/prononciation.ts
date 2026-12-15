/**
 * prononciation.ts — Le mot dit par l'enfant est-il « bien dit » ? (fonction pure, testée : tests/prononciation.test.ts)
 *
 * Le service de reconnaissance renvoie jusqu'à 5 propositions de ce qu'il a entendu. On compare chacune au mot
 * attendu, avec INDULGENCE : ce sont des enfants de 4 à 6 ans, la reconnaissance comprend mal les petites voix,
 * et le but est d'encourager. Une proposition est acceptée si :
 *  1. après nettoyage (minuscules, sans ponctuation, chiffres → mots, homophones ramenés à une forme), elle est
 *     égale au mot attendu, ou le contient comme mot entier (« a sun » pour « sun ») ;
 *  2. ou elle lui ressemble à 70 % au moins (distance d'édition), pour un mot ;
 *  3. ou, pour une phrase (« What's your name? »), elle contient 60 % au moins de ses mots.
 * PIÈGE : ne rends pas ce contrôle plus sévère sans essai réel avec les enfants : un « non » injuste décourage.
 */
const CHIFFRES: Record<string, string> = { "0": "zero", "1": "one", "2": "two", "3": "three", "4": "four", "5": "five", "6": "six", "7": "seven", "8": "eight", "9": "nine", "10": "ten" };
// Mots qui se prononcent pareil : la reconnaissance peut écrire l'un pour l'autre.
const HOMOPHONES: Record<string, string> = {
  to: "two", too: "two", for: "four", fore: "four", ate: "eight", won: "one", pair: "pear", pare: "pear",
  sea: "see", tee: "tea", t: "tea", bee: "bee", be: "bee", by: "bye", buy: "bye", night: "night", knight: "night",
  sun: "sun", son: "sun", hi: "hi", high: "hi", eye: "eyes", i: "eyes", ant: "ant", aunt: "ant", dear: "deer",
  grey: "grey", gray: "grey", colour: "colour", color: "colour", mummy: "mummy", mommy: "mummy", mom: "mummy", mum: "mummy",
  tshirt: "tshirt", teeshirt: "tshirt",
};
const PETITS_MOTS = new Set(["a", "an", "the", "my", "it", "its", "is", "please"]);

export function nettoyer(texte: string): string[] {
  return texte
    .toLowerCase()
    .replace(/t-shirt/g, "tshirt")
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((m) => CHIFFRES[m] ?? m)
    .map((m) => HOMOPHONES[m] ?? m);
}

export function distance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

const ressemblance = (a: string, b: string) => (a.length || b.length ? 1 - distance(a, b) / Math.max(a.length, b.length) : 1);

export interface Verdict {
  ok: boolean;
  entendu: string; // la proposition la plus proche (affichée au parent, pas à l'enfant)
}

export function evaluer(attendu: string, phrases: string[]): Verdict {
  const cible = nettoyer(attendu);
  const cibleUtile = cible.filter((m) => !PETITS_MOTS.has(m));
  const cibleTexte = (cibleUtile.length ? cibleUtile : cible).join(" ");
  let meilleur = { score: -1, entendu: phrases[0] ?? "" };
  for (const p of phrases) {
    const mots = nettoyer(p);
    const utiles = mots.filter((m) => !PETITS_MOTS.has(m));
    const texte = (utiles.length ? utiles : mots).join(" ");
    let score: number;
    if (cibleUtile.length <= 1) {
      const c = cibleTexte;
      const contient = mots.includes(c) || texte === c;
      score = contient ? 1 : Math.max(ressemblance(texte, c), ...mots.map((m) => ressemblance(m, c)));
    } else {
      const trouves = cibleUtile.filter((m) => mots.includes(m) || mots.some((x) => ressemblance(x, m) >= 0.75)).length;
      score = Math.max(trouves / cibleUtile.length, ressemblance(texte, cibleTexte));
    }
    if (score > meilleur.score) meilleur = { score, entendu: p };
  }
  const seuil = cibleUtile.length <= 1 ? 0.7 : 0.6;
  return { ok: meilleur.score >= seuil, entendu: meilleur.entendu };
}
