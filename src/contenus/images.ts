/**
 * images.ts — L'image de chaque mot, par mot anglais (tel qu'écrit dans contenus/vocabulaire-decouverte.json).
 *
 * Sortes d'images (voir ImageMot.tsx) :
 * - "fichier" : image 3D réaliste (Fluent Emoji 3D, MIT) dans public/images/mots/, PRIORITAIRE ; elle est
 *   fabriquée à partir de l'emoji choisi ci-dessous (scripts/images/generer_images.py, ADR-009) ;
 * - "couleur" : une grosse tache de la couleur ;
 * - "chiffre" : le chiffre et autant de points à compter ;
 * - "emoji"   : secours si l'image 3D manque : un emoji (police du système : Noto sur Android, Segoe sur Windows ; aucun fichier à télécharger).
 * Les 9 animaux des compagnons sont dessinés avec Compagnon.tsx pour rester cohérents avec l'écran de choix.
 * PIÈGE : un même mot anglais dans deux catégories (orange) : ajoute son image dans PAR_CATEGORIE.
 * PIÈGE : un mot ajouté au vocabulaire sans image ici s'affiche avec ⭐ (voir imageDe) — ajoute-le.
 */
import type { CleAnimal } from "@/metier/compagnons";
import { IMAGES_3D } from "@/contenus/images-3d";
import niveau1 from "../../contenus/vocabulaire-decouverte.json";
import niveau2 from "../../contenus/niveau-2-phrases.json";
import saisons from "../../contenus/iles-de-saison.json";

export type Image =
  | { type: "fichier"; valeur: string; /** phrase : montrée comme une scène jouée par le compagnon (Scene.tsx, ADR-029) */ scene?: boolean; /** scène entièrement dessinée (Scene.tsx, ADR-040) : Hello!, Bye-bye!, Goodbye! */ tableau?: "hello" | "byebye" | "goodbye" }
  | { type: "emoji"; valeur: string }
  | { type: "couleur"; valeur: string }
  | { type: "chiffre"; valeur: number }
  | { type: "animal"; valeur: CleAnimal; couleur: string }
  /** formes géométriques, dessinées (ImageMot.tsx) */
  | { type: "forme"; valeur: string }
  /** jour de la semaine : une semaine de 7 cases, la bonne allumée (1 = lundi) */
  | { type: "jour"; valeur: number }
  /** lettre de l'alphabet avec l'image de son mot exemple (« A is for apple ») */
  | { type: "lettre"; valeur: string; exemple: Image };

/**
 * Champ `image` des fichiers contenus/*.json (mots ajoutés depuis le 26/12/2026, ADR-032) : « catégorie|mot » → spécification.
 *   "🏫"                    un emoji (ou plusieurs, côte à côte) : converti en image par scripts/images/generer_images.py
 *   "ON:🐈|🪑" (UNDER:, IN:) le premier dessin posé sur / sous / dans le second (même script)
 *   "FORME:circle"          forme dessinée ; "JOUR:1" lundi ; "LETTRE:A|fruits|apple" lettre + image d'un mot existant ;
 *   "LETTRE:Q|👸"           lettre + emoji converti en image.
 * Les mots plus anciens n'ont pas ce champ : leur emoji est dans EMOJIS ci-dessous.
 */
const SPECS: Record<string, string> = {};
for (const fichier of [niveau1, niveau2, saisons] as { categories: { cle: string; mots: { en: string; image?: string }[] }[] }[])
  for (const c of fichier.categories) for (const m of c.mots) if (m.image) SPECS[`${c.cle}|${m.en}`] = m.image;

