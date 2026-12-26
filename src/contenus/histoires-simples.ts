/**
 * histoires-simples.ts — « Stories » : 15 petites histoires D'AUJOURD'HUI, écrites pour l'appli (ADR-036, 26/12/2026).
 *
 * POURQUOI : Mario a jugé les contes de 1900 (Beatrix Potter, LibriVox) « beaucoup trop compliqués » : longs, dans un
 * anglais ancien. Ils sont retirés. Ces histoires-ci sont des LECTURES GRADUÉES : phrases courtes, au présent, avec
 * les mots et les phrases que l'enfant apprend dans les îles ; une idée par page ; une structure qui se répète.
 * Héros : Lily la chatte et Max le chien, les deux amis des dialogues (personnages inventés pour l'appli).
 * VOIX : chaque page anglaise est ENREGISTRÉE (scripts/voix) ; la traduction est dite avant par la voix du téléphone.
 * RÈGLES : pas de peur, pas de danger, pas de moquerie ; 6 pages ; la dernière a une phrase à répéter (`dire`) ;
 * chaque image citée doit exister dans le vocabulaire (testé) ; pas de prénom d'enfant. Jamais de personnage existant
 * ni de titre d'un livre connu.
 * ÉCRITURE : une page = "anglais|français|espagnol", puis ses images [mot, catégorie].
 * Si tu changes un texte anglais, relance les voix (sinon la page retombe sur la synthèse du téléphone).
 */
import type { Histoire, PageHistoire } from "@/contenus/histoires";

type Images = PageHistoire["images"];
type Page = [string, Images] | [string, Images, string];
const histoire = (id: string, emoji: string, titres: string, pages: Page[]): Histoire => {
  const [titreEn, titreFr, titreEs] = titres.split("|");
  return {
    id, sorte: "histoire", emoji, titreEn, titreFr, titreEs,
    pages: pages.map(([texte, images, dire]) => {
      const [en, fr, es] = texte.split("|");
      return { images, morceaux: [[fr, "fr"], [en, "en"]], affiche: en, francais: fr, espagnol: es, ...(dire ? { dire } : {}) };
    }),
  };
};

