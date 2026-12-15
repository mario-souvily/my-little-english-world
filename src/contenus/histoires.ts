/**
 * histoires.ts — Histoires et comptines (ADR-015).
 *
 * POURQUOI : chansons, comptines et histoires sont un pilier de l'apprentissage d'une langue entre 3 et 7 ans
 * (recommandations maternelle 2019, ADR-014). L'appli n'en avait pas.
 * DEUX SORTES :
 * - « histoire » : histoire ORIGINALE écrite pour l'appli, racontée en français, avec les mots anglais déjà
 *   appris glissés dedans (« histoire sandwich ») ; à chaque page, l'enfant peut dire le mot au micro ;
 * - « comptine » : comptine anglaise traditionnelle du DOMAINE PUBLIC (textes de 1744, 1805 et 1806), dite
 *   ligne par ligne. La voix du téléphone ne sait pas chanter : pour deux d'entre elles, l'air (domaine public,
 *   « Ah ! vous dirai-je, maman ») est joué en notes avant chaque ligne.
 * RÈGLES : n'ajoute QUE des textes du domaine public (avant 1929, date sûre) ou écrits par nous ; jamais de
 * chanson récente ni de personnage existant. Chaque image citée doit exister (« mot », « catégorie » du vocabulaire).
 * Une page = images + morceaux dits dans l'ordre (voix.ts) + texte affiché + mot à dire au micro (facultatif).
 */
import type { Langue } from "@/metier/voix";

export interface PageHistoire {
  images: [string, string][]; // [mot anglais, catégorie]
  morceaux: [string, Langue][];
  affiche: string;
  dire?: string; // mot à répéter au micro
  notes?: [number, number][]; // air joué avant la voix
}
export interface Histoire {
  id: string;
  sorte: "histoire" | "comptine";
  titreEn: string;
  titreFr: string;
  emoji: string;
  pages: PageHistoire[];
}

const fr = (t: string): [string, Langue] => [t, "fr"];
const en = (t: string): [string, Langue] => [t, "en"];

// Notes de la gamme de do (Hz) pour les airs.
const C = 261.63, D = 293.66, E = 329.63, F = 349.23, G = 392.0, A = 440.0;
const air = (hauteurs: number[]): [number, number][] => hauteurs.map((h, i) => [h, i === hauteurs.length - 1 ? 0.7 : 0.38]);
const AIR1 = air([C, C, G, G, A, A, G]);
const AIR2 = air([F, F, E, E, D, D, C]);
const AIR3 = air([G, G, F, F, E, E, D]);
const TOC: [number, number][] = [[196, 0.2], [196, 0.2], [262, 0.3]];

