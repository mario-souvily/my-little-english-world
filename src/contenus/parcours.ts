/**
 * parcours.ts — LE PARCOURS COMPLET, du premier « Hello! » à l'écriture (ADR-032, 26/12/2026).
 *
 * QUATRE NIVEAUX, dans l'ordre où on apprend une langue : écouter et comprendre des mots, puis de petites phrases,
 * puis parler (questions et réponses), puis lire et écrire.
 *   1. « My first words »      : un mot, une image (vocabulaire.ts, niveau 1)          — dès 3 ans
 *   2. « My little sentences » : groupes de mots et phrases courtes (vocabulaire.ts, niveau 2)
 *   3. « Let's talk! »         : dialogues et « À toi » (dialogues.ts)
 *   4. « Read and write »      : premiers sons, tracer les lettres, épeler, lire, construire une phrase — 6-8 ans
 *   5. « My first grammar »    : la grammaire sans règles, par des phrases à trou (grammaire.ts, ADR-038)
 * plus les îles de saison (bonus, toujours ouvertes).
 *
 * DEUX SORTES D'ÉTAPES :
 *   - « lecon »    : leçon de mots ou de phrases (page /lecon/<enfant>/<id>/, EcranLecon.tsx) ;
 *   - « activite » : dialogue ou activité de lecture-écriture (page /activite/<enfant>/<id>/, EcranActivite.tsx).
 * Les étoiles des deux sortes sont rangées au même endroit : Progres.lecons[<id>] (stockage.ts).
 * NE CHANGE PAS les identifiants (« dialogue-bonjour », « tracer-1 »…) : ils servent dans les progrès enregistrés.
 *
 * OUVERTURE (estOuverte) :
 *   - une étape déjà réussie reste toujours ouverte (important : l'ordre des îles a changé le 26/12/2026, des leçons
 *     déjà faites se retrouvent après des leçons nouvelles) ;
 *   - dans un niveau, une étape s'ouvre quand la précédente a une étoile ;
 *   - BILAN DE FIN DE NIVEAU (ADR-041, 30/12/2026, demande de Mario) : chaque niveau finit par un bilan de 10 questions
 *     (BilanNiveau.tsx). Il peut être passé dès que la MOITIÉ du niveau est faite ; 7 bonnes réponses le réussissent ;
 *   - le niveau 2 s'ouvre quand le bilan du niveau 1 est réussi ; les niveaux 3 (parler) et 5 (grammaire) quand le
 *     bilan du niveau 2 est réussi (tous deux s'appuient sur les petites phrases) ;
 *   - le niveau 4 (lire et écrire) s'ouvre quand l'île « ABC » est finie (il faut connaître les lettres) : inchangé ;
 *   - les bilans des niveaux 3, 4 et 5 n'ouvrent rien (rien ne les suit) : ils donnent des étoiles et la coupe du niveau ;
 *   - un niveau déjà commencé ne se referme JAMAIS (les enfants qui avaient avancé avant le 30/12/2026 ne perdent rien) ;
 *   - le parent peut tout ouvrir d'un coup (réglage « toutOuvert » de l'enfant, espace parent) : utile pour un enfant
 *     de 7 ans qui connaît déjà les mots et veut écrire.
 */
import { DIALOGUES, type Dialogue } from "@/contenus/dialogues";
import { ILES_GRAMMAIRE, type ExerciceGrammaire } from "@/contenus/grammaire";
import { ILES, type Mot } from "@/contenus/vocabulaire";

