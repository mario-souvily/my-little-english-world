/**
 * contenu.ts — MY ENGLISH WORLD, l'appli des 9-15 ans (ADR-039, 28/12/2026).
 *
 * Appli SÉPARÉE de My Little English World (3-8 ans), construite dans le même dépôt avec le même moteur.
 * Ce fichier décrit tout son parcours. L'appli des petits ne lit jamais ce fichier.
 *
 * PARCOURS : des PALIERS (niveaux du cadre européen, du grand débutant vers le début du B1). Chaque palier a
 * cinq sections et un bilan :
 *   - Vocabulary : cartes (mot, traduction, son, image s'il y en a une), puis quiz (écouter, traduire dans les deux sens) ;
 *   - Grammar    : une règle courte dans la langue de la famille, des exemples dits, puis des phrases à trou ;
 *   - Listening  : dialogues à deux voix, puis questions (même moteur que le niveau 3 des petits) ;
 *   - Reading    : un texte court (chaque phrase peut être écoutée), puis des questions de compréhension ;
 *   - Speaking   : des phrases à répéter au micro et à réécouter (rien n'est gardé ni envoyé) ;
 *   - Bilan      : 12 questions tirées du palier ; 9 bonnes réponses ouvrent le palier suivant.
 * AUCUNE ÉCRITURE AU CLAVIER (refus de Mario, 28/12/2026) : tout se fait en touchant.
 * PALIER 1 = « les bases en accéléré » : il reprend les mots, la grammaire, les dialogues et les histoires de
 * l'appli des petits (leçons de 5 à 10 mots au lieu de 4). Les paliers suivants ont un contenu écrit pour les grands.
 * ÉTAT AU 28/12/2026 : les six paliers sont écrits et enregistrés (le palier 1 est fabriqué ici ; les paliers 2 à 6
 * sont dans palier2.ts … palier6.ts, écrits avec fabrique.ts).
 *
 * IDENTIFIANTS des étapes : « p<palier>-<section>-<clé> » (p2-g-negation, p1-v-couleurs-1…). NE LES CHANGE PAS :
 * les étoiles enregistrées y sont attachées (Progres.lecons, stockage.ts).
 * VOIX : tous les textes anglais d'ici sont enregistrés (scripts/voix/textes.ts lit ce fichier).
 */
import { DIALOGUES } from "@/contenus/dialogues";
import { ILES_GRAMMAIRE } from "@/contenus/grammaire";
import { HISTOIRES_SIMPLES } from "@/contenus/histoires-simples";
import { ILES } from "@/contenus/vocabulaire";
import { ETAPES_2 } from "@/grands/palier2";
import { ETAPES_3 } from "@/grands/palier3";
import { ETAPES_4 } from "@/grands/palier4";
import { ETAPES_5 } from "@/grands/palier5";
import { ETAPES_6 } from "@/grands/palier6";
import type { Etape, Palier, Section } from "@/grands/types";

export type { Etape, MotG, Palier, Phrase, Section, Tranche, Trou } from "@/grands/types";
export const SECTIONS: Record<Section, { en: string; fr: string; es: string; emoji: string; couleur: string }> = {
  v: { en: "Vocabulary", fr: "Vocabulaire", es: "Vocabulario", emoji: "📚", couleur: "#4F8CFF" },
  g: { en: "Grammar", fr: "Grammaire", es: "Gramática", emoji: "🧩", couleur: "#A66BFF" },
  e: { en: "Listening", fr: "Écoute", es: "Escucha", emoji: "🎧", couleur: "#19B88A" },
  l: { en: "Reading", fr: "Lecture", es: "Lectura", emoji: "📖", couleur: "#FF9F43" },
  s: { en: "Speaking", fr: "Parler", es: "Hablar", emoji: "🎙️", couleur: "#FF5E7E" },
};

