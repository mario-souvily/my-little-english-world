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
 * ÉTAT AU 28/12/2026 : paliers 1 et 2 écrits ; paliers 3 à 6 annoncés (« Bientôt »), à écrire.
 *
 * IDENTIFIANTS des étapes : « p<palier>-<section>-<clé> » (p2-g-negation, p1-v-couleurs-1…). NE LES CHANGE PAS :
 * les étoiles enregistrées y sont attachées (Progres.lecons, stockage.ts).
 * VOIX : tous les textes anglais d'ici sont enregistrés (scripts/voix/textes.ts lit ce fichier).
 */
import { DIALOGUES, type Dialogue } from "@/contenus/dialogues";
import { ILES_GRAMMAIRE } from "@/contenus/grammaire";
import { HISTOIRES_SIMPLES } from "@/contenus/histoires-simples";
import { ILES } from "@/contenus/vocabulaire";

export type Tranche = "9-11" | "12-15";
export interface MotG { en: string; fr: string; es: string; image?: [string, string] }
export interface Trou { phrase: string; trou: string; faux: string[]; fr: string; es: string }
export interface Phrase { en: string; fr: string; es: string }
export type Section = "v" | "g" | "e" | "l" | "s";
export interface Etape {
  id: string;
  section: Section | "bilan";
  titreEn: string;
  titreFr: string;
  titreEs: string;
  emoji: string;
  mots?: MotG[];
  regle?: { fr: string; es: string };
  trous?: Trou[];
  dialogue?: Dialogue;
  texte?: Phrase[];
  questions?: { en: string; choix: string[] }[];
  phrases?: Phrase[];
}
export interface Palier { n: number; nom: string; cadre: string; fr: string; es: string; etapes: Etape[] }

export const SECTIONS: Record<Section, { en: string; fr: string; es: string; emoji: string; couleur: string }> = {
  v: { en: "Vocabulary", fr: "Vocabulaire", es: "Vocabulario", emoji: "📚", couleur: "#4F8CFF" },
  g: { en: "Grammar", fr: "Grammaire", es: "Gramática", emoji: "🧩", couleur: "#A66BFF" },
  e: { en: "Listening", fr: "Écoute", es: "Escucha", emoji: "🎧", couleur: "#19B88A" },
  l: { en: "Reading", fr: "Lecture", es: "Lectura", emoji: "📖", couleur: "#FF9F43" },
  s: { en: "Speaking", fr: "Parler", es: "Hablar", emoji: "🎙️", couleur: "#FF5E7E" },
};

const t3 = (x: string) => { const [a, b, c] = x.split("|"); return { en: a, fr: b, es: c }; };
const mots = (lignes: string[]): MotG[] => lignes.map(t3);
const trous = (lignes: string[]): Trou[] => lignes.map((l) => { const [phrase, trou, faux, fr, es] = l.split("|"); return { phrase, trou, faux: faux.split(","), fr, es }; });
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