export const COULEURS_MOTS: Record<string, string> = {
  pink: "#F58FB5", purple: "#A77BE0", green: "#3FAE6E", blue: "#4A90E2", yellow: "#F5C842", red: "#E53935",
  orange: "#F5892A", white: "#FFFFFF", black: "#222222", brown: "#8B5A2B", grey: "#9E9E9E",
};
const CHIFFRES: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20,
};
const ANIMAUX_DESSINES: Record<string, [CleAnimal, string]> = {
  cat: ["cat", "#F5A65B"], dog: ["dog", "#D9A066"], rabbit: ["rabbit", "#C9C9D6"], unicorn: ["unicorn", "#F6F0FF"],
  wolf: ["wolf", "#8C96A6"], fish: ["fish", "#F5892A"], bee: ["bee", "#F5C842"], butterfly: ["butterfly", "#A77BE0"], turtle: ["turtle", "#5CC08A"],
};
const EMOJIS: Record<string, string> = {
  "Hello!": "😀👋", "Goodbye!": "🚪🌙", "Bye-bye!": "🚌👋", Please: "🤲🍪", "Thank you!": "🎁😊", "You're welcome!": "😊👍", Yes: "👍", No: "👎",
  Sorry: "😔", "Good morning!": "🌅🥱", "Good night!": "🛌💤",
  "My name is…": "🙋", "What's your name?": "❓🙂", "I am four.": "🎂4️⃣", "How old are you?": "🎂❓", "How are you?": "🙂❓", "I'm fine!": "😄",
  bird: "🐦", horse: "🐎", cow: "🐄", duck: "🦆", mouse: "🐁", hamster: "🐹", parrot: "🦜",
  pig: "🐖", sheep: "🐑", hen: "🐔", goat: "🐐", donkey: "🫏", rooster: "🐓",
  lion: "🦁", tiger: "🐅", elephant: "🐘", giraffe: "🦒", monkey: "🐒", bear: "🐻", zebra: "🦓", crocodile: "🐊", snake: "🐍",
  dolphin: "🐬", whale: "🐳", shark: "🦈", octopus: "🐙", crab: "🦀", penguin: "🐧", seal: "🦭",
  ladybird: "🐞", snail: "🐌", spider: "🕷️", ant: "🐜", frog: "🐸", worm: "🪱",
  bread: "🍞", water: "💧", milk: "🐄🥛", apple: "🍎", banana: "🍌", cheese: "🧀", egg: "🥚", cake: "🎂", spoon: "🥄",
  fork: "🍴", knife: "🔪", plate: "🍽️", cup: "☕", glass: "🥛", bowl: "🥣", breakfast: "🥐", lunch: "☀️🍽️", dinner: "🌙🍽️",
  house: "🏠", door: "🚪", window: "🪟", sofa: "🛋️", chair: "🪑", bed: "🛏️", lamp: "💡", bath: "🛁", toothbrush: "🪥",
  television: "📺", key: "🔑", clock: "🕰️",
  bag: "🎒", ball: "⚽", book: "📖", doll: "🪆", pencil: "✏️", "teddy bear": "🧸", car: "🚗", phone: "📱", box: "📦",
  hat: "🎩", shoes: "👟", coat: "🧥",
  head: "🙂", eyes: "👀", nose: "👃", mouth: "👄", ears: "👂", hair: "💇", hands: "🙌", fingers: "🖐️", arms: "💪",
  legs: "🦵", feet: "🦶", teeth: "🦷",
  mummy: "👩", daddy: "👨", sister: "👧", brother: "👦", baby: "👶", grandma: "👵", grandpa: "👴", family: "👩👨👧👧", friend: "🫂",
  day: "🌞", night: "🌃", morning: "🌄", sun: "☀️", moon: "🌙", star: "⭐", today: "📅", tomorrow: "➡️📅", yesterday: "⬅️📅",
  sunny: "☀️", rainy: "🌧️", cloudy: "☁️", snowy: "❄️", windy: "🌬️", hot: "🥵", cold: "🥶", rainbow: "🌈",
  happy: "😀", sad: "😢", angry: "😠", scared: "😱", tired: "🥱", hungry: "🍽️😋", thirsty: "🥤😮",
  eat: "😋🍎", drink: "🥤", sleep: "😴", play: "⚽🧸", "wash my hands": "🧼🙌", "brush my teeth": "🪥😁", "go to school": "🏫",
  run: "🏃", jump: "🤸", sing: "🎤",
  pear: "🍐", strawberry: "🍓", grapes: "🍇", cherry: "🍒", lemon: "🍋", pineapple: "🍍", watermelon: "🍉", peach: "🍑", kiwi: "🥝",
  carrot: "🥕", tomato: "🍅", potato: "🥔", cucumber: "🥒", broccoli: "🥦", corn: "🌽", peas: "🫛", onion: "🧅", lettuce: "🥬",
  pepper: "🫑", mushroom: "🍄", pumpkin: "🎃",
  butter: "🧈", rice: "🍚", pasta: "🍝", meat: "🥩", chicken: "🍗", soup: "🍲", pizza: "🍕", sandwich: "🥪", chips: "🍟",
  juice: "🧃", tea: "🍵", biscuit: "🍪", chocolate: "🍫", "ice cream": "🍦", sweets: "🍬", honey: "🍯",
  "T-shirt": "👕", trousers: "👖", dress: "👗", socks: "🧦", scarf: "🧣", gloves: "🧤", boots: "👢",
  // Mots des contes lus par de vraies voix (contes-audio.ts, ADR-019) : image emoji, sans catégorie
  straw: "🌾", sticks: "🌿", bricks: "🧱", bridge: "🌉", troll: "🧌", fair: "🎡", churn: "🛢️", wool: "🧶", bush: "🌳", penny: "🪙", bags: "👜", buns: "🥯", frost: "❄️", squirrel: "🐿️", ship: "🚢", sea: "🌊", pie: "🥧", plum: "🍑", king: "👑", dish: "🍽️", hill: "⛰️", nut: "🥜", tree: "🌳", mill: "🌾", fiddle: "🎻", children: "🧒", boy: "👦", hedgehog: "🦔", shop: "🏪", tailor: "🧵", scissors: "✂️",
  // Noël (chansons de Noël, ADR-025)
  sleigh: "🛷", snow: "❄️", bells: "🔔", fire: "🔥", music: "🎶", hay: "🌾",
  bus: "🚌", train: "🚆", plane: "✈️", boat: "⛵", bike: "🚲", tractor: "🚜", "fire engine": "🚒", helicopter: "🚁", rocket: "🚀",
};

