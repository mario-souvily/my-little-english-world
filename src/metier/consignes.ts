/**
 * consignes.ts — Ce que l'appli dit pour guider l'enfant (consignes), en français puis peu à peu en anglais.
 *
 * PRINCIPE (validé par Mario le 15/12/2026) : les MOTS à apprendre restent en anglais (avec l'image et la
 * traduction française dite) ; les CONSIGNES (« touche le bon dessin »…) sont d'abord dites en français pour
 * que l'enfant comprenne ce qu'on attend d'elle, puis passent progressivement à l'anglais :
 *   - « fr »       : moins de 3 îles terminées → consigne en français seulement ;
 *   - « bilingue » : de 3 à 7 îles terminées   → français puis anglais (elle apprend la petite phrase) ;
 *   - « en »       : 8 îles terminées ou plus  → anglais seulement.
 * Une île est « terminée » quand toutes ses leçons ont au moins une étoile.
 * À l'écran : le titre reste en anglais ; une ligne en français s'affiche dessous tant que le mode n'est pas « en ».
 * LANGUE DE LA FAMILLE (ADR-035) : chaque consigne existe en français (`fr`) et en espagnol (`es`) ; le mode « fr »
 * signifie « dans la langue de la famille ». `en` est la petite phrase anglaise (enregistrée, scripts/voix).
 * Pour ajouter une consigne : ajoute-la dans CONSIGNES (fr, en, es), puis utilise morceauxConsigne / sousTitre.
 */
import { ILES } from "@/contenus/vocabulaire";
import type { Progres } from "@/donnees/stockage";
import { langueFamille } from "@/metier/langue";
import type { Langue } from "@/metier/voix";

export type ModeConsigne = "fr" | "bilingue" | "en";

export const SEUIL_BILINGUE = 3;
export const SEUIL_ANGLAIS = 8;

export function ilesTerminees(p: Progres | null): number {
  if (!p) return 0;
  return ILES.filter((i) => i.lecons.every((l) => (p.lecons[l.id] ?? 0) > 0)).length;
}

export function modeConsigne(p: Progres | null): ModeConsigne {
  const n = ilesTerminees(p);
  return n >= SEUIL_ANGLAIS ? "en" : n >= SEUIL_BILINGUE ? "bilingue" : "fr";
}