export const HISTOIRES_SIMPLES: Histoire[] = [
  histoire("couleurs-de-lily", "🎨", "Lily's colours|Les couleurs de Lily|Los colores de Lily", [
    ["Lily has a red ball.|Lily a un ballon rouge.|Lily tiene una pelota roja.", [["ball", "objets"], ["red", "couleurs"]]],
    ["Lily has a blue hat.|Lily a un chapeau bleu.|Lily tiene un sombrero azul.", [["hat", "vetements"], ["blue", "couleurs"]]],
    ["Lily has a yellow banana.|Lily a une banane jaune.|Lily tiene un plátano amarillo.", [["a yellow banana", "couleur-nom"]]],
    ["Lily has a green apple.|Lily a une pomme verte.|Lily tiene una manzana verde.", [["apple", "fruits"], ["green", "couleurs"]]],
    ["Red, blue, yellow, green.|Rouge, bleu, jaune, vert.|Rojo, azul, amarillo, verde.", [["red", "couleurs"], ["blue", "couleurs"], ["yellow", "couleurs"], ["green", "couleurs"]]],
    ["Lily likes colours!|Lily aime les couleurs ! À toi : I like colours!|¡A Lily le gustan los colores! Te toca: I like colours!", [["cat", "animaux"]], "I like colours!"],
  ]),
  histoire("max-a-faim", "🍎", "Max is hungry|Max a faim|Max tiene hambre", [
    ["Max is hungry.|Max a faim.|Max tiene hambre.", [["hungry", "emotions"]]],
    ["Max eats an apple. Yum!|Max mange une pomme. Miam !|Max come una manzana. ¡Ñam!", [["apple", "fruits"]]],
    ["Max eats a banana. Yum, yum!|Max mange une banane. Miam, miam !|Max come un plátano. ¡Ñam, ñam!", [["banana", "fruits"]]],
    ["Max eats some bread and cheese.|Max mange du pain et du fromage.|Max come pan y queso.", [["bread", "aliments"], ["cheese", "aliments"]]],
    ["Max drinks some water.|Max boit de l'eau.|Max bebe agua.", [["water", "gouter"]]],
    ["Now Max is happy. Thank you!|Maintenant, Max est de bonne humeur. À toi : Thank you!|Ahora Max está feliz. Te toca: Thank you!", [["happy", "emotions"]], "Thank you!"],
  ]),
  histoire("un-deux-trois", "🔢", "One, two, three|Un, deux, trois|Uno, dos, tres", [
    ["One sun in the sky.|Un soleil dans le ciel.|Un sol en el cielo.", [["sun", "temps"]]],
    ["Two dogs in the garden.|Deux chiens dans le jardin.|Dos perros en el jardín.", [["two dogs", "combien"]]],
    ["Three cats on the bed.|Trois chats sur le lit.|Tres gatos en la cama.", [["three cats", "combien"]]],
    ["Four apples on the table.|Quatre pommes sur la table.|Cuatro manzanas en la mesa.", [["four apples", "combien"]]],
    ["Five stars at night.|Cinq étoiles dans la nuit.|Cinco estrellas en la noche.", [["five stars", "combien"]]],
    ["One, two, three, four, five!|Un, deux, trois, quatre, cinq ! À toi de compter.|¡Uno, dos, tres, cuatro, cinco! Te toca contar.", [["five", "chiffres"]], "One, two, three, four, five!"],
  ]),
  histoire("ou-est-max", "🔎", "Where is Max?|Où est Max ?|¿Dónde está Max?", [
    ["Lily looks for Max. Where is Max?|Lily cherche Max. Où est Max ?|Lily busca a Max. ¿Dónde está Max?", [["cat", "animaux"]]],
    ["Is Max under the bed? No.|Max est-il sous le lit ? Non.|¿Está Max debajo de la cama? No.", [["bed", "maison"]]],
    ["Is Max in the bath? No.|Max est-il dans le bain ? Non.|¿Está Max en el baño? No.", [["bath", "maison"]]],
    ["Is Max behind the door? No.|Max est-il derrière la porte ? Non.|¿Está Max detrás de la puerta? No.", [["door", "maison"]]],
    ["Look! Max is on the sofa. He is sleeping.|Regarde ! Max est sur le canapé. Il dort.|¡Mira! Max está en el sofá. Está durmiendo.", [["sofa", "maison"], ["sleep", "verbes"]]],
    ["Shh! Good night, Max.|Chut ! Bonne nuit, Max. À toi : Good night!|¡Chis! Buenas noches, Max. Te toca: Good night!", [["Good night!", "temps"]], "Good night!"],
  ]),
  histoire("jour-de-pluie", "🌧️", "The rainy day|Le jour de pluie|El día de lluvia", [
    ["It is rainy today.|Il pleut aujourd'hui.|Hoy llueve.", [["rainy", "meteo"]]],
    ["Lily puts on her boots.|Lily met ses bottes.|Lily se pone las botas.", [["boots", "vetements"]]],
    ["Lily puts on her coat.|Lily met son manteau.|Lily se pone el abrigo.", [["coat", "vetements"]]],
    ["Splash! Lily jumps in the water.|Plouf ! Lily saute dans l'eau.|¡Chof! Lily salta en el agua.", [["jump", "verbes"], ["water", "gouter"]]],
    ["Look! The sun! And a rainbow!|Regarde ! Le soleil ! Et un arc-en-ciel !|¡Mira! ¡El sol! ¡Y un arcoíris!", [["sun", "temps"], ["rainbow", "meteo"]]],
    ["Lily is happy.|Lily est de bonne humeur. À toi : I see a rainbow.|Lily está feliz. Te toca: I see a rainbow.", [["I see a rainbow.", "je-vois"]], "I see a rainbow."],
  ]),
  histoire("a-la-ferme", "🐄", "At the farm|À la ferme|En la granja", [
    ["Lily and Max go to the farm.|Lily et Max vont à la ferme.|Lily y Max van a la granja.", [["tractor", "transports"]]],
    ["The cow says moo.|La vache fait meuh.|La vaca hace mu.", [["cow", "ferme"]]],
    ["The duck says quack, quack.|Le canard fait coin, coin.|El pato hace cua, cua.", [["duck", "ferme"]]],
    ["The pig says oink, oink.|Le cochon fait groin, groin.|El cerdo hace oink, oink.", [["pig", "ferme"]]],
    ["The sheep says baa.|Le mouton fait bêê.|La oveja hace bee.", [["sheep", "ferme"]]],
    ["Bye-bye, farm!|Au revoir, la ferme ! À toi : Bye-bye!|¡Adiós, granja! Te toca: Bye-bye!", [["Bye-bye!", "politesse"]], "Bye-bye!"],
  ]),
  histoire("matin-de-max", "☀️", "Max's morning|Le matin de Max|La mañana de Max", [
    ["Good morning, Max! It is morning.|Bonjour, Max ! C'est le matin.|¡Buenos días, Max! Es por la mañana.", [["Good morning!", "temps"]]],
    ["Max washes his hands.|Max se lave les mains.|Max se lava las manos.", [["wash my hands", "verbes"]]],
    ["Max eats his breakfast.|Max prend son petit-déjeuner.|Max toma el desayuno.", [["breakfast", "repas"]]],
    ["Max brushes his teeth.|Max se brosse les dents.|Max se cepilla los dientes.", [["brush my teeth", "verbes"]]],
    ["Max puts on his shoes.|Max met ses chaussures.|Max se pone los zapatos.", [["shoes", "vetements"]]],
    ["Max goes to school. Bye-bye!|Max va à l'école. À toi : Good morning!|Max va al colegio. Te toca: Good morning!", [["go to school", "verbes"]], "Good morning!"],
  ]),
  histoire("elephant-et-souris", "🐘", "Big and small|Le gros et la petite|El grande y la pequeña", [
    ["The elephant is big.|L'éléphant est grand.|El elefante es grande.", [["elephant", "sauvages"]]],
    ["The mouse is small.|La souris est petite.|El ratón es pequeño.", [["mouse", "animaux"]]],
    ["The mouse is fast.|La souris est rapide.|El ratón es rápido.", [["mouse", "animaux"]]],
    ["The elephant is slow.|L'éléphant est lent.|El elefante es lento.", [["elephant", "sauvages"]]],
    ["The elephant and the mouse are friends.|L'éléphant et la souris sont amis.|El elefante y el ratón son amigos.", [["elephant", "sauvages"], ["mouse", "animaux"]]],
    ["Big or small, we are friends!|Grands ou petits, nous sommes amis ! À toi : We are friends!|¡Grandes o pequeños, somos amigos! Te toca: We are friends!", [["friend", "famille"]], "We are friends!"],
  ]),
  histoire("anniversaire-de-lily", "🎂", "Lily's birthday|L'anniversaire de Lily|El cumpleaños de Lily", [
    ["Today is Lily's birthday. Lily is six.|Aujourd'hui, c'est l'anniversaire de Lily. Lily a six ans.|Hoy es el cumpleaños de Lily. Lily tiene seis años.", [["six", "chiffres"]]],
    ["Max has a present for Lily.|Max a un cadeau pour Lily.|Max tiene un regalo para Lily.", [["present", "noel"]]],
    ["It is a ball! Thank you, Max!|C'est un ballon ! Merci, Max !|¡Es una pelota! ¡Gracias, Max!", [["ball", "objets"]]],
    ["Mummy has a big cake.|Maman a un gros gâteau.|Mamá tiene una tarta grande.", [["mummy", "famille"], ["cake", "gouter"]]],
    ["One, two, three, four, five, six candles!|Une, deux, trois, quatre, cinq, six bougies !|¡Una, dos, tres, cuatro, cinco, seis velas!", [["candle", "halloween"], ["six", "chiffres"]]],
    ["Happy birthday, Lily!|Joyeux anniversaire, Lily ! À toi : Happy birthday!|¡Feliz cumpleaños, Lily! Te toca: Happy birthday!", [["cake", "gouter"]], "Happy birthday!"],
  ]),
  histoire("pique-nique", "🧺", "The picnic|Le pique-nique|El pícnic", [
    ["It is sunny. Lily and Max have a picnic.|Il y a du soleil. Lily et Max font un pique-nique.|Hace sol. Lily y Max hacen un pícnic.", [["sunny", "meteo"], ["basket", "paques"]]],
    ["Do you like sandwiches, Max? Yes, I do!|Tu aimes les sandwichs, Max ? Oui !|¿Te gustan los sándwiches, Max? ¡Sí!", [["sandwich", "aliments"]]],
    ["Do you like tomatoes? No, I don't.|Tu aimes les tomates ? Non, je n'aime pas ça.|¿Te gustan los tomates? No, no me gustan.", [["tomato", "legumes"]]],
    ["Lily likes strawberries.|Lily aime les fraises.|A Lily le gustan las fresas.", [["strawberry", "fruits"]]],
    ["Oh no! An ant on the cake!|Oh non ! Une fourmi sur le gâteau !|¡Oh, no! ¡Una hormiga en la tarta!", [["ant", "petites-betes"], ["cake", "gouter"]]],
    ["The ant likes cake too!|La fourmi aussi aime le gâteau ! À toi : I like cake!|¡A la hormiga también le gusta la tarta! Te toca: I like cake!", [["ant", "petites-betes"]], "I like cake!"],
  ]),
  histoire("je-sais-le-faire", "💪", "I can do it!|Je sais le faire !|¡Sé hacerlo!", [
    ["Lily can jump. Jump, jump, jump!|Lily sait sauter. Saute, saute, saute !|Lily sabe saltar. ¡Salta, salta, salta!", [["I can jump.", "je-peux"]]],
    ["Max can run. Run, Max, run!|Max sait courir. Cours, Max, cours !|Max sabe correr. ¡Corre, Max, corre!", [["I can run.", "je-peux"]]],
    ["The fish can swim.|Le poisson sait nager.|El pez sabe nadar.", [["fish", "animaux"]]],
    ["The bird can sing.|L'oiseau sait chanter.|El pájaro sabe cantar.", [["bird", "animaux"]]],
    ["Can you jump? Can you sing?|Et toi, tu sais sauter ? Tu sais chanter ?|Y tú, ¿sabes saltar? ¿Sabes cantar?", [["jump", "verbes"], ["sing", "verbes"]]],
    ["Yes, I can!|Oui, je sais ! À toi : Yes, I can!|¡Sí, sé! Te toca: Yes, I can!", [["Yes", "politesse"]], "Yes, I can!"],
  ]),
  histoire("nounours-perdu", "🧸", "Where is my teddy bear?|Où est mon nounours ?|¿Dónde está mi osito?", [
    ["Max is sad. Where is his teddy bear?|Max est triste. Où est son nounours ?|Max está triste. ¿Dónde está su osito?", [["sad", "emotions"], ["teddy bear", "objets"]]],
    ["It is not in the bag.|Il n'est pas dans le sac.|No está en la mochila.", [["bag", "objets"]]],
    ["It is not in the box.|Il n'est pas dans la boîte.|No está en la caja.", [["box", "objets"]]],
    ["It is not under the chair.|Il n'est pas sous la chaise.|No está debajo de la silla.", [["chair", "maison"]]],
    ["Look! The teddy bear is on the bed!|Regarde ! Le nounours est sur le lit !|¡Mira! ¡El osito está encima de la cama!", [["The teddy bear is on the bed.", "ou"]]],
    ["Max is happy now.|Maintenant, Max est de bonne humeur. À toi : I'm happy.|Ahora Max está feliz. Te toca: I'm happy.", [["I'm happy.", "je-suis"]], "I'm happy."],
  ]),
  histoire("a-la-plage", "🏖️", "A day at the beach|Une journée à la plage|Un día en la playa", [
    ["It is hot. Lily and Max go to the beach.|Il fait chaud. Lily et Max vont à la plage.|Hace calor. Lily y Max van a la playa.", [["hot", "meteo"], ["beach", "plage"]]],
    ["Lily sees a crab.|Lily voit un crabe.|Lily ve un cangrejo.", [["crab", "mer"]]],
    ["Max sees a boat on the sea.|Max voit un bateau sur la mer.|Max ve un barco en el mar.", [["boat", "transports"], ["sea", "plage"]]],
    ["They find a shell.|Ils trouvent un coquillage.|Encuentran una concha.", [["shell", "plage"]]],
    ["They eat an ice cream. Yum!|Ils mangent une glace. Miam !|Se comen un helado. ¡Ñam!", [["ice cream", "gouter"]]],
    ["What a good day!|Quelle belle journée ! À toi : I like the beach!|¡Qué buen día! Te toca: I like the beach!", [["beach", "plage"]], "I like the beach!"],
  ]),
  histoire("dans-la-boite", "📦", "What is in the box?|Qu'y a-t-il dans la boîte ?|¿Qué hay en la caja?", [
    ["Lily has a big box. What is in the box?|Lily a une grande boîte. Qu'y a-t-il dans la boîte ?|Lily tiene una caja grande. ¿Qué hay en la caja?", [["box", "objets"]]],
    ["Is it a car? No.|Est-ce une voiture ? Non.|¿Es un coche? No.", [["car", "transports"]]],
    ["Is it a book? No.|Est-ce un livre ? Non.|¿Es un libro? No.", [["book", "objets"]]],
    ["Is it a doll? No.|Est-ce une poupée ? Non.|¿Es una muñeca? No.", [["doll", "objets"]]],
    ["Meow! It is a baby cat!|Miaou ! C'est un bébé chat !|¡Miau! ¡Es un gatito!", [["cat", "animaux"], ["baby", "famille"]]],
    ["Hello, little cat!|Bonjour, petit chat ! À toi : Hello, little cat!|¡Hola, gatito! Te toca: Hello, little cat!", [["Hello!", "politesse"]], "Hello, little cat!"],
  ]),
  histoire("heure-du-dodo", "🌙", "Bedtime|L'heure du dodo|La hora de dormir", [
    ["It is night. The moon is in the sky.|C'est la nuit. La lune est dans le ciel.|Es de noche. La luna está en el cielo.", [["night", "temps"], ["moon", "temps"]]],
    ["Lily is tired.|Lily a sommeil.|Lily tiene sueño.", [["tired", "emotions"]]],
    ["Lily has a bath.|Lily prend son bain.|Lily se baña.", [["bath", "maison"]]],
    ["Lily brushes her teeth.|Lily se brosse les dents.|Lily se cepilla los dientes.", [["toothbrush", "maison"]]],
    ["Lily reads a book in bed.|Lily lit un livre dans son lit.|Lily lee un libro en la cama.", [["book", "objets"], ["bed", "maison"]]],
    ["Good night, Lily. Sweet dreams!|Bonne nuit, Lily. Fais de beaux rêves ! À toi : Good night!|Buenas noches, Lily. ¡Dulces sueños! Te toca: Good night!", [["Good night!", "temps"]], "Good night!"],
  ]),
];