export type SorteActivite = "dialogue" | "sons" | "tracer" | "epeler" | "lire" | "phrase" | "grammaire";
export interface Activite {
  id: string;
  groupe: string;
  numero: number;
  sorte: SorteActivite;
  dialogue?: Dialogue;
  /** « tracer » : les caractères à tracer, dans l'ordre (majuscule puis minuscule, ou chiffres) */
  lettres?: string[];
  /** « sons », « epeler », « lire », « phrase » : les mots ou phrases du vocabulaire utilisés */
  mots?: Mot[];
  /** « grammaire » (niveau 5, grammaire.ts) : les phrases à trou de la leçon */
  exercices?: ExerciceGrammaire[];
}
export interface Etape {
  id: string;
  numero: number;
  type: "lecon" | "activite";
}
export interface Groupe {
  cle: string;
  titreEn: string;
  titreFr: string;
  titreEs: string;
  couleur: string;
  emoji: string;
  niveau: 1 | 2 | 3 | 4 | 5;
  bonus?: boolean;
  mois?: number[];
  etapes: Etape[];
}

export const NIVEAUX = [
  { n: 1, titreEn: "My first words", titreFr: "Mes premiers mots", titreEs: "Mis primeras palabras", emoji: "🌱" },
  { n: 2, titreEn: "My little sentences", titreFr: "Mes petites phrases", titreEs: "Mis frases cortas", emoji: "🧩" },
  { n: 3, titreEn: "Let's talk!", titreFr: "Je parle", titreEs: "Hablo", emoji: "💬" },
  { n: 4, titreEn: "Read and write", titreFr: "Je lis et j'écris", titreEs: "Leo y escribo", emoji: "✏️" },
  { n: 5, titreEn: "My first grammar", titreFr: "Ma première grammaire", titreEs: "Mi primera gramática", emoji: "🧠" },
] as const;

/** Retrouve un mot du vocabulaire : m("cat", "animaux"). Erreur au build si le mot n'existe pas (faute de frappe). */
function m(en: string, cat: string): Mot {
  const mot = ILES.find((i) => i.cle === cat)?.lecons.flatMap((l) => l.mots).find((x) => x.en === en);
  if (!mot) throw new Error(`parcours.ts : mot inconnu « ${en} » dans « ${cat} »`);
  return mot;
}
const liste = (texte: string): Mot[] => texte.split(",").map((x) => { const [en, cat] = x.trim().split("@"); return m(en, cat); });

/* ---------- Niveau 3 : dialogues ---------- */
const GROUPES_DIALOGUES: [string, string, string, string, string, string, string[]][] = [
  ["rencontre", "Hello, friends!", "Faire connaissance", "Conocerse", "#FF9F6B", "👋", ["bonjour", "age", "cava"]],
  ["decouvrir", "Look!", "Regarde !", "¡Mira!", "#5BA8F0", "🔎", ["quest", "couleur", "combien", "ou"]],
  ["moi", "About me", "Je parle de moi", "Hablo de mí", "#EC407A", "🙋", ["aimes", "sais", "meteo"]],
  ["sorties", "Out and about", "Dans la vie de tous les jours", "En el día a día", "#26875C", "🛒", ["magasin", "parc", "table", "dodo"]],
];