/* ================= PALIER 2 : contenu écrit pour les 9-15 ans ================= */
const v2 = (cle: string, titres: string, emoji: string, lignes: string[]): Etape => ({ id: `p2-v-${cle}`, section: "v", ...titres3(titres), emoji, mots: mots(lignes) });
const titres3 = (x: string) => { const [titreEn, titreFr, titreEs] = x.split("|"); return { titreEn, titreFr, titreEs }; };
const g2 = (cle: string, titres: string, emoji: string, regle: string, lignes: string[]): Etape => ({ id: `p2-g-${cle}`, section: "g", ...titres3(titres), emoji, regle: { fr: regle.split("|")[0], es: regle.split("|")[1] }, trous: trous(lignes) });
const l2 = (cle: string, titres: string, emoji: string, lignes: string[], questions: [string, string[]][]): Etape => ({ id: `p2-l-${cle}`, section: "l", ...titres3(titres), emoji, texte: lignes.map(t3), questions: questions.map(([en, choix]) => ({ en, choix })) });
const rep = (lignes: string[]) => lignes.map((l) => { const [qui, en, fr, es] = l.split("|"); return { qui: qui === "L" ? ("lily" as const) : ("max" as const), en, fr, es }; });
const e2 = (id: string, titres: string, emoji: string, lignes: string[], questions: [string, string[]][]): Etape => {
  const tt = titres3(titres);
  return { id: `p2-e-${id}`, section: "e", ...tt, emoji, dialogue: { id: `g2-${id}`, ...tt, emoji, repliques: rep(lignes), questions: questions.map(([q, choix]) => ({ ...t3(q), choix: choix.map((en) => ({ en })) })) } };
};
const ETAPES_2: Etape[] = [
  v2("matieres", "School subjects|Les matières|Las asignaturas", "🏫", ["maths|les maths|las matemáticas", "English|l'anglais|el inglés", "French|le français|el francés", "history|l'histoire|la historia", "geography|la géographie|la geografía", "science|les sciences|las ciencias", "art|les arts plastiques|el arte", "music|la musique|la música", "PE|le sport (EPS)|la educación física", "break|la récréation|el recreo"]),
  v2("sports", "Sports|Les sports|Los deportes", "⚽", ["football|le football|el fútbol", "basketball|le basket|el baloncesto", "tennis|le tennis|el tenis", "swimming|la natation|la natación", "running|la course à pied|correr", "cycling|le vélo|el ciclismo", "dancing|la danse|el baile", "skiing|le ski|el esquí", "a team|une équipe|un equipo", "a match|un match|un partido"]),
  v2("loisirs", "Hobbies|Les loisirs|Las aficiones", "🎮", ["reading|la lecture|leer", "drawing|le dessin|dibujar", "video games|les jeux vidéo|los videojuegos", "cooking|la cuisine|cocinar", "singing|le chant|cantar", "taking photos|prendre des photos|hacer fotos", "watching films|regarder des films|ver películas", "playing the guitar|jouer de la guitare|tocar la guitarra", "shopping|faire les magasins|ir de compras", "camping|le camping|ir de acampada"]),
  v2("ville", "In town|En ville|En la ciudad", "🏙️", ["a street|une rue|una calle", "a shop|un magasin|una tienda", "a supermarket|un supermarché|un supermercado", "a park|un parc|un parque", "a cinema|un cinéma|un cine", "a library|une bibliothèque|una biblioteca", "a restaurant|un restaurant|un restaurante", "a station|une gare|una estación", "a hospital|un hôpital|un hospital", "a bridge|un pont|un puente"]),
  v2("journee", "My day|Ma journée|Mi día", "⏰", ["I wake up|je me réveille|me despierto", "I get up|je me lève|me levanto", "I have a shower|je prends une douche|me ducho", "I get dressed|je m'habille|me visto", "I have breakfast|je prends mon petit-déjeuner|desayuno", "I go to school|je vais à l'école|voy al colegio", "I do my homework|je fais mes devoirs|hago los deberes", "I have dinner|je dîne|ceno", "I go to bed|je vais au lit|me voy a la cama", "every day|tous les jours|todos los días"]),
  v2("personnes", "Describing people|Décrire quelqu'un|Describir a alguien", "🧑", ["tall|grand (de taille)|alto", "short|petit (de taille)|bajo", "young|jeune|joven", "old|vieux, âgé|mayor", "funny|drôle|gracioso", "kind|gentil|amable", "shy|timide|tímido", "clever|intelligent|listo", "strong|fort|fuerte", "friendly|sympathique|simpático"]),
  g2("present", "Present simple|Le présent|El presente", "⏱️", "Au présent, le verbe ne change pas… sauf avec he, she ou it : on ajoute S (ou ES après ch, sh, o). I play, she plays ; I watch, he watches.|En presente, el verbo no cambia… salvo con he, she o it: se añade S (o ES después de ch, sh, o). I play, she plays; I watch, he watches.", ["I play football.|play|plays|Je joue au football.|Juego al fútbol.", "She plays tennis.|plays|play|Elle joue au tennis.|Ella juega al tenis.", "He likes maths.|likes|like|Il aime les maths.|Le gustan las matemáticas.", "They like music.|like|likes|Ils aiment la musique.|Les gusta la música.", "My brother watches films.|watches|watch|Mon frère regarde des films.|Mi hermano ve películas.", "We go to school.|go|goes|Nous allons à l'école.|Vamos al colegio."]),
  g2("negation", "Don't and doesn't|La négation|La negación", "🚫", "Pour dire « ne… pas » : DON'T devant le verbe. Avec he, she ou it : DOESN'T, et le verbe perd son S. I don't like, she doesn't like.|Para decir «no»: DON'T delante del verbo. Con he, she o it: DOESN'T, y el verbo pierde la S. I don't like, she doesn't like.", ["I don't like tennis.|don't|doesn't|Je n'aime pas le tennis.|No me gusta el tenis.", "He doesn't like maths.|doesn't|don't|Il n'aime pas les maths.|No le gustan las matemáticas.", "We don't play football.|don't|doesn't|Nous ne jouons pas au football.|No jugamos al fútbol.", "She doesn't eat meat.|doesn't|don't|Elle ne mange pas de viande.|Ella no come carne.", "They don't live here.|don't|doesn't|Ils n'habitent pas ici.|No viven aquí.", "My dog doesn't sleep in my bed.|doesn't|don't|Mon chien ne dort pas dans mon lit.|Mi perro no duerme en mi cama."]),
  g2("questions", "Do and does|Poser une question|Hacer una pregunta", "❓", "Pour poser une question au présent, on commence par DO. Avec he, she ou it : DOES. Do you like… ? Does she play… ?|Para preguntar en presente se empieza por DO. Con he, she o it: DOES. Do you like…? Does she play…?", ["Do you like pizza?|Do|Does|Tu aimes la pizza ?|¿Te gusta la pizza?", "Does she play tennis?|Does|Do|Elle joue au tennis ?|¿Ella juega al tenis?", "Do they live in London?|Do|Does|Ils habitent à Londres ?|¿Viven en Londres?", "Does your brother like sport?|Does|Do|Ton frère aime le sport ?|¿A tu hermano le gusta el deporte?", "Do we have English today?|Do|Does|On a anglais aujourd'hui ?|¿Tenemos inglés hoy?", "Does it rain a lot?|Does|Do|Il pleut beaucoup ?|¿Llueve mucho?"]),
  g2("continu", "Right now|En ce moment|Ahora mismo", "🎬", "Pour dire ce qu'on est EN TRAIN de faire : am / is / are + le verbe en ING. I am reading, she is swimming, they are playing.|Para decir lo que se ESTÁ haciendo: am / is / are + el verbo en ING. I am reading, she is swimming, they are playing.", ["I am reading a book.|am|is,are|Je suis en train de lire un livre.|Estoy leyendo un libro.", "She is swimming.|is|am,are|Elle est en train de nager.|Ella está nadando.", "They are playing football.|are|is,am|Ils sont en train de jouer au football.|Están jugando al fútbol.", "We are watching a film.|are|is,am|Nous regardons un film.|Estamos viendo una película.", "He is doing his homework.|is|are,am|Il fait ses devoirs.|Está haciendo los deberes.", "You are singing.|are|is,am|Tu es en train de chanter.|Estás cantando."]),
  g2("possessifs", "My, your, his, her|Mon, ton, son|Mi, tu, su", "👜", "MY = mon, ma, mes. YOUR = ton, ta, tes. HIS = à lui. HER = à elle. OUR = notre, nos. THEIR = leur, leurs. En anglais, on regarde QUI possède, pas l'objet.|MY = mi, mis. YOUR = tu, tus. HIS = de él. HER = de ella. OUR = nuestro. THEIR = de ellos. En inglés se mira QUIÉN posee, no el objeto.", ["This is my brother. His name is Tom.|His|Her,Their|Voici mon frère. Il s'appelle Tom.|Este es mi hermano. Se llama Tom.", "This is my sister. Her name is Anna.|Her|His,Our|Voici ma sœur. Elle s'appelle Anna.|Esta es mi hermana. Se llama Anna.", "I have a cat. My cat is black.|My|Your,His|J'ai un chat. Mon chat est noir.|Tengo un gato. Mi gato es negro.", "You have a bike. Your bike is red.|Your|My,Her|Tu as un vélo. Ton vélo est rouge.|Tienes una bici. Tu bici es roja.", "We have a dog. Our dog is big.|Our|Their,His|Nous avons un chien. Notre chien est grand.|Tenemos un perro. Nuestro perro es grande.", "They have a house. Their house is old.|Their|Our,Her|Ils ont une maison. Leur maison est vieille.|Tienen una casa. Su casa es vieja."]),
  g2("ilya", "There is, there are|Il y a|Hay", "📍", "« Il y a » : THERE IS pour une seule chose, THERE ARE pour plusieurs.|«Hay»: THERE IS para una sola cosa, THERE ARE para varias.", ["There is a park in my town.|is|are|Il y a un parc dans ma ville.|Hay un parque en mi ciudad.", "There are two cinemas.|are|is|Il y a deux cinémas.|Hay dos cines.", "There is a library.|is|are|Il y a une bibliothèque.|Hay una biblioteca.", "There are many shops.|are|is|Il y a beaucoup de magasins.|Hay muchas tiendas.", "There is a bridge.|is|are|Il y a un pont.|Hay un puente.", "There are three restaurants.|are|is|Il y a trois restaurants.|Hay tres restaurantes."]),
  g2("avoir", "Have got|Avoir|Tener", "🎒", "Pour dire ce qu'on possède : HAVE GOT. Avec he, she ou it : HAS GOT. I have got a brother, she has got a cat.|Para decir lo que se tiene: HAVE GOT. Con he, she o it: HAS GOT. I have got a brother, she has got a cat.", ["I have got a brother.|have|has|J'ai un frère.|Tengo un hermano.", "She has got a cat.|has|have|Elle a un chat.|Ella tiene un gato.", "We have got a big house.|have|has|Nous avons une grande maison.|Tenemos una casa grande.", "He has got blue eyes.|has|have|Il a les yeux bleus.|Tiene los ojos azules.", "They have got two dogs.|have|has|Ils ont deux chiens.|Tienen dos perros.", "My friend has got a new bike.|has|have|Mon ami a un nouveau vélo.|Mi amigo tiene una bici nueva."]),
  g2("temps", "In, on, at|Les mots du temps|Las palabras del tiempo", "📅", "ON devant un jour (on Monday). AT devant une heure, et at night (at seven o'clock). IN devant un moment de la journée, un mois, une saison (in the morning, in summer).|ON delante de un día (on Monday). AT delante de una hora, y at night. IN delante de una parte del día, un mes o una estación (in the morning, in summer).", ["I play tennis on Monday.|on|in,at|Je joue au tennis le lundi.|Juego al tenis los lunes.", "School starts at eight o'clock.|at|on,in|L'école commence à huit heures.|El colegio empieza a las ocho.", "I have breakfast in the morning.|in|on,at|Je prends mon petit-déjeuner le matin.|Desayuno por la mañana.", "We go shopping on Saturday.|on|at,in|Nous faisons les magasins le samedi.|Vamos de compras los sábados.", "I read in bed at night.|at|in,on|Je lis au lit le soir.|Leo en la cama por la noche.", "We go camping in summer.|in|at,on|Nous faisons du camping en été.|Vamos de acampada en verano."]),
  e2("college", "At school|Au collège|En el colegio", "🏫", ["L|What's your favourite subject?|Quelle est ta matière préférée ?|¿Cuál es tu asignatura favorita?", "M|I like science. And you?|J'aime les sciences. Et toi ?|Me gustan las ciencias. ¿Y a ti?", "L|I love art. I don't like maths.|J'adore les arts plastiques. Je n'aime pas les maths.|Me encanta el arte. No me gustan las matemáticas.", "M|Do we have English today?|On a anglais aujourd'hui ?|¿Tenemos inglés hoy?", "L|Yes, at ten o'clock.|Oui, à dix heures.|Sí, a las diez.", "M|Great! I like English.|Super ! J'aime l'anglais.|¡Genial! Me gusta el inglés."], [["What is Lily's favourite subject?|Quelle est la matière préférée de Lily ?|¿Cuál es la asignatura favorita de Lily?", ["Art", "Maths", "Science"]], ["When is the English lesson?|À quelle heure est le cours d'anglais ?|¿A qué hora es la clase de inglés?", ["At ten o'clock", "At eight o'clock", "On Saturday"]]]),
  e2("sport", "Sport|Le sport|El deporte", "⚽", ["M|Do you play football?|Tu joues au football ?|¿Juegas al fútbol?", "L|No, I don't. I play tennis.|Non. Je joue au tennis.|No. Juego al tenis.", "M|When do you play?|Tu joues quand ?|¿Cuándo juegas?", "L|On Wednesday and on Saturday.|Le mercredi et le samedi.|Los miércoles y los sábados.", "M|My sister plays tennis too.|Ma sœur aussi joue au tennis.|Mi hermana también juega al tenis.", "L|Let's play together!|Jouons ensemble !|¡Vamos a jugar juntos!"], [["Does Lily play football?|Lily joue-t-elle au football ?|¿Lily juega al fútbol?", ["No, she doesn't", "Yes, she does", "On Monday"]], ["Who plays tennis too?|Qui joue aussi au tennis ?|¿Quién juega también al tenis?", ["Max's sister", "Max's brother", "The teacher"]]]),
  e2("ville", "In town|En ville|En la ciudad", "🏙️", ["L|Excuse me, where is the cinema?|Excuse-moi, où est le cinéma ?|Perdona, ¿dónde está el cine?", "M|It's next to the park.|Il est à côté du parc.|Está al lado del parque.", "L|Is there a library in this town?|Il y a une bibliothèque dans cette ville ?|¿Hay una biblioteca en esta ciudad?", "M|Yes, there is. It's in this street.|Oui. Elle est dans cette rue.|Sí. Está en esta calle.", "L|Thank you very much!|Merci beaucoup !|¡Muchas gracias!", "M|You're welcome!|De rien !|¡De nada!"], [["Where is the cinema?|Où est le cinéma ?|¿Dónde está el cine?", ["Next to the park", "Next to the station", "In the library"]], ["Is there a library?|Y a-t-il une bibliothèque ?|¿Hay una biblioteca?", ["Yes, there is", "No, there isn't", "There are two"]]]),
  e2("weekend", "The weekend|Le week-end|El fin de semana", "🎬", ["M|What are you doing?|Qu'est-ce que tu fais ?|¿Qué estás haciendo?", "L|I am watching a film. And you?|Je regarde un film. Et toi ?|Estoy viendo una película. ¿Y tú?", "M|I am doing my homework.|Je fais mes devoirs.|Estoy haciendo los deberes.", "L|On Sunday? Oh no!|Un dimanche ? Oh non !|¿Un domingo? ¡Oh, no!", "M|Yes. I have a maths test on Monday.|Oui. J'ai un contrôle de maths lundi.|Sí. Tengo un examen de matemáticas el lunes.", "L|Good luck, Max!|Bonne chance, Max !|¡Buena suerte, Max!"], [["What is Lily doing?|Que fait Lily ?|¿Qué está haciendo Lily?", ["She is watching a film", "She is doing her homework", "She is playing tennis"]], ["When is the maths test?|Quand est le contrôle de maths ?|¿Cuándo es el examen de matemáticas?", ["On Monday", "On Sunday", "At ten o'clock"]]]),
  l2("journee", "My school day|Ma journée de collège|Mi día de colegio", "🎒", ["My name is Emma. I am twelve.|Je m'appelle Emma. J'ai douze ans.|Me llamo Emma. Tengo doce años.", "I get up at seven o'clock and I have breakfast.|Je me lève à sept heures et je prends mon petit-déjeuner.|Me levanto a las siete y desayuno.", "School starts at eight o'clock.|L'école commence à huit heures.|El colegio empieza a las ocho.", "My favourite subject is science, but I don't like history.|Ma matière préférée, ce sont les sciences, mais je n'aime pas l'histoire.|Mi asignatura favorita son las ciencias, pero no me gusta la historia.", "After school, I do my homework and I play basketball.|Après l'école, je fais mes devoirs et je joue au basket.|Después del colegio hago los deberes y juego al baloncesto."], [["How old is Emma?", ["Twelve", "Ten", "Seven"]], ["What time does school start?", ["At eight o'clock", "At seven o'clock", "At ten o'clock"]], ["What does Emma do after school?", ["Her homework and basketball", "She watches films", "She goes shopping"]]]),
  l2("ami", "My best friend|Mon meilleur ami|Mi mejor amigo", "🧑‍🤝‍🧑", ["My best friend is Leo.|Mon meilleur ami s'appelle Leo.|Mi mejor amigo es Leo.", "He is tall and very funny.|Il est grand et très drôle.|Es alto y muy gracioso.", "He has got a brother and two dogs.|Il a un frère et deux chiens.|Tiene un hermano y dos perros.", "Leo likes video games, but he doesn't like football.|Leo aime les jeux vidéo, mais il n'aime pas le football.|A Leo le gustan los videojuegos, pero no le gusta el fútbol.", "On Saturday, we go to the park together.|Le samedi, nous allons au parc ensemble.|Los sábados vamos juntos al parque."], [["What is Leo like?", ["Tall and funny", "Short and shy", "Old and strong"]], ["What has Leo got?", ["A brother and two dogs", "A sister and a cat", "Two brothers"]], ["What doesn't Leo like?", ["Football", "Video games", "The park"]]]),
  l2("ville", "My town|Ma ville|Mi ciudad", "🏙️", ["I live in a small town.|J'habite dans une petite ville.|Vivo en una ciudad pequeña.", "There is a park, a library and a cinema.|Il y a un parc, une bibliothèque et un cinéma.|Hay un parque, una biblioteca y un cine.", "There are many shops in my street.|Il y a beaucoup de magasins dans ma rue.|Hay muchas tiendas en mi calle.", "There isn't a hospital, but there is a station.|Il n'y a pas d'hôpital, mais il y a une gare.|No hay hospital, pero hay una estación.", "I like my town because it is friendly.|J'aime ma ville parce qu'elle est accueillante.|Me gusta mi ciudad porque es acogedora."], [["Is the town big?", ["No, it is small", "Yes, it is big", "We don't know"]], ["What is there in the street?", ["Many shops", "A hospital", "Two cinemas"]], ["Is there a hospital?", ["No, there isn't", "Yes, there is", "There are two"]]]),
  l2("weekend", "My weekend|Mon week-end|Mi fin de semana", "🛼", ["On Saturday morning, I play tennis with my sister.|Le samedi matin, je joue au tennis avec ma sœur.|Los sábados por la mañana juego al tenis con mi hermana.", "In the afternoon, we go shopping in town.|L'après-midi, nous faisons les magasins en ville.|Por la tarde vamos de compras por la ciudad.", "On Sunday, I get up at ten o'clock.|Le dimanche, je me lève à dix heures.|Los domingos me levanto a las diez.", "My dad cooks and we have a big dinner.|Mon père cuisine et nous faisons un grand dîner.|Mi padre cocina y hacemos una gran cena.", "At night, I read in bed.|Le soir, je lis dans mon lit.|Por la noche leo en la cama."], [["When does the writer play tennis?", ["On Saturday morning", "On Sunday", "At night"]], ["Who cooks on Sunday?", ["Dad", "The sister", "A friend"]], ["What does the writer do at night?", ["Read in bed", "Go shopping", "Play tennis"]]]),
  { id: "p2-s-moi", section: "s", titreEn: "About me", titreFr: "Parler de moi", titreEs: "Hablar de mí", emoji: "🙋", phrases: ["I am twelve.|J'ai douze ans.|Tengo doce años.", "I live in a small town.|J'habite dans une petite ville.|Vivo en una ciudad pequeña.", "I have got a brother.|J'ai un frère.|Tengo un hermano.", "My favourite subject is English.|Ma matière préférée est l'anglais.|Mi asignatura favorita es el inglés.", "I play tennis on Saturday.|Je joue au tennis le samedi.|Juego al tenis los sábados.", "I don't like maths.|Je n'aime pas les maths.|No me gustan las matemáticas."].map(t3) },
  { id: "p2-s-questions", section: "s", titreEn: "Asking questions", titreFr: "Poser des questions", titreEs: "Hacer preguntas", emoji: "💬", phrases: ["What's your favourite subject?|Quelle est ta matière préférée ?|¿Cuál es tu asignatura favorita?", "Do you play football?|Tu joues au football ?|¿Juegas al fútbol?", "Where is the cinema?|Où est le cinéma ?|¿Dónde está el cine?", "What are you doing?|Qu'est-ce que tu fais ?|¿Qué estás haciendo?", "Is there a library in this town?|Il y a une bibliothèque dans cette ville ?|¿Hay una biblioteca en esta ciudad?", "When do you play?|Tu joues quand ?|¿Cuándo juegas?"].map(t3) },
];

