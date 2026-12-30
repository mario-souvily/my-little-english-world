/**
 * grammaire.ts — Niveau 5 « My first grammar » : la grammaire SANS règles ni mots savants, pour les 3-8 ans
 * (ADR-038, 28/12/2026, demande de Mario : « la grammaire, même pour ceux qui sont moins âgés »).
 *
 * PRINCIPE : l'enfant voit un dessin, entend la phrase dans SA langue (« deux chiens »), et voit la phrase anglaise
 * avec UN TROU. Il touche les mots proposés pour les écouter, choisit le bon, valide. La phrase complète est alors
 * dite par la voix enregistrée. On n'explique jamais la règle : elle se devine par la répétition (a banana, an apple).
 * On ne fait JAMAIS entendre une phrase fausse : seuls les mots à choisir sont dits, puis la phrase juste.
 * ÉCRITURE d'un exercice : "phrase anglaise|mot à trouver|mauvais mots (virgules)|mot@catégorie de l'image|français|espagnol"
 *   - le mot à trouver doit être écrit dans la phrase exactement de la même façon (majuscule comprise) ;
 *   - l'image est celle d'un mot du vocabulaire (erreur au build s'il n'existe pas) ;
 *   - niveau « petit » : le bon mot et le PREMIER mauvais seulement ; « grand » : tous.
 * Une leçon = 4 à 6 exercices ; les deux premiers servent aussi de MODÈLES écoutés avant de jouer : ils doivent
 * montrer les deux formes (one dog / two dogs).
 * Identifiants des leçons : « <clé de l'île>-<n°> » (g-pluriel-1…) : NE LES CHANGE PAS (progrès enregistrés).
 * VOIX : phrases et mots à choisir sont enregistrés (scripts/voix) : refais les voix après un changement.
 */
import { ILES, type Mot } from "@/contenus/vocabulaire";

export interface ExerciceGrammaire {
  phrase: string;
  trou: string;
  faux: string[];
  image: Mot;
  fr: string;
  es: string;
}
export interface IleGrammaire {
  cle: string;
  titreEn: string;
  titreFr: string;
  titreEs: string;
  couleur: string;
  emoji: string;
  lecons: ExerciceGrammaire[][];
}

function ex(ligne: string): ExerciceGrammaire {
  const [phrase, trou, faux, image, fr, es] = ligne.split("|");
  const [en, cat] = image.split("@");
  const mot = ILES.find((i) => i.cle === cat)?.lecons.flatMap((l) => l.mots).find((x) => x.en === en);
  if (!mot) throw new Error(`grammaire.ts : image inconnue « ${image} »`);
  if (!new RegExp(`(^|[^A-Za-z'])${trou.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^A-Za-z'])`).test(phrase)) throw new Error(`grammaire.ts : « ${trou} » n'est pas un mot de « ${phrase} »`);
  return { phrase, trou, faux: faux.split(","), image: mot, fr, es };
}
const ile = (cle: string, titres: string, couleur: string, emoji: string, lecons: string[][]): IleGrammaire => {
  const [titreEn, titreFr, titreEs] = titres.split("|");
  return { cle, titreEn, titreFr, titreEs, couleur, emoji, lecons: lecons.map((l) => l.map(ex)) };
};

/**
 * La règle de chaque île, en une phrase : [français, espagnol]. L'enfant ne la voit JAMAIS pendant la leçon (ADR-038 :
 * la grammaire se devine). Elle sert au MÉMO (Memo.tsx, ADR-041), que l'enfant qui sait lire ou son parent consulte
 * hors leçon, et au palier 1 de My English World (src/grands/contenu.ts). Une règle par île : le test le vérifie.
 */