/** Coupe une liste en paquets ÉQUILIBRÉS d'au plus n éléments (12 mots → 6 + 6, pas 10 + 2 : un quiz a besoin d'au moins 4 mots). */
const paquets = <T,>(l: T[], n: number): T[][] => { const k = Math.ceil(l.length / n); const t = Math.ceil(l.length / k); return Array.from({ length: k }, (_, i) => l.slice(i * t, i * t + t)); };

/* ================= PALIER 1 : les bases en accéléré (contenu de l'appli des petits) ================= */
const REGLES_1: Record<string, [string, string]> = {
  "g-pluriel": ["Pour dire « plusieurs », on ajoute presque toujours un S à la fin du mot : one cat, two cats. Et ce S se prononce.", "Para decir «varios», casi siempre se añade una S al final: one cat, two cats. Y esa S se pronuncia."],
  "g-a-an": ["« Un » ou « une » se dit A. Devant un mot qui commence par un son de voyelle (a, e, i, o, u), on dit AN : a banana, an apple.", "«Un» o «una» se dice A. Delante de una palabra que empieza por sonido de vocal se dice AN: a banana, an apple."],
  "g-il-elle": ["HE pour un garçon ou un homme, SHE pour une fille ou une femme, IT pour un animal ou une chose.", "HE para un chico o un hombre, SHE para una chica o una mujer, IT para un animal o una cosa."],
  "g-etre": ["Le verbe être : I AM, he / she / it IS, we / you / they ARE. Une seule chose : is. Plusieurs : are.", "El verbo ser o estar: I AM, he / she / it IS, we / you / they ARE. Una sola cosa: is. Varias: are."],
  "g-aime": ["Au présent, le verbe prend un S avec he, she ou it : I like, mais Max likes.", "En presente, el verbo lleva una S con he, she o it: I like, pero Max likes."],
  "g-peut": ["CAN veut dire « savoir faire » ou « pouvoir ». Le contraire est CAN'T. Le verbe qui suit ne change jamais : she can swim.", "CAN significa «saber hacer» o «poder». Lo contrario es CAN'T. El verbo que sigue no cambia nunca: she can swim."],
  "g-ou": ["IN = dans, ON = sur, UNDER = sous. On les place avant le lieu : on the chair.", "IN = dentro de, ON = encima de, UNDER = debajo de. Van delante del lugar: on the chair."],
  "g-questions": ["WHAT = quoi, WHO = qui, WHERE = où. Le mot de la question se met au début.", "WHAT = qué, WHO = quién, WHERE = dónde. La palabra de la pregunta va al principio."],
};
/** Questions de compréhension des histoires reprises au palier 1 (la première réponse est la bonne). */
const QUESTIONS_1: Record<string, [string, string[]][]> = {
  "couleurs-de-lily": [["What colour is Lily's ball?", ["Red", "Blue", "Green"]], ["What fruit is yellow?", ["The banana", "The apple", "The ball"]]],
  "max-a-faim": [["What does Max drink?", ["Water", "Milk", "Juice"]], ["How is Max at the end?", ["Happy", "Hungry", "Sad"]]],
  "ou-est-max": [["Who looks for Max?", ["Lily", "Mummy", "The teacher"]], ["Where is Max?", ["On the sofa", "Under the bed", "In the bath"]]],
  "jour-de-pluie": [["What is the weather like at the start?", ["It is rainy", "It is sunny", "It is snowy"]], ["What does Lily see at the end?", ["A rainbow", "A boat", "A star"]]],
  "matin-de-max": [["What does Max do after breakfast?", ["He brushes his teeth", "He goes to bed", "He has a bath"]], ["Where does Max go?", ["To school", "To the beach", "To the farm"]]],
  "anniversaire-de-lily": [["How old is Lily?", ["Six", "Four", "Ten"]], ["What is the present?", ["A ball", "A book", "A doll"]]],
  "pique-nique": [["Does Max like tomatoes?", ["No, he doesn't", "Yes, he does", "We don't know"]], ["What is on the cake?", ["An ant", "A bee", "A strawberry"]]],
  "nounours-perdu": [["Why is Max sad?", ["He can't find his teddy bear", "He is hungry", "It is rainy"]], ["Where is the teddy bear?", ["On the bed", "In the box", "Under the chair"]]],
  "a-la-plage": [["What does Lily see?", ["A crab", "A boat", "A fish"]], ["What do they eat?", ["An ice cream", "A sandwich", "A cake"]]],
  "dans-la-boite": [["What is in the box?", ["A baby cat", "A doll", "A car"]], ["Is the box small?", ["No, it is big", "Yes, it is small", "We don't know"]]],
  "heure-du-dodo": [["What is in the sky?", ["The moon", "The sun", "A rainbow"]], ["Where does Lily read?", ["In bed", "In the bath", "At school"]]],
};
const etapesPalier1 = (): Etape[] => [
  ...ILES.filter((i) => i.niveau === 1 && !i.bonus && i.cle !== "alphabet").flatMap((i) =>
    paquets(i.lecons.flatMap((l) => l.mots), 10).map((p, k, tous) => ({ id: `p1-v-${i.cle}-${k + 1}`, section: "v" as const, titreEn: i.titreEn + (tous.length > 1 ? ` ${k + 1}` : ""), titreFr: i.titreFr, titreEs: i.titreEs, emoji: i.emoji, mots: p.map((m) => ({ en: m.en, fr: m.fr, es: m.es ?? m.fr, image: [m.en, m.cat] as [string, string] })) })),
  ),
  ...ILES_GRAMMAIRE.map((g) => ({ id: `p1-g-${g.cle.slice(2)}`, section: "g" as const, titreEn: g.titreEn, titreFr: g.titreFr, titreEs: g.titreEs, emoji: g.emoji, regle: { fr: REGLES_1[g.cle][0], es: REGLES_1[g.cle][1] }, trous: g.lecons.flat().map((e) => ({ phrase: e.phrase, trou: e.trou, faux: e.faux, fr: e.fr, es: e.es })) })),
  ...DIALOGUES.map((d) => ({ id: `p1-e-${d.id}`, section: "e" as const, titreEn: d.titreEn, titreFr: d.titreFr, titreEs: d.titreEs, emoji: d.emoji, dialogue: d })),
  ...HISTOIRES_SIMPLES.filter((h) => QUESTIONS_1[h.id]).map((h) => ({ id: `p1-l-${h.id}`, section: "l" as const, titreEn: h.titreEn, titreFr: h.titreFr, titreEs: h.titreEs ?? h.titreFr, emoji: h.emoji, texte: h.pages.map((p) => ({ en: p.affiche, fr: (p.francais ?? "").replace(/ À toi :.*$/, ""), es: (p.espagnol ?? "").replace(/ Te toca:.*$/, "") })), questions: QUESTIONS_1[h.id].map(([en, choix]) => ({ en, choix })) })),
  ...ILES.filter((i) => i.niveau === 2 && i.cle !== "contraires").map((i) => ({ id: `p1-s-${i.cle}`, section: "s" as const, titreEn: i.titreEn, titreFr: i.titreFr, titreEs: i.titreEs, emoji: i.emoji, phrases: i.lecons.flatMap((l) => l.mots).slice(0, 6).map((m) => ({ en: m.en, fr: m.fr, es: m.es ?? m.fr })) })),
];

