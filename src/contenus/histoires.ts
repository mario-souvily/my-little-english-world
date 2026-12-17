/**
 * histoires.ts — Histoires et comptines (ADR-015, refaites par l'ADR-018).
 *
 * POURQUOI : chansons, comptines et histoires sont un pilier de l'apprentissage d'une langue entre 3 et 7 ans
 * (recommandations maternelle 2019, ADR-014).
 * DEUX SORTES :
 * - « histoire » : VRAIE histoire (un héros, un problème, de la répétition, une chute drôle ou tendre),
 *   racontée en français, avec de petites phrases anglaises répétées plusieurs fois (« histoire sandwich »).
 *   La répétition est voulue : c'est elle qui fait retenir (Pull! Pull! Pull!, Knock, knock! Who's there?).
 *   « La très grosse carotte » reprend un conte populaire russe (domaine public) ; les trois autres sont originales.
 * - « comptine » : comptine anglaise traditionnelle du DOMAINE PUBLIC (1744, 1805, 1806). L'air est joué UNE
 *   fois au début (la voix du téléphone ne sait pas chanter), puis les paroles sont dites d'une traite, deux fois.
 * LECTURE : continue, sans bouton à toucher (Histoires.tsx). Une page = ce qui s'affiche pendant qu'on l'entend.
 * `dire` : petite phrase que l'enfant répète ; le lecteur laisse un silence après la page pour qu'elle le fasse.
 * RÈGLES : n'ajoute QUE des textes du domaine public (avant 1929, date sûre) ou écrits par nous ; jamais de
 * chanson récente ni de personnage existant. Chaque image citée doit exister (« mot », « catégorie » de images-3d.ts).
 */
import type { Langue } from "@/metier/voix";