export const REGLES_GRAMMAIRE: Record<string, [string, string]> = {
  "g-pluriel": ["Pour dire « plusieurs », on ajoute presque toujours un S à la fin du mot : one cat, two cats. Et ce S se prononce.", "Para decir «varios», casi siempre se añade una S al final: one cat, two cats. Y esa S se pronuncia."],
  "g-a-an": ["« Un » ou « une » se dit A. Devant un mot qui commence par un son de voyelle (a, e, i, o, u), on dit AN : a banana, an apple.", "«Un» o «una» se dice A. Delante de una palabra que empieza por sonido de vocal se dice AN: a banana, an apple."],
  "g-il-elle": ["HE pour un garçon ou un homme, SHE pour une fille ou une femme, IT pour un animal ou une chose.", "HE para un chico o un hombre, SHE para una chica o una mujer, IT para un animal o una cosa."],
  "g-etre": ["Le verbe être : I AM, he / she / it IS, we / you / they ARE. Une seule chose : is. Plusieurs : are.", "El verbo ser o estar: I AM, he / she / it IS, we / you / they ARE. Una sola cosa: is. Varias: are."],
  "g-aime": ["Au présent, le verbe prend un S avec he, she ou it : I like, mais Max likes.", "En presente, el verbo lleva una S con he, she o it: I like, pero Max likes."],
  "g-peut": ["CAN veut dire « savoir faire » ou « pouvoir ». Le contraire est CAN'T. Le verbe qui suit ne change jamais : she can swim.", "CAN significa «saber hacer» o «poder». Lo contrario es CAN'T. El verbo que sigue no cambia nunca: she can swim."],
  "g-ou": ["IN = dans, ON = sur, UNDER = sous. On les place avant le lieu : on the chair.", "IN = dentro de, ON = encima de, UNDER = debajo de. Van delante del lugar: on the chair."],
  "g-questions": ["WHAT = quoi, WHO = qui, WHERE = où. Le mot de la question se met au début.", "WHAT = qué, WHO = quién, WHERE = dónde. La palabra de la pregunta va al principio."],
};