const bilan = (n: number): Etape => ({ id: `p${n}-bilan`, section: "bilan", titreEn: "Level test", titreFr: "Bilan du palier", titreEs: "Prueba del nivel", emoji: "🏁" });
export const PALIERS: Palier[] = [
  { n: 1, nom: "Starter", cadre: "A1", fr: "Les bases, en accéléré", es: "Las bases, en modo rápido", etapes: [...etapesPalier1(), bilan(1)] },
  { n: 2, nom: "Explorer", cadre: "A1+", fr: "Le collège, le sport, la ville, ma journée", es: "El colegio, el deporte, la ciudad, mi día", etapes: [...ETAPES_2, bilan(2)] },
  // À partir du palier 2 : un fichier par palier (palier2.ts … palier6.ts), écrit avec fabrique.ts.
  // Pour ajouter un palier 7 : crée palier7.ts sur le même modèle, ajoute-le ici, puis enregistre les voix.
  { n: 3, nom: "Traveller", cadre: "A2", fr: "Le passé, les voyages, le restaurant", es: "El pasado, los viajes, el restaurante", etapes: [...ETAPES_3, bilan(3)] },
  { n: 4, nom: "Adventurer", cadre: "A2", fr: "Le futur, comparer, la santé, les écrans", es: "El futuro, comparar, la salud, las pantallas", etapes: [...ETAPES_4, bilan(4)] },
  { n: 5, nom: "Challenger", cadre: "A2+", fr: "Ce qu'on a déjà fait, la planète, les métiers", es: "Lo que ya hemos hecho, el planeta, los oficios", etapes: [...ETAPES_5, bilan(5)] },
  { n: 6, nom: "Champion", cadre: "B1", fr: "Donner son avis, raconter une histoire, imaginer", es: "Dar tu opinión, contar una historia, imaginar", etapes: [...ETAPES_6, bilan(6)] },
];
export const TOUTES_LES_ETAPES: Etape[] = PALIERS.flatMap((p) => p.etapes);
export const etapeDe = (id: string) => TOUTES_LES_ETAPES.find((e) => e.id === id);
export const palierDe = (id: string) => PALIERS.find((p) => p.etapes.some((e) => e.id === id));

