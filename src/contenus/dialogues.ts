/**
 * dialogues.ts — Niveau 3 « Let's talk! » : de courts dialogues entre deux amis, Lily la chatte et Max le chien,
 * puis « À toi » : une question est posée à l'enfant, qui choisit la bonne réponse (ADR-033).
 *
 * Textes ORIGINAUX écrits pour l'appli (aucun personnage existant), avec les mots et les phrases des niveaux 1 et 2.
 * Un dialogue = une leçon du parcours (identifiant « dialogue-<id> », NE LE CHANGE PAS : il sert dans les progrès).
 * ÉCRITURE : une réplique = "qui|anglais|français|espagnol" (qui = L pour Lily, M pour Max).
 * QUESTIONS :
 *   - `choix` : la PREMIÈRE réponse est la bonne (elles sont mélangées à l'écran) ; `image` = [mot, catégorie] du
 *     vocabulaire, pour que l'enfant qui ne lit pas reconnaisse la réponse ;
 *   - `montre` : image affichée avec la question (« What colour is it? ») ;
 *   - `libre: true` : question personnelle (« Do you like chocolate? ») : toutes les réponses sont justes.
 * RÈGLES : pas de prénom d'enfant (la voix enregistrée ne peut pas le dire), 7 répliques au plus, phrases de 6 mots au plus.
 * VOIX : toutes les phrases anglaises d'ici sont enregistrées (scripts/voix) : après une modification, refais les voix.
 */
export interface Replique {
  qui: "lily" | "max";
  en: string;
  fr: string;
  es: string;
}
export interface Choix {
  en: string;
  image?: [string, string];
}
export interface QuestionDialogue {
  en: string;
  fr: string;
  es: string;
  choix: Choix[];
  montre?: [string, string];
  libre?: boolean;
}
export interface Dialogue {
  id: string;
  titreEn: string;
  titreFr: string;
  titreEs: string;
  emoji: string;
  repliques: Replique[];
  questions: QuestionDialogue[];
}

const r = (lignes: string[]): Replique[] =>
  lignes.map((l) => {
    const [qui, en, fr, es] = l.split("|");
    return { qui: qui === "L" ? "lily" : "max", en, fr, es };
  });
const q = (texte: string, choix: Choix[], plus: Partial<QuestionDialogue> = {}): QuestionDialogue => {
  const [en, fr, es] = texte.split("|");
  return { en, fr, es, choix, ...plus };
};
const c = (en: string, mot?: string, cat?: string): Choix => (mot && cat ? { en, image: [mot, cat] } : { en });