export const HISTOIRES: Histoire[] = [
  {
    id: "hello-cat", sorte: "histoire", titreEn: "Hello, cat!", titreFr: "Bonjour, petit chat !", emoji: "🐱",
    pages: [
      { images: [["cat", "animaux"]], morceaux: [fr("C'est l'histoire d'un petit chat. En anglais, un chat, c'est"), en("a cat.")], affiche: "Un petit chat : a cat.", dire: "cat" },
      { images: [["Hello!", "politesse"]], morceaux: [fr("Le matin, le petit chat dit bonjour à tout le monde :"), en("Hello!")], affiche: "Il dit bonjour : Hello!", dire: "Hello!" },
      { images: [["dog", "animaux"]], morceaux: [fr("Il rencontre un chien. Un chien, c'est"), en("a dog."), fr("Le chien dit aussi :"), en("Hello!")], affiche: "Un chien : a dog.", dire: "dog" },
      { images: [["ball", "objets"]], morceaux: [fr("Le chien demande : tu veux jouer au ballon ? Le petit chat répond oui :"), en("Yes!")], affiche: "Oui : Yes!", dire: "Yes" },
      { images: [["Thank you!", "politesse"]], morceaux: [fr("Ils jouent ensemble. Puis le petit chat dit merci :"), en("Thank you!")], affiche: "Merci : Thank you!", dire: "Thank you!" },
      { images: [["Bye-bye!", "politesse"]], morceaux: [fr("Le soir, il faut rentrer. Les deux amis se disent au revoir :"), en("Bye-bye!")], affiche: "Au revoir : Bye-bye!", dire: "Bye-bye!" },
    ],
  },
  {
    id: "red-apple", sorte: "histoire", titreEn: "The red apple", titreFr: "La pomme rouge", emoji: "🍎",
    pages: [
      { images: [["apple", "fruits"]], morceaux: [fr("Dans le jardin, il y a une pomme. Une pomme, c'est"), en("an apple.")], affiche: "Une pomme : an apple.", dire: "apple" },
      { images: [["red", "couleurs"], ["apple", "fruits"]], morceaux: [fr("La pomme est rouge. Rouge, c'est"), en("red."), fr("Une pomme rouge :"), en("a red apple.")], affiche: "Rouge : red.", dire: "red" },
      { images: [["banana", "fruits"], ["yellow", "couleurs"]], morceaux: [fr("À côté, il y a une banane :"), en("a banana."), fr("Elle est jaune :"), en("yellow.")], affiche: "Une banane jaune : a yellow banana.", dire: "banana" },
      { images: [["three", "chiffres"]], morceaux: [fr("Combien de fruits ? On compte :"), en("One, two, three!")], affiche: "One, two, three!", dire: "three" },
      { images: [["rabbit", "animaux"]], morceaux: [fr("Un lapin arrive. Il a très faim ! Un lapin, c'est"), en("a rabbit.")], affiche: "Un lapin : a rabbit.", dire: "rabbit" },
      { images: [["apple", "fruits"], ["Thank you!", "politesse"]], morceaux: [fr("Le lapin croque la pomme, et il dit :"), en("Thank you!")], affiche: "Merci : Thank you!", dire: "Thank you!" },
    ],
  },
  {
    id: "little-bear", sorte: "histoire", titreEn: "Bedtime, little bear", titreFr: "Au lit, petit ours", emoji: "🐻",
    pages: [
      { images: [["bear", "sauvages"]], morceaux: [fr("C'est la nuit. Un petit ours a sommeil. Un ours, c'est"), en("a bear.")], affiche: "Un ours : a bear.", dire: "bear" },
      { images: [["moon", "temps"]], morceaux: [fr("Dans le ciel, il voit la lune :"), en("the moon.")], affiche: "La lune : the moon.", dire: "moon" },
      { images: [["star", "temps"]], morceaux: [fr("Et une étoile qui brille :"), en("a star.")], affiche: "Une étoile : a star.", dire: "star" },
      { images: [["bed", "maison"]], morceaux: [fr("Le petit ours monte dans son lit :"), en("his bed.")], affiche: "Le lit : the bed.", dire: "bed" },
      { images: [["mummy", "famille"]], morceaux: [fr("Sa maman lui fait un bisou. Maman, c'est"), en("mummy.")], affiche: "Maman : mummy.", dire: "mummy" },
      { images: [["Good night!", "temps"]], morceaux: [fr("Et elle lui dit bonne nuit :"), en("Good night!")], affiche: "Bonne nuit : Good night!", dire: "Good night!" },
    ],
  },
  {
    id: "twinkle", sorte: "comptine", titreEn: "Twinkle, twinkle, little star", titreFr: "Brille, petite étoile", emoji: "⭐",
    pages: [
      { images: [["star", "temps"]], morceaux: [fr("Voici une comptine anglaise très connue. Elle parle d'une petite étoile qui brille dans le ciel. Écoute l'air, puis les mots.")], affiche: "Une comptine sur une petite étoile." },
      { images: [["star", "temps"]], notes: AIR1, morceaux: [en("Twinkle, twinkle, little star,")], affiche: "Twinkle, twinkle, little star," },
      { images: [["star", "temps"]], notes: AIR2, morceaux: [en("How I wonder what you are!")], affiche: "How I wonder what you are!" },
      { images: [["night", "temps"]], notes: AIR3, morceaux: [en("Up above the world so high,")], affiche: "Up above the world so high," },
      { images: [["star", "temps"], ["night", "temps"]], notes: AIR3, morceaux: [en("Like a diamond in the sky.")], affiche: "Like a diamond in the sky." },
      { images: [["star", "temps"]], notes: AIR1, morceaux: [en("Twinkle, twinkle, little star,")], affiche: "Twinkle, twinkle, little star," },
      { images: [["star", "temps"]], notes: AIR2, morceaux: [en("How I wonder what you are!")], affiche: "How I wonder what you are!", dire: "star" },
    ],
  },
  {
    id: "black-sheep", sorte: "comptine", titreEn: "Baa, baa, black sheep", titreFr: "Bêê, bêê, mouton noir", emoji: "🐑",
    pages: [
      { images: [["sheep", "ferme"], ["black", "couleurs"]], morceaux: [fr("Voici la comptine du mouton noir. On lui demande s'il a de la laine. Il répond : oui, trois sacs pleins !")], affiche: "La comptine du mouton noir." },
      { images: [["sheep", "ferme"], ["black", "couleurs"]], notes: air([C, C, G, G]), morceaux: [en("Baa, baa, black sheep,")], affiche: "Baa, baa, black sheep," },
      { images: [["sheep", "ferme"]], notes: air([A, A, A, A, G]), morceaux: [en("Have you any wool?")], affiche: "Have you any wool?" },
      { images: [["Yes", "politesse"]], notes: air([F, F, E, E]), morceaux: [en("Yes sir, yes sir,")], affiche: "Yes sir, yes sir," },
      { images: [["three", "chiffres"], ["bag", "objets"]], notes: air([D, D, C]), morceaux: [en("Three bags full;")], affiche: "Three bags full;" },
      { images: [["one", "chiffres"], ["daddy", "famille"]], notes: air([G, G, G, F, F]), morceaux: [en("One for the master,")], affiche: "One for the master," },
      { images: [["one", "chiffres"], ["mummy", "famille"]], notes: air([E, E, E, D]), morceaux: [en("And one for the dame,")], affiche: "And one for the dame," },
      { images: [["one", "chiffres"], ["brother", "famille"]], notes: air([G, G, G, F, F, F]), morceaux: [en("And one for the little boy")], affiche: "And one for the little boy" },
      { images: [["house", "maison"]], notes: air([E, E, D, C]), morceaux: [en("Who lives down the lane.")], affiche: "Who lives down the lane.", dire: "sheep" },
    ],
  },
  {
    id: "one-two", sorte: "comptine", titreEn: "One, two, buckle my shoe", titreFr: "Un, deux, je mets ma chaussure", emoji: "👟",
    pages: [
      { images: [["one", "chiffres"], ["two", "chiffres"]], morceaux: [fr("Voici une comptine pour compter jusqu'à dix. Tape dans tes mains en même temps !")], affiche: "Une comptine pour compter jusqu'à dix." },
      { images: [["two", "chiffres"], ["shoes", "vetements"]], notes: TOC, morceaux: [en("One, two, buckle my shoe;")], affiche: "One, two, buckle my shoe;", dire: "two" },
      { images: [["four", "chiffres"], ["door", "maison"]], notes: TOC, morceaux: [en("Three, four, knock at the door;")], affiche: "Three, four, knock at the door;", dire: "four" },
      { images: [["six", "chiffres"]], notes: TOC, morceaux: [en("Five, six, pick up sticks;")], affiche: "Five, six, pick up sticks;", dire: "six" },
      { images: [["eight", "chiffres"]], notes: TOC, morceaux: [en("Seven, eight, lay them straight;")], affiche: "Seven, eight, lay them straight;", dire: "eight" },
      { images: [["ten", "chiffres"], ["hen", "ferme"]], notes: TOC, morceaux: [en("Nine, ten, a big fat hen.")], affiche: "Nine, ten, a big fat hen.", dire: "ten" },
    ],
  },
];

export const histoireDe = (id: string) => HISTOIRES.find((h) => h.id === id);