type Etoiles = Record<string, number>;
/** Un palier est ouvert si c'est le premier, ou si le bilan du palier d'avant est réussi (ou si le parent a tout ouvert). */
export const palierOuvert = (n: number, lecons: Etoiles, toutOuvert = false) => n === 1 || toutOuvert || (lecons[`p${n - 1}-bilan`] ?? 0) > 0;
/** Dans un palier ouvert, toutes les sections sont libres ; dans une section, une étape s'ouvre quand la précédente est faite. */
export function etapeOuverte(id: string, lecons: Etoiles, toutOuvert = false): boolean {
  const p = palierDe(id);
  const e = etapeDe(id);
  if (!p || !e || !palierOuvert(p.n, lecons, toutOuvert)) return false;
  if (toutOuvert || (lecons[id] ?? 0) > 0 || e.section === "bilan") return true;
  const memes = p.etapes.filter((x) => x.section === e.section);
  const i = memes.findIndex((x) => x.id === id);
  return i <= 0 || (lecons[memes[i - 1].id] ?? 0) > 0;
}
/** Points : 10 par étoile. Série : nombre de jours de suite joués jusqu'à aujourd'hui ou hier. */
export const points = (lecons: Etoiles) => TOUTES_LES_ETAPES.reduce((s, e) => s + (lecons[e.id] ?? 0), 0) * 10;
export function serie(jours: string[], aujourdhui = new Date()): number {
  const cle = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const d = new Date(aujourdhui);
  if (!jours.includes(cle(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (jours.includes(cle(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

/* ================= Badges ================= */
/**
 * Les badges de My English World. Un badge gagné est GARDÉ pour toujours : il est noté dans Progres.lecons sous la
 * clé « badge-<id> » (stockage.ts, enregistrerBadges), ce qui le fait voyager avec la sauvegarde par code.
 * POURQUOI le noter au lieu de le recalculer : la liste des jours joués ne garde que 60 jours, une série de
 * 30 jours finirait donc par disparaître. NE CHANGE PAS les identifiants (« mots-100 »…).
 */
export interface Badge { id: string; emoji: string; fr: string; es: string }
export const BADGES: Badge[] = [
  { id: "premier-pas", emoji: "👣", fr: "Première leçon terminée", es: "Primera lección terminada" },
  { id: "serie-3", emoji: "🔥", fr: "3 jours de suite", es: "3 días seguidos" },
  { id: "serie-7", emoji: "🔥", fr: "7 jours de suite", es: "7 días seguidos" },
  { id: "serie-30", emoji: "🌋", fr: "30 jours de suite", es: "30 días seguidos" },
  { id: "mots-100", emoji: "📗", fr: "100 mots appris", es: "100 palabras aprendidas" },
  { id: "mots-500", emoji: "📘", fr: "500 mots appris", es: "500 palabras aprendidas" },
  { id: "mots-1000", emoji: "📚", fr: "1 000 mots appris", es: "1000 palabras aprendidas" },
  { id: "grammaire-10", emoji: "🧩", fr: "10 leçons de grammaire", es: "10 lecciones de gramática" },
  { id: "grammaire-30", emoji: "🧠", fr: "30 leçons de grammaire", es: "30 lecciones de gramática" },
  { id: "ecoute-10", emoji: "🎧", fr: "10 conversations écoutées", es: "10 conversaciones escuchadas" },
  { id: "lecture-10", emoji: "📖", fr: "10 textes lus", es: "10 textos leídos" },
  { id: "parler-10", emoji: "🎙️", fr: "10 séries de phrases dites", es: "10 series de frases dichas" },
  { id: "sans-faute", emoji: "💎", fr: "Un bilan sans aucune faute", es: "Una prueba sin ningún fallo" },
  ...PALIERS.map((p) => ({ id: `palier-${p.n}`, emoji: "🏆", fr: `Palier ${p.nom} réussi`, es: `Nivel ${p.nom} superado` })),
];
/** La plus longue série de jours de suite parmi les jours gardés (AAAA-MM-JJ). */
export function meilleureSerie(jours: string[]): number {
  const t = [...new Set(jours)].sort().map((j) => Math.round(Date.UTC(Number(j.slice(0, 4)), Number(j.slice(5, 7)) - 1, Number(j.slice(8, 10))) / 86400000));
  let meilleure = 0;
  let n = 0;
  t.forEach((jour, i) => { n = i > 0 && jour === t[i - 1] + 1 ? n + 1 : 1; meilleure = Math.max(meilleure, n); });
  return meilleure;
}
/** Identifiants des badges mérités d'après les progrès (calcul pur, sans rien enregistrer). */
export function badgesMerites(lecons: Etoiles, jours: string[]): string[] {
  const faites = TOUTES_LES_ETAPES.filter((e) => (lecons[e.id] ?? 0) > 0);
  const n = (s: Section) => faites.filter((e) => e.section === s).length;
  const mots = faites.reduce((t, e) => t + (e.mots?.length ?? 0), 0);
  const serieMax = meilleureSerie(jours);
  const regles: [string, boolean][] = [
    ["premier-pas", faites.length > 0], ["serie-3", serieMax >= 3], ["serie-7", serieMax >= 7], ["serie-30", serieMax >= 30],
    ["mots-100", mots >= 100], ["mots-500", mots >= 500], ["mots-1000", mots >= 1000],
    ["grammaire-10", n("g") >= 10], ["grammaire-30", n("g") >= 30], ["ecoute-10", n("e") >= 10], ["lecture-10", n("l") >= 10], ["parler-10", n("s") >= 10],
    ["sans-faute", PALIERS.some((p) => lecons[`p${p.n}-bilan`] === 3)],
    ...PALIERS.map((p): [string, boolean] => [`palier-${p.n}`, (lecons[`p${p.n}-bilan`] ?? 0) > 0]),
  ];
  return regles.filter(([, ok]) => ok).map(([id]) => id);
}
/** Badges déjà gagnés (notés dans les progrès). */
export const badgesGagnes = (lecons: Etoiles) => BADGES.filter((b) => (lecons[`badge-${b.id}`] ?? 0) > 0).map((b) => b.id);