const bilan = (n: number): Etape => ({ id: `p${n}-bilan`, section: "bilan", titreEn: "Level test", titreFr: "Bilan du palier", titreEs: "Prueba del nivel", emoji: "🏁" });
export const PALIERS: Palier[] = [
  { n: 1, nom: "Starter", cadre: "A1", fr: "Les bases, en accéléré", es: "Las bases, en modo rápido", etapes: [...etapesPalier1(), bilan(1)] },
  { n: 2, nom: "Explorer", cadre: "A1+", fr: "Le collège, le sport, la ville, ma journée", es: "El colegio, el deporte, la ciudad, mi día", etapes: [...ETAPES_2, bilan(2)] },
  // Paliers annoncés, À ÉCRIRE (même forme que le palier 2) : 3 Traveller (A2 : passé, voyages, nourriture),
  // 4 Adventurer (A2 : futur, comparatifs, santé, technologie), 5 Challenger (A2+ : present perfect, nature, métiers),
  // 6 Champion (début du B1 : raconter, donner son avis, textes d'une page).
  { n: 3, nom: "Traveller", cadre: "A2", fr: "Le passé, les voyages, la nourriture", es: "El pasado, los viajes, la comida", etapes: [] },
  { n: 4, nom: "Adventurer", cadre: "A2", fr: "Le futur, comparer, la santé, la technologie", es: "El futuro, comparar, la salud, la tecnología", etapes: [] },
  { n: 5, nom: "Challenger", cadre: "A2+", fr: "Raconter ce qu'on a déjà fait, la nature, les métiers", es: "Contar lo que ya se ha hecho, la naturaleza, los oficios", etapes: [] },
  { n: 6, nom: "Champion", cadre: "B1", fr: "Raconter une histoire, donner son avis", es: "Contar una historia, dar su opinión", etapes: [] },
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