/* ---------- Niveau 4 : lire et écrire ---------- */
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const paquets = <T,>(l: T[], n: number): T[][] => Array.from({ length: Math.ceil(l.length / n) }, (_, i) => l.slice(i * n, i * n + n));
/** Premiers sons : on entend le mot, on choisit sa première lettre. Mots dont la première lettre se prononce « comme attendu ». */
const SONS = [
  "sun@temps, apple@fruits, tiger@sauvages, pig@ferme, banana@fruits",
  "milk@gouter, nose@corps, dog@animaux, fish@animaux, hat@vetements",
  "goat@ferme, cat@animaux, key@maison, lion@sauvages, rabbit@animaux",
  "bed@maison, egg@aliments, juice@gouter, water@gouter, zebra@sauvages",
  "octopus@mer, yellow@couleurs, window@maison, carrot@legumes, monkey@sauvages",
  "train@transports, duck@ferme, horse@ferme, frog@petites-betes, lemon@fruits",
];
const EPELER = [
  "cat@animaux, dog@animaux, sun@temps, bed@maison",
  "hat@vetements, pig@ferme, bus@transports, egg@aliments",
  "red@couleurs, six@chiffres, ten@chiffres, box@objets",
  "bag@objets, cup@repas, key@maison, bee@petites-betes",
  "fish@animaux, milk@gouter, blue@couleurs, frog@petites-betes",
  "book@objets, door@maison, star@temps, moon@temps",
  "cake@gouter, bird@animaux, duck@ferme, nose@corps",
  "apple@fruits, green@couleurs, horse@ferme, bread@aliments",
];
const LIRE = [
  "cat@animaux, sun@temps, red@couleurs, dog@animaux, hat@vetements",
  "bus@transports, egg@aliments, pig@ferme, bed@maison, box@objets",
  "fish@animaux, milk@gouter, book@objets, moon@temps, frog@petites-betes",
  "apple@fruits, horse@ferme, green@couleurs, bread@aliments, water@gouter",
  "banana@fruits, rabbit@animaux, yellow@couleurs, monkey@sauvages, carrot@legumes",
  "a red apple@couleur-nom, a black cat@couleur-nom, three cats@combien, two dogs@combien",
  "I like pizza.@j-aime, I can jump.@je-peux, I see a star.@je-vois, I'm happy.@je-suis",
  "The cat is on the chair.@ou, The ball is in the basket.@ou, I don't like soup.@j-aime, I see the moon.@je-vois",
];
const PHRASES = [
  "I like apples.@j-aime, I can run.@je-peux, I see a bird.@je-vois, I'm happy.@je-suis",
  "I like ice cream.@j-aime, I can sing.@je-peux, I see the moon.@je-vois, I don't like onions.@j-aime",
  "The cat is on the chair.@ou, The ball is in the basket.@ou, The mouse is under the bed.@ou, I see a rainbow.@je-vois",
];

const groupeActivites = (cle: string, sorte: SorteActivite, n: number, donnees: Partial<Activite>[]): Activite[] =>
  donnees.map((d, i) => ({ id: `${cle}-${i + 1}`, groupe: cle, numero: i + 1, sorte, ...d })).slice(0, n);

export const ACTIVITES: Activite[] = [
  ...GROUPES_DIALOGUES.flatMap(([cle, , , , , , ids]) =>
    ids.map((id, i) => {
      const dialogue = DIALOGUES.find((d) => d.id === id);
      if (!dialogue) throw new Error(`parcours.ts : dialogue inconnu « ${id} »`);
      return { id: `dialogue-${id}`, groupe: cle, numero: i + 1, sorte: "dialogue" as const, dialogue };
    }),
  ),
  ...groupeActivites("sons", "sons", 99, SONS.map((t) => ({ mots: liste(t) }))),
  ...groupeActivites("tracer", "tracer", 99, [...paquets(ALPHABET, 4).map((p) => ({ lettres: p.flatMap((l) => [l, l.toLowerCase()]) })), { lettres: "12345".split("") }, { lettres: "67890".split("") }]),
  ...groupeActivites("epeler", "epeler", 99, EPELER.map((t) => ({ mots: liste(t) }))),
  ...groupeActivites("lire", "lire", 99, LIRE.map((t) => ({ mots: liste(t) }))),
  ...groupeActivites("phrase", "phrase", 99, PHRASES.map((t) => ({ mots: liste(t) }))),
  // Niveau 5 : la grammaire sans règles (grammaire.ts)
  ...ILES_GRAMMAIRE.flatMap((g) => groupeActivites(g.cle, "grammaire", 99, g.lecons.map((exercices) => ({ exercices })))),
];
export const activiteDe = (id: string) => ACTIVITES.find((a) => a.id === id);

const etapesDe = (cle: string): Etape[] => ACTIVITES.filter((a) => a.groupe === cle).map((a) => ({ id: a.id, numero: a.numero, type: "activite" as const }));
const GROUPES_LECTURE: [string, string, string, string, string, string][] = [
  ["sons", "First sounds", "Les premiers sons", "Los primeros sonidos", "#EF5350", "👂"],
  ["tracer", "Write the letters", "J'écris les lettres", "Escribo las letras", "#7E57C2", "✍️"],
  ["epeler", "Spell the word", "J'écris les mots", "Escribo las palabras", "#26A69A", "🔡"],
  ["lire", "Read", "Je lis", "Leo", "#F08A3C", "📖"],
  ["phrase", "Make a sentence", "Je construis une phrase", "Construyo una frase", "#3B82F6", "🧱"],
];

