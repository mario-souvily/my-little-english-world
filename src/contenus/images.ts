/**
 * images.ts — L'image de chaque mot, par mot anglais (tel qu'écrit dans contenus/vocabulaire-decouverte.json).
 *
 * Trois sortes d'images (voir ImageMot.tsx) :
 * - "couleur" : une grosse tache de la couleur ;
 * - "chiffre" : le chiffre et autant de points à compter ;
 * - "emoji"   : un emoji (police du système : Noto sur Android, Segoe sur Windows ; aucun fichier à télécharger).
 * Les 9 animaux des compagnons sont dessinés avec Compagnon.tsx pour rester cohérents avec l'écran de choix.
 * PIÈGE : un mot ajouté au vocabulaire sans image ici s'affiche avec ⭐ (voir imageDe) — ajoute-le.
 */
import type { CleAnimal } from "@/metier/compagnons";

export type Image =
  | { type: "emoji"; valeur: string }
  | { type: "couleur"; valeur: string }
  | { type: "chiffre"; valeur: number }
  | { type: "animal"; valeur: CleAnimal; couleur: string };

const COULEURS_MOTS: Record<string, string> = {
  pink: "#F58FB5", purple: "#A77BE0", green: "#3FAE6E", blue: "#4A90E2", yellow: "#F5C842", red: "#E53935",
  orange: "#F5892A", white: "#FFFFFF", black: "#222222", brown: "#8B5A2B", grey: "#9E9E9E",
};
const CHIFFRES: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
const ANIMAUX_DESSINES: Record<string, [CleAnimal, string]> = {
  cat: ["cat", "#F5A65B"], dog: ["dog", "#D9A066"], rabbit: ["rabbit", "#C9C9D6"], unicorn: ["unicorn", "#F6F0FF"],
  wolf: ["wolf", "#8C96A6"], fish: ["fish", "#F5892A"], bee: ["bee", "#F5C842"], butterfly: ["butterfly", "#A77BE0"], turtle: ["turtle", "#5CC08A"],
};
const EMOJIS: Record<string, string> = {
  "Hello!": "👋", "Goodbye!": "🚶‍♀️🚪", Please: "🙏", "Thank you!": "💐", "You're welcome!": "😊", Yes: "👍", No: "👎",
  Sorry: "🙇", "Good morning!": "🌅", "Good night!": "🛌💤",
  "My name is…": "🙋", "What's your name?": "❓🙂", "I am four.": "4️⃣", "How old are you?": "🎂", "How are you?": "🤗", "I'm fine!": "😄",
  bird: "🐦", horse: "🐴", cow: "🐮", duck: "🦆", mouse: "🐭",
  bread: "🍞", water: "💧", milk: "🥛", apple: "🍎", banana: "🍌", cheese: "🧀", egg: "🥚", cake: "🎂", spoon: "🥄",
  fork: "🍴", knife: "🔪", plate: "🍽️", cup: "☕", glass: "🥤", bowl: "🥣", breakfast: "🥐", lunch: "🥪", dinner: "🍝",
  house: "🏠", door: "🚪", window: "🪟", table: "🪑🟫", chair: "🪑", bed: "🛏️", lamp: "💡", bath: "🛁", toothbrush: "🪥",
  towel: "🧺", key: "🔑", clock: "🕰️",
  bag: "🎒", ball: "⚽", book: "📖", doll: "🪆", pencil: "✏️", "teddy bear": "🧸", car: "🚗", phone: "📱", box: "📦",
  hat: "🎩", shoes: "👟", coat: "🧥",
  head: "🙂", eyes: "👀", nose: "👃", mouth: "👄", ears: "👂", hair: "💇", hands: "🙌", fingers: "🖐️", arms: "💪",
  legs: "🦵", feet: "🦶", tummy: "🤰",
  mummy: "👩", daddy: "👨", sister: "👧", brother: "👦", baby: "👶", grandma: "👵", grandpa: "👴", family: "👨‍👩‍👧‍👧", friend: "🧑‍🤝‍🧑",
  day: "🏙️", night: "🌃", morning: "🌄", sun: "☀️", moon: "🌙", star: "⭐", today: "📅", tomorrow: "➡️📅", yesterday: "⬅️📅",
  sunny: "☀️", rainy: "🌧️", cloudy: "☁️", snowy: "❄️", windy: "🌬️", hot: "🥵", cold: "🥶", rainbow: "🌈",
  happy: "😀", sad: "😢", angry: "😠", scared: "😱", tired: "😴", hungry: "🍽️😋", thirsty: "🥤😮",
  eat: "😋🍎", drink: "🥤", sleep: "😴", play: "🧩", "wash my hands": "🧼🙌", "brush my teeth": "🪥😁", "go to school": "🏫",
  run: "🏃", jump: "🤸", sing: "🎤",
};

export function imageDe(en: string): Image {
  const cle = en; // les clés sont écrites exactement comme dans le vocabulaire
  if (cle in COULEURS_MOTS) return { type: "couleur", valeur: COULEURS_MOTS[cle] };
  if (cle in CHIFFRES) return { type: "chiffre", valeur: CHIFFRES[cle] };
  if (cle in ANIMAUX_DESSINES) return { type: "animal", valeur: ANIMAUX_DESSINES[cle][0], couleur: ANIMAUX_DESSINES[cle][1] };
  return { type: "emoji", valeur: EMOJIS[cle] ?? "⭐" };
}

/** Pour les tests : les mots du vocabulaire qui n'ont pas d'image. */
export const aUneImage = (en: string) => en in COULEURS_MOTS || en in CHIFFRES || en in ANIMAUX_DESSINES || en in EMOJIS;