export const DIALOGUES: Dialogue[] = [
  {
    id: "bonjour", titreEn: "Hello!", titreFr: "Se dire bonjour", titreEs: "Saludarse", emoji: "👋",
    repliques: r(["M|Hello!|Bonjour !|¡Hola!", "L|Hello!|Bonjour !|¡Hola!", "M|What's your name?|Comment tu t'appelles ?|¿Cómo te llamas?", "L|My name is Lily. And you?|Je m'appelle Lily. Et toi ?|Me llamo Lily. ¿Y tú?", "M|My name is Max.|Je m'appelle Max.|Me llamo Max.", "L|Nice to meet you, Max!|Ravie de te connaître, Max !|¡Encantada, Max!"]),
    questions: [
      q("Hello!|Bonjour !|¡Hola!", [c("Hello!", "Hello!", "politesse"), c("Good night!", "Good night!", "temps"), c("Thank you!", "Thank you!", "politesse")]),
      q("What's your name?|Comment tu t'appelles ?|¿Cómo te llamas?", [c("My name is…", "My name is…", "presentation"), c("I'm fine!", "I'm fine!", "presentation"), c("Bye-bye!", "Bye-bye!", "politesse")]),
    ],
  },
  {
    id: "age", titreEn: "How old are you?", titreFr: "Dire son âge", titreEs: "Decir la edad", emoji: "🎂",
    repliques: r(["L|How old are you, Max?|Quel âge as-tu, Max ?|¿Cuántos años tienes, Max?", "M|I am four. And you?|J'ai quatre ans. Et toi ?|Tengo cuatro años. ¿Y tú?", "L|I am six.|J'ai six ans.|Tengo seis años.", "M|Wow! You are big!|Oh ! Tu es grande !|¡Hala! ¡Eres mayor!"]),
    questions: [
      q("How old are you?|Quel âge as-tu ?|¿Cuántos años tienes?", [c("I am four.", "I am four.", "presentation"), c("I'm fine!", "I'm fine!", "presentation"), c("My name is…", "My name is…", "presentation")]),
      q("How old is Lily?|Quel âge a Lily ?|¿Cuántos años tiene Lily?", [c("six", "six", "chiffres"), c("four", "four", "chiffres"), c("ten", "ten", "chiffres")]),
    ],
  },
  {
    id: "cava", titreEn: "How are you?", titreFr: "Demander si ça va", titreEs: "Preguntar qué tal", emoji: "🙂",
    repliques: r(["L|Good morning, Max!|Bonjour, Max !|¡Buenos días, Max!", "M|Good morning, Lily! How are you?|Bonjour, Lily ! Comment ça va ?|¡Buenos días, Lily! ¿Qué tal?", "L|I'm fine, thank you! And you?|Ça va bien, merci ! Et toi ?|¡Muy bien, gracias! ¿Y tú?", "M|I'm tired.|J'ai sommeil.|Tengo sueño.", "L|Oh! Good night, Max!|Oh ! Bonne nuit, Max !|¡Oh! ¡Buenas noches, Max!"]),
    questions: [
      q("How are you?|Comment ça va ?|¿Qué tal?", [c("I'm fine!", "I'm fine!", "presentation"), c("I am four.", "I am four.", "presentation"), c("Yes", "Yes", "politesse")]),
      q("Good morning!|Bonjour !|¡Buenos días!", [c("Good morning!", "Good morning!", "temps"), c("Good night!", "Good night!", "temps"), c("Bye-bye!", "Bye-bye!", "politesse")]),
    ],
  },
  {
    id: "quest", titreEn: "What is it?", titreFr: "Qu'est-ce que c'est ?", titreEs: "¿Qué es?", emoji: "❓",
    repliques: r(["L|Look! What is it?|Regarde ! Qu'est-ce que c'est ?|¡Mira! ¿Qué es?", "M|It's a ball.|C'est un ballon.|Es una pelota.", "L|And what is it?|Et ça, qu'est-ce que c'est ?|Y esto, ¿qué es?", "M|It's a teddy bear.|C'est un nounours.|Es un osito.", "L|Let's play!|On joue !|¡Vamos a jugar!", "M|Yes!|Oui !|¡Sí!"]),
    questions: [
      q("What is it?|Qu'est-ce que c'est ?|¿Qué es?", [c("It's a ball.", "ball", "objets"), c("It's a book.", "book", "objets"), c("It's a doll.", "doll", "objets")], { montre: ["ball", "objets"] }),
      q("What is it?|Qu'est-ce que c'est ?|¿Qué es?", [c("It's a teddy bear.", "teddy bear", "objets"), c("It's a box.", "box", "objets"), c("It's a bag.", "bag", "objets")], { montre: ["teddy bear", "objets"] }),
      q("What is it?|Qu'est-ce que c'est ?|¿Qué es?", [c("It's a cat.", "cat", "animaux"), c("It's a dog.", "dog", "animaux"), c("It's a fish.", "fish", "animaux")], { montre: ["cat", "animaux"] }),
    ],
  },
  {
    id: "couleur", titreEn: "What colour is it?", titreFr: "De quelle couleur ?", titreEs: "¿De qué color es?", emoji: "🎨",
    repliques: r(["L|Look at my hat!|Regarde mon chapeau !|¡Mira mi sombrero!", "M|What colour is it?|Il est de quelle couleur ?|¿De qué color es?", "L|It's red.|Il est rouge.|Es rojo.", "M|And my bag?|Et mon sac ?|¿Y mi mochila?", "L|It's blue. I like blue!|Il est bleu. J'aime le bleu !|Es azul. ¡Me gusta el azul!"]),
    questions: [
      q("What colour is it?|C'est de quelle couleur ?|¿De qué color es?", [c("It's green.", "green", "couleurs"), c("It's pink.", "pink", "couleurs"), c("It's yellow.", "yellow", "couleurs")], { montre: ["green", "couleurs"] }),
      q("What colour is it?|C'est de quelle couleur ?|¿De qué color es?", [c("It's yellow.", "yellow", "couleurs"), c("It's blue.", "blue", "couleurs"), c("It's red.", "red", "couleurs")], { montre: ["yellow", "couleurs"] }),
    ],
  },
  {
    id: "combien", titreEn: "How many?", titreFr: "Combien ?", titreEs: "¿Cuántos?", emoji: "🧮",
    repliques: r(["L|How many cats?|Combien de chats ?|¿Cuántos gatos?", "M|One, two, three. Three cats!|Un, deux, trois. Trois chats !|Uno, dos, tres. ¡Tres gatos!", "L|How many stars?|Combien d'étoiles ?|¿Cuántas estrellas?", "M|One, two, three, four, five. Five stars!|Un, deux, trois, quatre, cinq. Cinq étoiles !|Uno, dos, tres, cuatro, cinco. ¡Cinco estrellas!", "L|Very good, Max!|Très bien, Max !|¡Muy bien, Max!"]),
    questions: [
      q("How many apples?|Combien de pommes ?|¿Cuántas manzanas?", [c("four", "four", "chiffres"), c("two", "two", "chiffres"), c("six", "six", "chiffres")], { montre: ["four apples", "combien"] }),
      q("How many dogs?|Combien de chiens ?|¿Cuántos perros?", [c("two", "two", "chiffres"), c("three", "three", "chiffres"), c("five", "five", "chiffres")], { montre: ["two dogs", "combien"] }),
    ],
  },
  {
    id: "ou", titreEn: "Where is it?", titreFr: "Où est-il ?", titreEs: "¿Dónde está?", emoji: "🔎",
    repliques: r(["L|Where is my teddy bear?|Où est mon nounours ?|¿Dónde está mi osito?", "M|Is it in the basket?|Il est dans le panier ?|¿Está dentro de la cesta?", "L|No.|Non.|No.", "M|Is it under the chair?|Il est sous la chaise ?|¿Está debajo de la silla?", "L|No.|Non.|No.", "M|Look! It's on the bed!|Regarde ! Il est sur le lit !|¡Mira! ¡Está encima de la cama!", "L|Thank you, Max!|Merci, Max !|¡Gracias, Max!"]),
    questions: [
      q("Where is the cat?|Où est le chat ?|¿Dónde está el gato?", [c("It's under the chair.", "The cat is under the chair.", "ou"), c("It's on the chair.", "The cat is on the chair.", "ou")], { montre: ["The cat is under the chair.", "ou"] }),
      q("Where is the ball?|Où est le ballon ?|¿Dónde está la pelota?", [c("It's in the basket.", "The ball is in the basket.", "ou"), c("It's on the box.", "The ball is on the box.", "ou")], { montre: ["The ball is in the basket.", "ou"] }),
    ],
  },
  {
    id: "aimes", titreEn: "Do you like…?", titreFr: "Tu aimes… ?", titreEs: "¿Te gusta…?", emoji: "❤️",
    repliques: r(["L|Do you like pizza?|Tu aimes la pizza ?|¿Te gusta la pizza?", "M|Yes, I do! I like pizza.|Oui ! J'aime la pizza.|¡Sí! Me gusta la pizza.", "L|Do you like onions?|Tu aimes les oignons ?|¿Te gustan las cebollas?", "M|No, I don't.|Non, je n'aime pas ça.|No, no me gustan.", "L|I like ice cream.|Moi, j'aime la glace.|A mí me gusta el helado.", "M|Me too!|Moi aussi !|¡A mí también!"]),
    questions: [
      q("Do you like chocolate?|Tu aimes le chocolat ?|¿Te gusta el chocolate?", [c("Yes, I do!", "Yes", "politesse"), c("No, I don't.", "No", "politesse")], { montre: ["chocolate", "gouter"], libre: true }),
      q("Do you like spiders?|Tu aimes les araignées ?|¿Te gustan las arañas?", [c("Yes, I do!", "Yes", "politesse"), c("No, I don't.", "No", "politesse")], { montre: ["spider", "petites-betes"], libre: true }),
      q("Do you like apples?|Tu aimes les pommes ?|¿Te gustan las manzanas?", [c("Yes, I do!", "Yes", "politesse"), c("No, I don't.", "No", "politesse")], { montre: ["apple", "fruits"], libre: true }),
    ],
  },
  {
    id: "sais", titreEn: "Can you…?", titreFr: "Tu sais… ?", titreEs: "¿Sabes…?", emoji: "💪",
    repliques: r(["L|Can you jump?|Tu sais sauter ?|¿Sabes saltar?", "M|Yes, I can! Look!|Oui ! Regarde !|¡Sí! ¡Mira!", "L|Can you swim?|Tu sais nager ?|¿Sabes nadar?", "M|No, I can't.|Non, je ne sais pas.|No, no sé.", "L|I can sing. La, la, la!|Moi, je sais chanter. La, la, la !|Yo sé cantar. ¡La, la, la!", "M|Very good, Lily!|Très bien, Lily !|¡Muy bien, Lily!"]),
    questions: [
      q("Can you jump?|Tu sais sauter ?|¿Sabes saltar?", [c("Yes, I can!", "Yes", "politesse"), c("No, I can't.", "No", "politesse")], { montre: ["jump", "verbes"], libre: true }),
      q("Can you sing?|Tu sais chanter ?|¿Sabes cantar?", [c("Yes, I can!", "Yes", "politesse"), c("No, I can't.", "No", "politesse")], { montre: ["sing", "verbes"], libre: true }),
      q("Can you swim?|Tu sais nager ?|¿Sabes nadar?", [c("Yes, I can!", "Yes", "politesse"), c("No, I can't.", "No", "politesse")], { montre: ["I can swim.", "je-peux"], libre: true }),
    ],
  },
  {
    id: "meteo", titreEn: "What's the weather like?", titreFr: "Quel temps fait-il ?", titreEs: "¿Qué tiempo hace?", emoji: "🌦️",
    repliques: r(["L|Look outside! What's the weather like?|Regarde dehors ! Quel temps fait-il ?|¡Mira fuera! ¿Qué tiempo hace?", "M|It's sunny.|Il y a du soleil.|Hace sol.", "L|Let's go to the park!|Allons au parc !|¡Vamos al parque!", "M|Oh no! Now it's rainy.|Oh non ! Maintenant il pleut.|¡Oh, no! Ahora llueve.", "L|Put on your coat!|Mets ton manteau !|¡Ponte el abrigo!"]),
    questions: [
      q("What's the weather like?|Quel temps fait-il ?|¿Qué tiempo hace?", [c("It's rainy.", "rainy", "meteo"), c("It's sunny.", "sunny", "meteo"), c("It's snowy.", "snowy", "meteo")], { montre: ["rainy", "meteo"] }),
      q("What's the weather like?|Quel temps fait-il ?|¿Qué tiempo hace?", [c("It's snowy.", "snowy", "meteo"), c("It's windy.", "windy", "meteo"), c("It's sunny.", "sunny", "meteo")], { montre: ["snowy", "meteo"] }),
    ],
  },
  {
    id: "magasin", titreEn: "At the shop", titreFr: "Au magasin", titreEs: "En la tienda", emoji: "🛒",
    repliques: r(["M|Hello!|Bonjour !|¡Hola!", "L|Hello! Can I have an apple, please?|Bonjour ! Je peux avoir une pomme, s'il vous plaît ?|¡Hola! ¿Me da una manzana, por favor?", "M|Here you are.|Tiens, voilà.|Aquí tienes.", "L|Thank you!|Merci !|¡Gracias!", "M|You're welcome! Goodbye!|De rien ! Au revoir !|¡De nada! ¡Adiós!", "L|Goodbye!|Au revoir !|¡Adiós!"]),
    questions: [
      q("Here you are.|Tiens, voilà.|Aquí tienes.", [c("Thank you!", "Thank you!", "politesse"), c("No", "No", "politesse"), c("Good night!", "Good night!", "temps")]),
      q("Thank you!|Merci !|¡Gracias!", [c("You're welcome!", "You're welcome!", "politesse2"), c("Sorry", "Sorry", "politesse2"), c("Hello!", "Hello!", "politesse")]),
      q("Hello! What do you want?|Bonjour ! Qu'est-ce que tu veux ?|¡Hola! ¿Qué quieres?", [c("Can I have a banana, please?", "banana", "fruits"), c("Can I have an apple, please?", "apple", "fruits"), c("Can I have a cake, please?", "cake", "gouter")], { montre: ["banana", "fruits"] }),
    ],
  },
  {
    id: "parc", titreEn: "At the park", titreFr: "Au parc", titreEs: "En el parque", emoji: "🛝",
    repliques: r(["L|Let's play!|On joue !|¡Vamos a jugar!", "M|Yes! I have a ball.|Oui ! J'ai un ballon.|¡Sí! Tengo una pelota.", "L|Catch!|Attrape !|¡Cógela!", "M|Oh! Sorry!|Oh ! Pardon !|¡Oh! ¡Perdón!", "L|It's OK.|Ce n'est pas grave.|No pasa nada.", "M|I'm thirsty.|J'ai soif.|Tengo sed.", "L|Here. Drink some water.|Tiens. Bois un peu d'eau.|Toma. Bebe un poco de agua."]),
    questions: [
      q("Let's play!|On joue !|¡Vamos a jugar!", [c("Yes!", "Yes", "politesse"), c("Good night!", "Good night!", "temps")]),
      q("I'm thirsty.|J'ai soif.|Tengo sed.", [c("Drink some water.", "water", "gouter"), c("Put on your coat!", "coat", "vetements"), c("Brush your teeth!", "brush my teeth", "verbes")]),
    ],
  },
  {
    id: "table", titreEn: "At the table", titreFr: "À table", titreEs: "En la mesa", emoji: "🍽️",
    repliques: r(["M|I'm hungry!|J'ai faim !|¡Tengo hambre!", "L|Do you want some soup?|Tu veux de la soupe ?|¿Quieres sopa?", "M|Yes, please!|Oui, s'il te plaît !|¡Sí, por favor!", "L|Here you are.|Tiens, voilà.|Aquí tienes.", "M|Thank you! Mmm, it's good!|Merci ! Miam, c'est bon !|¡Gracias! ¡Mmm, qué rico!", "L|Do you want some more?|Tu en veux encore ?|¿Quieres más?", "M|No, thank you.|Non, merci.|No, gracias."]),
    questions: [
      q("Do you want some cake?|Tu veux du gâteau ?|¿Quieres tarta?", [c("Yes, please!", "Yes", "politesse"), c("No, thank you.", "No", "politesse")], { montre: ["cake", "gouter"], libre: true }),
      q("I'm hungry!|J'ai faim !|¡Tengo hambre!", [c("Do you want some bread?", "bread", "aliments"), c("Put on your shoes!", "shoes", "vetements"), c("Good night!", "Good night!", "temps")]),
    ],
  },
  {
    id: "dodo", titreEn: "Good night!", titreFr: "Bonne nuit !", titreEs: "¡Buenas noches!", emoji: "🌙",
    repliques: r(["M|I'm tired.|J'ai sommeil.|Tengo sueño.", "L|It's night. Look at the moon!|C'est la nuit. Regarde la lune !|Es de noche. ¡Mira la luna!", "M|Brush your teeth!|Brosse-toi les dents !|¡Cepíllate los dientes!", "L|OK!|D'accord !|¡Vale!", "M|Good night, Lily!|Bonne nuit, Lily !|¡Buenas noches, Lily!", "L|Good night, Max! Sweet dreams!|Bonne nuit, Max ! Fais de beaux rêves !|¡Buenas noches, Max! ¡Dulces sueños!"]),
    questions: [
      q("Good night!|Bonne nuit !|¡Buenas noches!", [c("Good night!", "Good night!", "temps"), c("Good morning!", "Good morning!", "temps"), c("Hello!", "Hello!", "politesse")]),
      q("What is it?|Qu'est-ce que c'est ?|¿Qué es?", [c("It's the moon.", "moon", "temps"), c("It's the sun.", "sun", "temps"), c("It's a star.", "star", "temps")], { montre: ["moon", "temps"] }),
    ],
  },
];