/** Tous les groupes (îles) du parcours, dans l'ordre : niveaux 1 à 4, puis les îles de saison. */
const TOUS_LES_GROUPES: Groupe[] = [
  ...ILES.filter((i) => !i.bonus).map((i) => ({ cle: i.cle, titreEn: i.titreEn, titreFr: i.titreFr, titreEs: i.titreEs, couleur: i.couleur, emoji: i.emoji, niveau: i.niveau, etapes: i.lecons.map((l) => ({ id: l.id, numero: l.numero, type: "lecon" as const })) })),
  ...GROUPES_DIALOGUES.map(([cle, titreEn, titreFr, titreEs, couleur, emoji]) => ({ cle, titreEn, titreFr, titreEs, couleur, emoji, niveau: 3 as const, etapes: etapesDe(cle) })),
  ...GROUPES_LECTURE.map(([cle, titreEn, titreFr, titreEs, couleur, emoji]) => ({ cle, titreEn, titreFr, titreEs, couleur, emoji, niveau: 4 as const, etapes: etapesDe(cle) })),
  ...ILES_GRAMMAIRE.map((g) => ({ cle: g.cle, titreEn: g.titreEn, titreFr: g.titreFr, titreEs: g.titreEs, couleur: g.couleur, emoji: g.emoji, niveau: 5 as const, etapes: etapesDe(g.cle) })),
  ...ILES.filter((i) => i.bonus).map((i) => ({ cle: i.cle, titreEn: i.titreEn, titreFr: i.titreFr, titreEs: i.titreEs, couleur: i.couleur, emoji: i.emoji, niveau: 1 as const, bonus: true, mois: i.mois, etapes: i.lecons.map((l) => ({ id: l.id, numero: l.numero, type: "lecon" as const })) })),
];
export const GROUPES: Groupe[] = TOUS_LES_GROUPES.sort((a, b) => Number(!!a.bonus) - Number(!!b.bonus) || a.niveau - b.niveau);

const groupeDe = (id: string) => GROUPES.find((g) => g.etapes.some((e) => e.id === id));
const etapesDuNiveau = (n: number): Etape[] => GROUPES.filter((g) => g.niveau === n && !g.bonus).flatMap((g) => g.etapes);
type Etoiles = Record<string, number>;
const faite = (id: string, lecons: Etoiles) => (lecons[id] ?? 0) > 0;

/* ---------- Bilans de fin de niveau (ADR-041) ---------- */
/** Nombre de questions d'un bilan, et bonnes réponses (du premier coup) qu'il faut pour le réussir. */
export const QUESTIONS_BILAN = 10;
export const SEUIL_BILAN = 7;
/**
 * Identifiant du bilan dans les progrès : ses étoiles sont rangées avec celles des leçons (Progres.lecons["bilan-2"]).
 * NE LE CHANGE PAS. Conséquence voulue : un bilan réussi ajoute 1 à 3 étoiles au total de l'enfant.
 */