export interface PageHistoire {
  images: [string, string][]; // [mot anglais, catégorie]
  morceaux: [string, Langue][];
  affiche: string;
  dire?: string; // phrase à répéter : le lecteur laisse un silence après la page
  notes?: [number, number][]; // air joué avant la voix (intro des comptines seulement)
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

// Notes (Hz) et air « Ah ! vous dirai-je, maman » (domaine public), joué en entier une seule fois.
const C = 261.63, D = 293.66, E = 329.63, F = 349.23, G = 392.0, A = 440.0;
const air = (hauteurs: number[]): [number, number][] => hauteurs.map((h, i) => [h, (i + 1) % 7 === 0 ? 0.7 : 0.38]);
const AIR_ETOILE = air([C, C, G, G, A, A, G, F, F, E, E, D, D, C, G, G, F, F, E, E, D, G, G, F, F, E, E, D, C, C, G, G, A, A, G, F, F, E, E, D, D, C]);
const TAPE: [number, number][] = [[196, 0.25], [196, 0.25], [262, 0.4], [196, 0.25], [196, 0.25], [262, 0.4]];

/** Comptine : intro (air joué une fois), paroles, « encore une fois », paroles. */
function comptine(intro: PageHistoire, lignes: PageHistoire[]): PageHistoire[] {
  const encore: PageHistoire = { images: intro.images, morceaux: [fr("Encore une fois, et tu dis les mots avec moi !")], affiche: "Encore une fois, avec moi !" };
  return [intro, ...lignes, encore, ...lignes];
}

export const HISTOIRES: Histoire[] = [
  {
    id: "carotte", sorte: "histoire", titreEn: "The giant carrot", titreFr: "La très grosse carotte", emoji: "🥕",
    pages: [
      { images: [["grandpa", "famille"], ["carrot", "legumes"]], morceaux: [fr("Il était une fois un papi. En anglais, papi, c'est"), en("Grandpa."), fr("Un jour, Papi plante une carotte. Une carotte, c'est"), en("a carrot.")], affiche: "Grandpa and a carrot." },
      { images: [["carrot", "legumes"]], morceaux: [fr("La carotte pousse, elle pousse, elle pousse… Elle devient énorme ! Une énorme carotte :"), en("a big, big carrot!")], affiche: "A big, big carrot!" },
      { images: [["grandpa", "famille"], ["carrot", "legumes"]], morceaux: [fr("Papi veut la sortir de la terre. Il tire ! Tirer, en anglais, c'est"), en("Pull!"), fr("Papi tire très fort :"), en("Pull! Pull! Pull!"), fr("Mais la carotte ne bouge pas."), en("Oh no!")], affiche: "Pull! Pull! Pull! … Oh no!", dire: "Pull!" },
      { images: [["grandma", "famille"]], morceaux: [fr("Papi appelle Mamie :"), en("Grandma! Help!"), fr("Mamie tire Papi, Papi tire la carotte. Tous ensemble :"), en("Pull! Pull! Pull!"), fr("La carotte ne bouge pas."), en("Oh no!")], affiche: "Grandma! Help!" },
      { images: [["dog", "animaux"]], morceaux: [fr("Mamie appelle le chien :"), en("Dog! Help!"), fr("Le chien arrive en aboyant :"), en("Woof! Woof!"), fr("Tout le monde tire :"), en("Pull! Pull! Pull!"), fr("Toujours rien !"), en("Oh no!")], affiche: "Dog! Help! Woof! Woof!", dire: "Help!" },
      { images: [["cat", "animaux"]], morceaux: [fr("Le chien appelle le chat :"), en("Cat! Help!"), fr("Le chat arrive en miaulant :"), en("Meow!"), fr("Tout le monde tire :"), en("Pull! Pull! Pull!"), fr("Toujours rien !"), en("Oh no!")], affiche: "Cat! Help! Meow!" },
      { images: [["mouse", "animaux"]], morceaux: [fr("Le chat appelle une toute petite souris :"), en("Mouse! Help!"), fr("La souris fait :"), en("Squeak!"), fr("Elle est si petite… Est-ce qu'elle va y arriver ? Tire avec nous ! Un, deux, trois…"), en("One, two, three… Pull!")], affiche: "One, two, three… Pull!", dire: "Pull!" },
      { images: [["carrot", "legumes"], ["happy", "emotions"]], morceaux: [fr("Pop ! La carotte sort de la terre ! Tout le monde tombe sur les fesses, et tout le monde rit :"), en("Hooray!"), fr("Merci, petite souris !"), en("Thank you, mouse!")], affiche: "Hooray! Thank you, mouse!", dire: "Thank you!" },
      { images: [["soup", "aliments"]], morceaux: [fr("Le soir, Mamie fait une grande soupe à la carotte. Une soupe, c'est"), en("soup."), fr("Papi, Mamie, le chien, le chat et la petite souris mangent tous ensemble. C'est délicieux !"), en("Yummy!")], affiche: "Carrot soup. Yummy!", dire: "Yummy!" },
    ],
  },
  {
    id: "boite", sorte: "histoire", titreEn: "Knock, knock! Who's there?", titreFr: "Qui est dans la boîte ?", emoji: "📦",
    pages: [
      { images: [["box", "objets"]], morceaux: [fr("Ce matin, devant la porte, il y a une grosse boîte. Une boîte, c'est"), en("a box."), fr("Et la boîte… bouge toute seule ! Qui est dedans ? On frappe :"), en("Knock, knock! Who's there?")], affiche: "Knock, knock! Who's there?", dire: "Who's there?" },
      { images: [["cat", "animaux"]], morceaux: [fr("Dans la boîte, on entend :"), en("Meow!"), fr("Est-ce que c'est un chat ?"), en("Is it a cat?"), fr("Non ! Le chat dort sur le canapé."), en("No!")], affiche: "Meow! Is it a cat? No!" },
      { images: [["dog", "animaux"]], morceaux: [fr("On frappe encore :"), en("Knock, knock! Who's there?"), fr("Dans la boîte, on entend :"), en("Woof!"), fr("Est-ce que c'est un chien ?"), en("Is it a dog?"), fr("Non ! Le chien mange sa pâtée."), en("No!")], affiche: "Woof! Is it a dog? No!", dire: "No!" },
      { images: [["duck", "ferme"]], morceaux: [fr("On frappe encore :"), en("Knock, knock! Who's there?"), fr("Dans la boîte, on entend :"), en("Quack, quack!"), fr("Est-ce que c'est un canard ?"), en("Is it a duck?"), fr("Non ! Le canard nage dans la mare."), en("No!")], affiche: "Quack! Is it a duck? No!" },
      { images: [["cow", "ferme"]], morceaux: [fr("On frappe encore :"), en("Knock, knock! Who's there?"), fr("Dans la boîte, on entend :"), en("Moo!"), fr("Une vache ? Dans une boîte ? Mais non, une vache, c'est beaucoup trop gros !"), en("No, no, no!")], affiche: "Moo! A cow in a box? No, no, no!", dire: "No!" },
      { images: [["box", "objets"]], morceaux: [fr("On frappe une dernière fois. Tous ensemble :"), en("Knock, knock! Who's there?"), fr("Et la boîte s'ouvre… tout… doucement…")], affiche: "Knock, knock! Who's there?", dire: "Who's there?" },
      { images: [["monkey", "sauvages"]], morceaux: [fr("C'est un petit singe ! Un singe, c'est"), en("a monkey!"), fr("C'est lui qui faisait tous ces bruits, le coquin ! Il saute partout et il crie :"), en("Surprise! Hello!")], affiche: "A monkey! Surprise! Hello!", dire: "Hello!" },
      { images: [["cake", "gouter"]], morceaux: [fr("Le petit singe a apporté un gâteau. Un gâteau, c'est"), en("a cake."), fr("Aujourd'hui, c'est un anniversaire ! Tout le monde crie :"), en("Happy birthday!")], affiche: "A cake. Happy birthday!", dire: "Happy birthday!" },
    ],
  },
  {
    id: "pingouin", sorte: "histoire", titreEn: "Brrr! I'm cold!", titreFr: "Le pingouin qui avait froid", emoji: "🐧",
    pages: [
      { images: [["penguin", "mer"], ["snowy", "meteo"]], morceaux: [fr("Voici un petit pingouin. Un pingouin, c'est"), en("a penguin."), fr("Il habite très loin, là où il neige tout le temps."), en("It's snowy.")], affiche: "A penguin. It's snowy." },
      { images: [["penguin", "mer"], ["cold", "meteo"]], morceaux: [fr("Le petit pingouin a froid. Il tremble de partout :"), en("Brrr! I'm cold!")], affiche: "Brrr! I'm cold!", dire: "I'm cold!" },
      { images: [["hat", "vetements"]], morceaux: [fr("Alors il met un bonnet :"), en("a hat."), fr("Est-ce qu'il a encore froid ?"), en("Brrr! I'm cold!")], affiche: "A hat. Brrr! I'm cold!" },
      { images: [["scarf", "vetements"], ["gloves", "vetements"]], morceaux: [fr("Il met une écharpe,"), en("a scarf,"), fr("et des gants,"), en("gloves."), fr("Est-ce qu'il a encore froid ?"), en("Brrr! I'm cold!")], affiche: "A scarf, gloves. Brrr! I'm cold!", dire: "I'm cold!" },
      { images: [["coat", "vetements"], ["boots", "vetements"]], morceaux: [fr("Il met un manteau,"), en("a coat,"), fr("et des bottes,"), en("boots."), fr("Ça y est, il n'a plus froid ! Il est tout content :"), en("I'm happy!")], affiche: "A coat, boots. I'm happy!" },
      { images: [["plane", "transports"], ["sunny", "meteo"]], morceaux: [fr("Un jour, le pingouin prend l'avion pour aller voir son ami le lion. Un avion, c'est"), en("a plane."), fr("Là-bas, il y a un grand soleil :"), en("It's sunny!")], affiche: "A plane. It's sunny!" },
      { images: [["lion", "sauvages"], ["hot", "meteo"]], morceaux: [fr("Le lion l'attend :"), en("Hello, penguin!"), fr("Mais avec tous ses habits, le pingouin a très, très chaud ! Il souffle :"), en("Phew! I'm hot!")], affiche: "Phew! I'm hot!", dire: "I'm hot!" },
      { images: [["hat", "vetements"], ["coat", "vetements"], ["boots", "vetements"]], morceaux: [fr("Vite, il enlève tout ! Hop, le bonnet ! Hop, l'écharpe ! Hop, les gants, le manteau, les bottes !"), en("Hat, scarf, gloves, coat, boots!")], affiche: "Hat, scarf, gloves, coat, boots!" },
      { images: [["ice cream", "gouter"]], morceaux: [fr("Le lion lui offre une glace bien fraîche. Une glace, c'est"), en("an ice cream."), fr("Le pingouin dit merci :"), en("Thank you, lion!"), fr("Et la glace coule sur son bec… Miam !"), en("Yummy!")], affiche: "An ice cream. Thank you, lion!", dire: "Thank you!" },
    ],
  },
  {
    id: "nounours", sorte: "histoire", titreEn: "Where is Teddy?", titreFr: "Où est Nounours ?", emoji: "🧸",
    pages: [
      { images: [["night", "temps"], ["teddy bear", "objets"]], morceaux: [fr("C'est la nuit, l'heure d'aller au lit. Mais la petite fille ne peut pas dormir sans son nounours. Un nounours, c'est"), en("a teddy bear."), fr("Elle demande :"), en("Where is Teddy?")], affiche: "Where is Teddy?", dire: "Where is Teddy?" },
      { images: [["bed", "maison"]], morceaux: [fr("Est-ce qu'il est sous le lit ?"), en("Under the bed?"), fr("Non ! Il y a juste une vieille chaussette."), en("No!")], affiche: "Under the bed? No!" },
      { images: [["bath", "maison"]], morceaux: [fr("Est-ce qu'il est dans la baignoire ?"), en("In the bath?"), fr("Non ! Il y a juste un canard en plastique. Coin, coin !"), en("No!")], affiche: "In the bath? No!", dire: "No!" },
      { images: [["box", "objets"]], morceaux: [fr("Est-ce qu'il est dans le coffre à jouets ?"), en("In the box?"), fr("Non ! Il y a juste un ballon et une poupée."), en("No!")], affiche: "In the box? No!" },
      { images: [["dog", "animaux"], ["teddy bear", "objets"]], morceaux: [fr("Et là… dans le panier du chien… Qui est là ? C'est Nounours ! Le chien lui fait un gros câlin."), en("Here he is!")], affiche: "Here he is!", dire: "Here he is!" },
      { images: [["dog", "animaux"], ["sad", "emotions"]], morceaux: [fr("Mais le chien a l'air tout triste. Lui aussi, il veut un doudou pour dormir. Alors la petite fille lui donne son vieux lapin en peluche. Le chien remue la queue :"), en("Woof! Thank you!")], affiche: "Woof! Thank you!" },
      { images: [["moon", "temps"], ["star", "temps"]], morceaux: [fr("Dans le ciel, la lune brille. La lune, c'est"), en("the moon."), fr("Et les étoiles aussi. Les étoiles, ce sont"), en("the stars.")], affiche: "The moon and the stars." },
      { images: [["Good night!", "temps"]], morceaux: [fr("La petite fille serre Nounours très fort, et elle dit :"), en("Good night, Teddy! Good night, dog!"), fr("Et toi aussi, dis bonne nuit :"), en("Good night!")], affiche: "Good night!", dire: "Good night!" },
    ],
  },
  {
    id: "twinkle", sorte: "comptine", titreEn: "Twinkle, twinkle, little star", titreFr: "Brille, petite étoile", emoji: "⭐",
    pages: comptine(
      { images: [["star", "temps"]], notes: AIR_ETOILE, morceaux: [fr("Voici une comptine anglaise très connue. Elle parle d'une petite étoile qui brille dans la nuit. C'est le même air que « Ah ! vous dirai-je, maman ».")], affiche: "Une petite étoile qui brille." },
      [
        { images: [["star", "temps"]], morceaux: [en("Twinkle, twinkle, little star,")], affiche: "Twinkle, twinkle, little star," },
        { images: [["star", "temps"]], morceaux: [en("How I wonder what you are!")], affiche: "How I wonder what you are!" },
        { images: [["night", "temps"]], morceaux: [en("Up above the world so high,")], affiche: "Up above the world so high," },
        { images: [["star", "temps"], ["night", "temps"]], morceaux: [en("Like a diamond in the sky.")], affiche: "Like a diamond in the sky." },
        { images: [["star", "temps"]], morceaux: [en("Twinkle, twinkle, little star,")], affiche: "Twinkle, twinkle, little star," },
        { images: [["star", "temps"]], morceaux: [en("How I wonder what you are!")], affiche: "How I wonder what you are!" },
      ],
    ),
  },
  {
    id: "black-sheep", sorte: "comptine", titreEn: "Baa, baa, black sheep", titreFr: "Bêê, bêê, mouton noir", emoji: "🐑",
    pages: comptine(
      { images: [["sheep", "ferme"]], notes: AIR_ETOILE.slice(0, 14), morceaux: [fr("Voici la comptine du mouton noir. On lui demande s'il a de la laine, et il répond : oui, trois sacs pleins ! Elle se chante sur le même air que la petite étoile.")], affiche: "La comptine du mouton noir." },
      [
        { images: [["sheep", "ferme"]], morceaux: [en("Baa, baa, black sheep, have you any wool?")], affiche: "Baa, baa, black sheep, have you any wool?" },
        { images: [["three", "chiffres"], ["bag", "objets"]], morceaux: [en("Yes sir, yes sir, three bags full.")], affiche: "Yes sir, yes sir, three bags full." },
        { images: [["one", "chiffres"], ["daddy", "famille"]], morceaux: [en("One for the master, and one for the dame,")], affiche: "One for the master, and one for the dame," },
        { images: [["one", "chiffres"], ["house", "maison"]], morceaux: [en("And one for the little boy who lives down the lane.")], affiche: "And one for the little boy who lives down the lane." },
      ],
    ),
  },
  {
    id: "one-two", sorte: "comptine", titreEn: "One, two, buckle my shoe", titreFr: "Un, deux, je mets ma chaussure", emoji: "👟",
    pages: comptine(
      { images: [["one", "chiffres"], ["two", "chiffres"]], notes: TAPE, morceaux: [fr("Voici une comptine pour compter jusqu'à dix. Tape dans tes mains en même temps !")], affiche: "On compte jusqu'à dix !" },
      [
        { images: [["two", "chiffres"], ["shoes", "vetements"]], morceaux: [en("One, two, buckle my shoe;")], affiche: "One, two, buckle my shoe;" },
        { images: [["four", "chiffres"], ["door", "maison"]], morceaux: [en("Three, four, knock at the door;")], affiche: "Three, four, knock at the door;" },
        { images: [["six", "chiffres"]], morceaux: [en("Five, six, pick up sticks;")], affiche: "Five, six, pick up sticks;" },
        { images: [["eight", "chiffres"]], morceaux: [en("Seven, eight, lay them straight;")], affiche: "Seven, eight, lay them straight;" },
        { images: [["ten", "chiffres"], ["hen", "ferme"]], morceaux: [en("Nine, ten, a big fat hen.")], affiche: "Nine, ten, a big fat hen." },
      ],
    ),
  },
];

export const histoireDe = (id: string) => HISTOIRES.find((h) => h.id === id);