export const CONSIGNES = {
  quiJoue: { fr: "Qui joue ? Touche ton image.", en: "Who's playing?", es: "¿Quién juega? Toca tu dibujo." },
  meteo: { fr: "Quel temps fait-il aujourd'hui ? Touche le bon dessin.", en: "What's the weather like?", es: "¿Qué tiempo hace hoy? Toca el dibujo correcto." },
  carte: { fr: "Choisis une leçon. Touche le bouton qui saute.", en: "Where to?", es: "Elige una lección. Toca el botón que salta." },
  ami: { fr: "Choisis ton ami, puis sa couleur.", en: "Choose your friend!", es: "Elige a tu amigo y luego su color." },
  decouverte: { fr: "Écoute bien et répète le mot.", en: "Listen and say it!", es: "Escucha bien y repite la palabra." },
  suivant: { fr: "Touche la flèche verte pour le mot suivant.", en: "Next!", es: "Toca la flecha verde para la palabra siguiente." },
  jeu: { fr: "Écoute le mot, et touche le bon dessin.", en: "Listen and find the right picture.", es: "Escucha la palabra y toca el dibujo correcto." },
  rate: { fr: "Essaie encore !", en: "Try again!", es: "¡Inténtalo otra vez!" },
  bravo: { fr: "Bravo !", en: "Great job!", es: "¡Muy bien!" },
  revision: { fr: "On révise les mots que tu connais.", en: "Let's play again!", es: "Repasamos las palabras que ya sabes." },
  geste: { fr: "Fais le geste en disant le mot !", en: "Do the action and say it!", es: "¡Haz el gesto mientras dices la palabra!" },
  // Mini-jeux, maison, album (ADR-027)
  jeux: { fr: "Choisis un jeu !", en: "Let's play a game!", es: "¡Elige un juego!" },
  vraifaux: { fr: "Regarde le dessin et écoute le mot. Si c'est le bon mot, touche le pouce vert. Sinon, touche le pouce rouge.", en: "Look and listen. Yes or no?", es: "Mira el dibujo y escucha la palabra. Si es la palabra correcta, toca el pulgar verde. Si no, toca el pulgar rojo." },
  memory: { fr: "Retourne deux cartes pour trouver les deux mêmes dessins.", en: "Find the pairs!", es: "Da la vuelta a dos cartas para encontrar los dos dibujos iguales." },
  glisser: { fr: "Touche un mot pour l'écouter, puis glisse-le sur le bon dessin.", en: "Drag the word to the right picture.", es: "Toca una palabra para escucharla y arrástrala al dibujo correcto." },
  intrus: { fr: "Trois dessins vont ensemble. Touche celui qui ne va pas avec les autres.", en: "Which one is different?", es: "Tres dibujos van juntos. Toca el que no va con los demás." },
  maison: { fr: "Voici la maison de ton ami. Avec tes étoiles, offre-lui des cadeaux !", en: "Welcome home!", es: "Esta es la casa de tu amigo. ¡Con tus estrellas, hazle regalos!" },
  album: { fr: "Voici tes autocollants. Touche un dessin pour écouter le mot.", en: "Your stickers!", es: "Estos son tus cromos. Toca un dibujo para escuchar la palabra." },
  mesMots: { fr: "Voici les mots de ta famille. Écoute et répète.", en: "My family words!", es: "Estas son las palabras de tu familia. Escucha y repite." },
  duo: { fr: "On joue à deux, chacun son tour. Écoute le mot, et touche le bon dessin.", en: "Let's play together!", es: "Jugamos de dos en dos, por turnos. Escucha la palabra y toca el dibujo correcto." },
  pause: { fr: "Tu as bien travaillé ! C'est assez pour aujourd'hui. À demain !", en: "Well done! That's enough for today. See you tomorrow!", es: "¡Has trabajado muy bien! Ya es suficiente por hoy. ¡Hasta mañana!" },
  // Niveaux 3 et 4, micro, nouveaux jeux (ADR-033, ADR-034)
  dialogue: { fr: "Écoute bien Lily et Max. Touche la flèche verte pour la suite.", en: "Listen to Lily and Max.", es: "Escucha bien a Lily y a Max. Toca la flecha verde para seguir." },
  atoi: { fr: "À toi ! Écoute la question. Touche une réponse pour l'écouter, puis le bouton vert.", en: "Your turn!", es: "¡Te toca! Escucha la pregunta. Toca una respuesta para escucharla y luego el botón verde." },
  sons: { fr: "Écoute le mot. Par quelle lettre commence-t-il ? Touche la bonne lettre.", en: "What's the first letter?", es: "Escucha la palabra. ¿Por qué letra empieza? Toca la letra correcta." },
  tracer: { fr: "Suis la lettre avec ton doigt.", en: "Trace the letter.", es: "Sigue la letra con el dedo." },
  epeler: { fr: "Écoute le mot, puis touche les lettres dans l'ordre pour l'écrire.", en: "Spell the word.", es: "Escucha la palabra y toca las letras en orden para escribirla." },
  lire: { fr: "Lis le mot, et touche le bon dessin.", en: "Read and find.", es: "Lee la palabra y toca el dibujo correcto." },
  phrase: { fr: "Écoute la phrase, puis touche les mots dans l'ordre.", en: "Make the sentence.", es: "Escucha la frase y toca las palabras en orden." },
  micro: { fr: "Touche le micro, répète le mot, puis écoute-toi.", en: "Say it and listen!", es: "Toca el micro, repite la palabra y escúchate." },
  simon: { fr: "Écoute bien et fais ce que dit Simon. Puis touche le bouton vert.", en: "Simon says!", es: "Escucha bien y haz lo que dice Simón. Luego toca el botón verde." },
  simonPiege: { fr: "Attention ! Si tu n'entends pas « Simon says », ne bouge pas, et touche le bouton rouge.", en: "Listen carefully!", es: "¡Cuidado! Si no oyes «Simon says», no te muevas y toca el botón rojo." },
  bingo: { fr: "Écoute le mot, et touche-le sur ta grille. Trois dessins en ligne, et c'est gagné !", en: "Let's play bingo!", es: "Escucha la palabra y tócala en tu cartón. ¡Tres dibujos en línea y ganas!" },
  puzzle: { fr: "Touche deux morceaux pour les échanger, et refais le dessin.", en: "Make the picture!", es: "Toca dos piezas para cambiarlas y rehaz el dibujo." },
  coloriage: { fr: "Écoute, choisis la bonne couleur, et touche le dessin pour le colorier.", en: "Let's colour!", es: "Escucha, elige el color correcto y toca el dibujo para colorearlo." },
  grammaire: { fr: "Regarde le dessin. Touche les mots pour les écouter, choisis le bon, puis touche le bouton vert.", en: "Choose the right word.", es: "Mira el dibujo. Toca las palabras para escucharlas, elige la correcta y toca el botón verde." },
  modeles: { fr: "Écoute bien les deux phrases. Ensuite, c'est à toi !", en: "Listen!", es: "Escucha bien las dos frases. ¡Luego te toca a ti!" },
  choixColoriage: { fr: "Choisis un dessin à colorier.", en: "Choose a picture!", es: "Elige un dibujo para colorear." },
  // Entraînement libre, bilan de fin de niveau, mémo (ADR-041)
  entrainement: { fr: "Choisis ce que tu veux travailler.", en: "Training time!", es: "Elige lo que quieres practicar." },
  bilan: { fr: "C'est le bilan du niveau : dix questions. Écoute bien, et fais de ton mieux !", en: "Level test! Do your best!", es: "Es la prueba del nivel: diez preguntas. ¡Escucha bien y hazlo lo mejor que puedas!" },
  bilanRate: { fr: "Tu y es presque ! Entraîne-toi encore un peu, puis réessaie.", en: "Almost! Train a little, then try again.", es: "¡Casi lo tienes! Practica un poco más y vuelve a intentarlo." },
  memo: { fr: "Voici ton mémo. Touche un mot pour l'écouter.", en: "My memo!", es: "Este es tu memo. Toca una palabra para escucharla." },
  karaoke: { fr: "Chante avec la musique ! Les paroles s'allument.", en: "Sing along!", es: "¡Canta con la música! La letra se ilumina." },
} as const;
export type CleConsigne = keyof typeof CONSIGNES;

/** Morceaux à dire (voix.ts, direSuite) pour une consigne, selon le mode. */
export function morceauxConsigne(cle: CleConsigne, mode: ModeConsigne): [string, Langue][] {
  const c = CONSIGNES[cle];
  const langue = langueFamille(); // français ou espagnol (langue.ts) : la langue « maternelle » des consignes
  if (mode === "fr") return [[c[langue], langue]];
  if (mode === "bilingue") return [[c[langue], langue], [c.en, "en"]];
  return [[c.en, "en"]];
}

/** Ligne dans la langue de la famille à afficher sous un titre anglais (rien en mode « en »). */
/** PIÈGE : dans un écran affiché dès l'ouverture de la page, passe `langue` (useLangue) : sinon le premier rendu
 *  (français, fait à l'export) et celui du navigateur (espagnol) diffèrent et React signale une erreur. */
export const sousTitre = (cle: CleConsigne, mode: ModeConsigne, langue: "fr" | "es" = langueFamille()) => (mode === "en" ? null : CONSIGNES[cle][langue]);