export const idBilan = (n: number) => `bilan-${n}`;
export const bilanReussi = (n: number, lecons: Etoiles) => (lecons[idBilan(n)] ?? 0) > 0;
/** Étapes du niveau et combien sont faites. */
export function avancementNiveau(n: number, lecons: Etoiles): { faites: number; total: number } {
  const etapes = etapesDuNiveau(n);
  return { faites: etapes.filter((e) => faite(e.id, lecons)).length, total: etapes.length };
}
/** Le bilan du niveau peut-il être passé ? Oui dès que la moitié du niveau est faite (ou si le parent a tout ouvert). */
export function bilanDisponible(n: number, lecons: Etoiles, toutOuvert = false): boolean {
  const { faites, total } = avancementNiveau(n, lecons);
  return toutOuvert || bilanReussi(n, lecons) || faites * 2 >= total;
}
/** Leçons qu'il reste à faire avant de pouvoir passer le bilan du niveau (0 = on peut). */
export function resteAvantBilan(n: number, lecons: Etoiles): number {
  const { faites, total } = avancementNiveau(n, lecons);
  return Math.max(0, Math.ceil(total / 2) - faites);
}
/** Bonnes réponses qu'il faut sur `total` questions : 7 sur 10, et la même part si le bilan a moins de questions. */
export const seuilPour = (total: number) => Math.ceil((total * SEUIL_BILAN) / QUESTIONS_BILAN);
/** Étoiles du bilan : 3 sans faute, 2 avec une seule faute, 1 au seuil ; 0 = pas réussi (rien n'est enregistré). */
export const etoilesDuBilan = (bonnes: number, total: number) => (total <= 0 || bonnes < seuilPour(total) ? 0 : bonnes >= total ? 3 : bonnes >= total - 1 ? 2 : 1);
/** Le bilan qu'il faut réussir pour ouvrir le niveau n (0 = aucun : niveaux 1 et 4). */
export const bilanQuiOuvre = (n: number): number => (n === 2 ? 1 : n === 3 || n === 5 ? 2 : 0);

/** Un niveau est-il ouvert ? (voir l'en-tête) */
export function niveauOuvert(n: number, lecons: Etoiles, toutOuvert = false): boolean {
  if (n <= 1 || toutOuvert) return true;
  if (etapesDuNiveau(n).some((e) => faite(e.id, lecons))) return true; // déjà commencé : on ne referme jamais
  if (n === 4) {
    const abc = GROUPES.find((g) => g.cle === "alphabet");
    return !!abc && abc.etapes.every((e) => faite(e.id, lecons));
  }
  // Niveaux 2, 3 et 5 : il faut avoir réussi le bilan du niveau qui les précède (le 5 suit le 2, sans attendre la lecture).
  return bilanReussi(bilanQuiOuvre(n), lecons);
}

export function estOuverte(id: string, lecons: Etoiles, toutOuvert = false): boolean {
  if (faite(id, lecons) || toutOuvert) return true;
  const g = groupeDe(id);
  if (!g) return false;
  if (g.bonus) return true;
  if (!niveauOuvert(g.niveau, lecons)) return false;
  const etapes = etapesDuNiveau(g.niveau);
  const i = etapes.findIndex((e) => e.id === id);
  return i <= 0 || faite(etapes[i - 1].id, lecons);
}

/** La prochaine étape à faire : la première sans étoile, dans le niveau ouvert le plus bas qui en a encore. */
export function prochaineEtape(lecons: Etoiles, toutOuvert = false): Etape | null {
  for (const { n } of NIVEAUX) {
    if (!niveauOuvert(n, lecons, toutOuvert)) continue;
    const e = etapesDuNiveau(n).find((x) => !faite(x.id, lecons));
    if (e) return e;
  }
  return null;
}

/** L'étape qui suit `id` dans son niveau (pour le bouton « leçon suivante »), ou undefined en fin de niveau ou d'île de saison. */
export function etapeSuivante(id: string): Etape | undefined {
  const g = groupeDe(id);
  if (!g) return undefined;
  const etapes = g.bonus ? g.etapes : etapesDuNiveau(g.niveau);
  return etapes[etapes.findIndex((e) => e.id === id) + 1];
}

export const lienEtape = (enfant: string, e: Etape) => `/${e.type === "lecon" ? "lecon" : "activite"}/${enfant}/${e.id}/`;
export const niveauDe = (id: string): number => groupeDe(id)?.niveau ?? 1;
export const groupeDeLEtape = groupeDe;
/** Une île de saison est « de saison » pendant ses mois (mise en avant sur la carte). */
export const estDeSaison = (g: Groupe, d = new Date()) => !!g.bonus && (g.mois ?? []).includes(d.getMonth() + 1);