export const ILES_GRAMMAIRE: IleGrammaire[] = [
  ile("g-pluriel", "One or many?|Un ou plusieurs ?|¿Uno o varios?", "#5BA8F0", "🐾", [
    ["one dog|dog|dogs|dog@animaux|un chien|un perro", "two dogs|dogs|dog|two dogs@combien|deux chiens|dos perros", "one apple|apple|apples|apple@fruits|une pomme|una manzana", "four apples|apples|apple|four apples@combien|quatre pommes|cuatro manzanas", "five stars|stars|star|five stars@combien|cinq étoiles|cinco estrellas"],
    ["one cat|cat|cats|cat@animaux|un chat|un gato", "three cats|cats|cat|three cats@combien|trois chats|tres gatos", "one egg|egg|eggs|egg@aliments|un œuf|un huevo", "six eggs|eggs|egg|six eggs@combien|six œufs|seis huevos", "one star|star|stars|star@temps|une étoile|una estrella", "ten fingers|fingers|finger|ten fingers@combien|dix doigts|diez dedos"],
  ]),
  ile("g-a-an", "A or an?|A ou an ?|¿A o an?", "#EC407A", "🍎", [
    ["a banana|a|an|banana@fruits|une banane|un plátano", "an apple|an|a|apple@fruits|une pomme|una manzana", "an orange|an|a|orange@fruits|une orange|una naranja", "a pear|a|an|pear@fruits|une poire|una pera", "an egg|an|a|egg@aliments|un œuf|un huevo"],
    ["a cat|a|an|cat@animaux|un chat|un gato", "an elephant|an|a|elephant@sauvages|un éléphant|un elefante", "an ant|an|a|ant@petites-betes|une fourmi|una hormiga", "a lion|a|an|lion@sauvages|un lion|un león", "an ice cream|an|a|ice cream@gouter|une glace|un helado", "an onion|an|a|onion@legumes|un oignon|una cebolla"],
  ]),
  ile("g-il-elle", "He, she or it?|Il ou elle ?|¿Él o ella?", "#A77BE0", "👪", [
    ["She is my mummy.|She|He,It|mummy@famille|C'est ma maman. Elle…|Es mi mamá. Ella…", "He is my daddy.|He|She,It|daddy@famille|C'est mon papa. Il…|Es mi papá. Él…", "She is my grandma.|She|He,It|grandma@famille|C'est ma mamie. Elle…|Es mi abuela. Ella…", "He is my grandpa.|He|She,It|grandpa@famille|C'est mon papi. Il…|Es mi abuelo. Él…"],
    ["She is my sister.|She|He,It|sister@famille|C'est ma sœur. Elle…|Es mi hermana. Ella…", "He is my brother.|He|She,It|brother@famille|C'est mon frère. Il…|Es mi hermano. Él…", "It is a dog.|It|She,He|dog@animaux|C'est un chien.|Es un perro.", "It is a ball.|It|He,She|ball@objets|C'est un ballon.|Es una pelota.", "It is a book.|It|She,He|book@objets|C'est un livre.|Es un libro."],
  ]),
  ile("g-etre", "Is or are?|Is ou are ?|¿Is o are?", "#26A69A", "⚖️", [
    ["The cat is black.|is|are|a black cat@couleur-nom|Le chat est noir.|El gato es negro.", "The apples are red.|are|is|four apples@combien|Les pommes sont rouges.|Las manzanas son rojas.", "The frog is green.|is|are|a green frog@couleur-nom|La grenouille est verte.|La rana es verde.", "The stars are yellow.|are|is|five stars@combien|Les étoiles sont jaunes.|Las estrellas son amarillas.", "The bear is brown.|is|are|a brown bear@couleur-nom|L'ours est marron.|El oso es marrón."],
    ["The eggs are white.|are|is|six eggs@combien|Les œufs sont blancs.|Los huevos son blancos.", "The mouse is small.|is|are|small@contraires|La souris est petite.|El ratón es pequeño.", "The dogs are friends.|are|is|two dogs@combien|Les chiens sont amis.|Los perros son amigos.", "It is sunny.|is|are|sunny@meteo|Il y a du soleil.|Hace sol.", "The cats are on the bed.|are|is|three cats@combien|Les chats sont sur le lit.|Los gatos están en la cama."],
  ]),
  ile("g-aime", "I like, Max likes|J'aime, il aime|Me gusta, le gusta", "#EF5350", "❤️", [
    ["I like apples.|like|likes|I like apples.@j-aime|J'aime les pommes.|Me gustan las manzanas.", "Max likes apples.|likes|like|apple@fruits|Max aime les pommes.|A Max le gustan las manzanas.", "I like cats.|like|likes|I like cats.@j-aime|J'aime les chats.|Me gustan los gatos.", "Lily likes fish.|likes|like|fish@animaux|Lily aime le poisson.|A Lily le gusta el pescado.", "Max likes cake.|likes|like|cake@gouter|Max aime le gâteau.|A Max le gusta la tarta."],
    ["I like chocolate.|like|likes|I like chocolate.@j-aime|J'aime le chocolat.|Me gusta el chocolate.", "Lily likes milk.|likes|like|milk@gouter|Lily aime le lait.|A Lily le gusta la leche.", "I like ice cream.|like|likes|I like ice cream.@j-aime|J'aime la glace.|Me gusta el helado.", "Max likes pizza.|likes|like|pizza@aliments|Max aime la pizza.|A Max le gusta la pizza.", "Lily likes bananas.|likes|like|banana@fruits|Lily aime les bananes.|A Lily le gustan los plátanos."],
  ]),
  ile("g-peut", "Can or can't?|Il sait ou il ne sait pas ?|¿Sabe o no sabe?", "#66BB6A", "🐟", [
    ["A fish can swim.|can|can't|fish@animaux|Un poisson sait nager.|Un pez sabe nadar.", "A fish can't run.|can't|can|fish@animaux|Un poisson ne sait pas courir.|Un pez no sabe correr.", "A bird can sing.|can|can't|bird@animaux|Un oiseau sait chanter.|Un pájaro sabe cantar.", "A snail can't jump.|can't|can|snail@petites-betes|Un escargot ne sait pas sauter.|Un caracol no sabe saltar.", "A rabbit can jump.|can|can't|rabbit@animaux|Un lapin sait sauter.|Un conejo sabe saltar."],
    ["A horse can run.|can|can't|horse@ferme|Un cheval sait courir.|Un caballo sabe correr.", "A baby can't read.|can't|can|baby@famille|Un bébé ne sait pas lire.|Un bebé no sabe leer.", "A duck can swim.|can|can't|duck@ferme|Un canard sait nager.|Un pato sabe nadar.", "A cow can't sing.|can't|can|cow@ferme|Une vache ne sait pas chanter.|Una vaca no sabe cantar.", "A monkey can jump.|can|can't|monkey@sauvages|Un singe sait sauter.|Un mono sabe saltar."],
  ]),
  ile("g-ou", "In, on or under?|Dans, sur ou sous ?|¿Dentro, encima o debajo?", "#8D6E63", "📦", [
    ["The cat is on the chair.|on|under,in|The cat is on the chair.@ou|Le chat est sur la chaise.|El gato está encima de la silla.", "The cat is under the chair.|under|on,in|The cat is under the chair.@ou|Le chat est sous la chaise.|El gato está debajo de la silla.", "The ball is in the basket.|in|on,under|The ball is in the basket.@ou|Le ballon est dans le panier.|La pelota está dentro de la cesta.", "The ball is on the box.|on|in,under|The ball is on the box.@ou|Le ballon est sur la boîte.|La pelota está encima de la caja."],
    ["The teddy bear is on the bed.|on|under,in|The teddy bear is on the bed.@ou|Le nounours est sur le lit.|El osito está encima de la cama.", "The mouse is under the bed.|under|on,in|The mouse is under the bed.@ou|La souris est sous le lit.|El ratón está debajo de la cama.", "The ball is in the basket.|in|under,on|The ball is in the basket.@ou|Le ballon est dans le panier.|La pelota está dentro de la cesta.", "The cat is under the chair.|under|in,on|The cat is under the chair.@ou|Le chat est sous la chaise.|El gato está debajo de la silla."],
  ]),
  ile("g-questions", "Who, what, where?|Qui, quoi, où ?|¿Quién, qué, dónde?", "#F08A3C", "❓", [
    ["What is it? It's a ball.|What|Who,Where|ball@objets|Qu'est-ce que c'est ? C'est un ballon.|¿Qué es? Es una pelota.", "Who is it? It's my mummy.|Who|What,Where|mummy@famille|Qui est-ce ? C'est ma maman.|¿Quién es? Es mi mamá.", "Where is the cat? It's under the chair.|Where|What,Who|The cat is under the chair.@ou|Où est le chat ? Il est sous la chaise.|¿Dónde está el gato? Está debajo de la silla.", "What is it? It's a book.|What|Who,Where|book@objets|Qu'est-ce que c'est ? C'est un livre.|¿Qué es? Es un libro.", "Who is it? It's my daddy.|Who|What,Where|daddy@famille|Qui est-ce ? C'est mon papa.|¿Quién es? Es mi papá."],
    ["Where is the ball? It's in the basket.|Where|Who,What|The ball is in the basket.@ou|Où est le ballon ? Il est dans le panier.|¿Dónde está la pelota? Está dentro de la cesta.", "Who is it? It's my grandma.|Who|Where,What|grandma@famille|Qui est-ce ? C'est ma mamie.|¿Quién es? Es mi abuela.", "What is it? It's an apple.|What|Where,Who|apple@fruits|Qu'est-ce que c'est ? C'est une pomme.|¿Qué es? Es una manzana.", "Where is the teddy bear? It's on the bed.|Where|What,Who|The teddy bear is on the bed.@ou|Où est le nounours ? Il est sur le lit.|¿Dónde está el osito? Está encima de la cama."],
  ]),
];