/** Mots écrits pareil dans deux catégories (ex. « orange », la couleur et le fruit) : image selon la catégorie. */
const PAR_CATEGORIE: Record<string, Record<string, string>> = {
  fruits: { orange: "🍊" },
};

/**
 * Les « petites phrases » (Hello!, Thank you!, What's your name?…) n'ont pas d'objet à montrer : elles sont jouées
 * par le compagnon de l'enfant, qui « dit » le pictogramme dans une bulle (choix « 5B », ADR-029).
 */
const CATEGORIES_PHRASES = ["politesse", "politesse2", "presentation"];
/**
 * Les trois saluts ont chacun leur TABLEAU dessiné (Scene.tsx, ADR-040) : leurs pictogrammes se ressemblaient trop.
 * Le pictogramme (EMOJIS) reste l'image de secours, et il est différent pour chacun : visage et main, bus, porte et lune.
 */
const TABLEAUX: Record<string, "hello" | "byebye" | "goodbye"> = { "Hello!": "hello", "Bye-bye!": "byebye", "Goodbye!": "goodbye" };
const estPhrase = (en: string, categorie?: string) => (!!categorie && CATEGORIES_PHRASES.includes(categorie)) || en === "Good morning!" || en === "Good night!";

/** La spécification d'image écrite dans le JSON (champ `image`), ou undefined : pour scripts/images/lister-emojis.ts. */
export const specDe = (categorie: string, en: string): string | undefined => SPECS[`${categorie}|${en}`];

/** `avec3d = false` : l'image « source » (emoji ou dessin), utilisée par scripts/images/lister-emojis.ts. */
export function imageDe(en: string, categorie?: string, avec3d = true): Image {
  const cle = en; // les clés sont écrites exactement comme dans le vocabulaire
  const base = `${process.env.NEXT_PUBLIC_BASE ?? ""}/images/mots/`;
  const spec = categorie ? SPECS[`${categorie}|${cle}`] : undefined;
  if (spec?.startsWith("FORME:")) return { type: "forme", valeur: spec.slice(6) };
  if (spec?.startsWith("JOUR:")) return { type: "jour", valeur: Number(spec.slice(5)) };
  if (spec?.startsWith("LETTRE:")) {
    const [lettre, a, b] = spec.slice(7).split("|");
    const f = avec3d ? IMAGES_3D[`${categorie}|${cle}`] : undefined;
    const exemple: Image = b ? imageDe(b, a, avec3d) : f ? { type: "fichier", valeur: base + f } : { type: "emoji", valeur: a };
    return { type: "lettre", valeur: lettre, exemple };
  }
  if (spec) {
    const f = avec3d ? IMAGES_3D[`${categorie}|${cle}`] : undefined;
    return f ? { type: "fichier", valeur: base + f } : { type: "emoji", valeur: spec };
  }
  if (cle in COULEURS_MOTS && categorie !== "fruits") return { type: "couleur", valeur: COULEURS_MOTS[cle] };
  if (cle in CHIFFRES) return { type: "chiffre", valeur: CHIFFRES[cle] };
  // Image 3D réaliste fabriquée par scripts/images/generer_images.py (ADR-009), si elle existe.
  const fichier = categorie && avec3d ? IMAGES_3D[`${categorie}|${cle}`] : undefined;
  if (fichier) return { type: "fichier", valeur: `${process.env.NEXT_PUBLIC_BASE ?? ""}/images/mots/${fichier}`, ...(estPhrase(cle, categorie) ? { scene: true, ...(TABLEAUX[cle] ? { tableau: TABLEAUX[cle] } : {}) } : {}) };
  const special = categorie ? PAR_CATEGORIE[categorie]?.[cle] : undefined;
  if (special) return { type: "emoji", valeur: special };
  if (cle in ANIMAUX_DESSINES) return { type: "animal", valeur: ANIMAUX_DESSINES[cle][0], couleur: ANIMAUX_DESSINES[cle][1] };
  return { type: "emoji", valeur: EMOJIS[cle] ?? "⭐" };
}

/** Pour les tests : les mots du vocabulaire qui n'ont pas d'image. */
export const aUneImage = (en: string, categorie?: string) => en in COULEURS_MOTS || en in CHIFFRES || en in ANIMAUX_DESSINES || en in EMOJIS || (!!categorie && `${categorie}|${en}` in SPECS);
