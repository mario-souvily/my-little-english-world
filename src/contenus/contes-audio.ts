/**
 * contes-audio.ts — Contes et chansons enregistrés par de VRAIES voix humaines (ADR-019, ADR-020, ADR-021).
 *
 * POURQUOI : la synthèse vocale du téléphone ne sait ni raconter ni chanter ; Mario a jugé les anciennes
 * histoires « nulles » (21/12/2026), puis il a demandé des histoires pour des TOUT-PETITS (4 et 6 ans), donc douces.
 * Tout vient de LibriVox : lu ou chanté par des volontaires, DÉDIÉ AU DOMAINE PUBLIC (librivox.org), sur des textes
 * du domaine public (Beatrix Potter, 1902-1913 ; Walter Crane). Aucune attribution n'est obligatoire ; on cite
 * quand même le lecteur (écran de fin + docs/ADR.md).
 * FICHIERS : public/audio/histoires/*.mp3 = extrait du fichier LibriVox (annonce du lecteur et fin coupées, mono,
 * 22 kHz, 28 kb/s pour les contes, 40 kb/s pour les chansons). Source et réglages : docs/ADR.md.
 * MINUTAGES : `debut` = seconde (dans le fichier recadré) où la page commence. Ils viennent d'une transcription
 * automatique (Whisper). Si tu remplaces un fichier audio, REFAIS tous les `debut`.
 * TEXTE : `anglais` = transcription automatique de ce que dit le lecteur (quelques mots peuvent être faux, noms
 * corrigés à la main) ; `francais` = résumé court pour le parent ; `affiche` = première phrase en gros.
 * RÈGLE : ne mets ici que des enregistrements au domaine public (LibriVox) ADAPTÉS AUX PETITS (pas de violence :
 * ni loup qui mange, ni fusil, ni animal qu'on écorche) ; note la source dans l'ADR.
 */
import type { Histoire } from "@/contenus/histoires";

const SOURCE_OPERA = "https://librivox.org/the-babys-opera-by-walter-crane/";
const SOURCE_NOEL_2009 = "https://librivox.org/christmas-carol-collection-2009/";
const SOURCE_NOEL_2010 = "https://librivox.org/christmas-carol-collection-2010/";
const SOURCE_POTTER = "https://librivox.org/peter-rabbit-and-other-tales-by-beatrix-potter/";

export const CONTES_AUDIO: Histoire[] = [
  // CONTES DE 1900 RETIRÉS le 26/12/2026 (ADR-036) : Mario les a jugés « beaucoup trop compliqués » pour des débutants.
  // Ils sont remplacés par les histoires d'aujourd'hui de histoires-simples.ts. Ne les remets pas sans son accord.
  // Il ne reste ici que les CHANSONS (comptines et chants de Noël).
  {
    id: "baa-baa", sorte: "comptine", titreEn: "Baa, baa, black sheep", titreFr: "Bêê, bêê, mouton noir", emoji: "🐑",
    audio: { fichier: "/audio/histoires/baa-baa.mp3", lecteur: "Carol Stripling (LibriVox)", source: "https://librivox.org/the-babys-songbook-by-walter-crane/" },
    pages: [
      { debut: 0, images: [["sheep", "ferme"]], morceaux: [], affiche: "Baa, baa, black sheep", anglais: "(music)", francais: "La musique commence. C'est la comptine du mouton noir." },
      { debut: 3.2, images: [["sheep", "ferme"], ["wool"]], morceaux: [], affiche: "Baa, baa, black sheep, have you any wool?", anglais: "Baa, baa, black sheep, have you any wool?", francais: "Mouton noir, as-tu de la laine ?" },
      { debut: 8.0, images: [["sheep", "ferme"], ["bags"]], morceaux: [], affiche: "Yes, sir, yes, sir, three bags full!", anglais: "Yes, Mary, have I, three bags full.", francais: "Oui, j'en ai trois sacs pleins !" },
      { debut: 13.0, images: [["bags"], ["sheep", "ferme"]], morceaux: [], affiche: "One for my master, one for my dame", anglais: "One for my master, and one for my dame,", francais: "Un sac pour mon maître, un pour ma dame," },
      { debut: 18.0, images: [["brother", "famille"], ["bags"]], morceaux: [], affiche: "None for the little boy!", anglais: "But none for the little boy that lives down the lane.", francais: "mais aucun pour le petit garçon qui habite au bout du chemin." },
    ],
  },
  {
    id: "hot-cross-buns", sorte: "comptine", titreEn: "Hot cross buns", titreFr: "Brioches chaudes", emoji: "🥯",
    audio: { fichier: "/audio/histoires/hot-cross-buns.mp3", lecteur: "Carol Stripling (LibriVox)", source: "https://librivox.org/the-babys-songbook-by-walter-crane/" },
    pages: [
      { debut: 0, images: [["buns"]], morceaux: [], affiche: "Hot cross buns!", anglais: "(music)", francais: "Une vieille chanson de marchand de brioches chaudes." },
      { debut: 4.0, images: [["buns"]], morceaux: [], affiche: "Hot cross buns, hot cross buns!", anglais: "Hot cross buns, hot cross buns,", francais: "Brioches chaudes, brioches chaudes," },
      { debut: 8.2, images: [["penny"], ["buns"]], morceaux: [], affiche: "One a penny, two a penny, hot cross buns!", anglais: "One a penny, two a penny, hot cross buns!", francais: "Un penny pour une, deux pennies pour deux !" },
      { debut: 12.0, images: [["buns"]], morceaux: [], affiche: "Hot cross buns, hot cross buns!", anglais: "Hot cross buns, hot cross buns,", francais: "On répète : brioches chaudes !" },
      { debut: 15.4, images: [["penny"], ["buns"]], morceaux: [], affiche: "One a penny, two a penny, hot cross buns!", anglais: "One a penny, two a penny, hot cross buns!", francais: "Un penny, deux pennies !" },
      { debut: 19.2, images: [["sister", "famille"]], morceaux: [], affiche: "If you have no daughters…", anglais: "If you have no daughters, if you have no daughters,", francais: "Si tu n'as pas de filles…" },
      { debut: 25.2, images: [["brother", "famille"], ["buns"]], morceaux: [], affiche: "…give them to your sons!", anglais: "Give them to your sons.", francais: "…donne-les à tes fils !" },
      { debut: 27.1, images: [["eat"], ["buns"]], morceaux: [], affiche: "Then you must eat them yourselves!", anglais: "But if you have none of these little elves, then you must eat them all yourselves.", francais: "Et si tu n'as ni fils ni filles, alors mange-les toi-même !" },
    ],
  },
  {
    id: "hickory-dickory", sorte: "comptine", titreEn: "Hickory, dickory, dock", titreFr: "La souris et l'horloge", emoji: "🐁",
    audio: { fichier: "/audio/histoires/hickory-dickory.mp3", lecteur: "Carol Stripling (LibriVox)", source: "https://librivox.org/the-babys-songbook-by-walter-crane/" },
    pages: [
      { debut: 0, images: [["clock", "maison"]], morceaux: [], affiche: "Hickory, dickory, dock", anglais: "(music)", francais: "Une souris monte dans une horloge : tic, tac !" },
      { debut: 3.0, images: [["clock", "maison"], ["mouse"]], morceaux: [], affiche: "Hickory, dickory, dock", anglais: "Hickory, dickory, dock,", francais: "Tic, tac, tic, tac," },
      { debut: 6.4, images: [["mouse"], ["clock", "maison"]], morceaux: [], affiche: "The mouse ran up the clock", anglais: "The mouse ran up the clock.", francais: "La souris monte sur l'horloge." },
      { debut: 8.8, images: [["clock", "maison"], ["one"]], morceaux: [], affiche: "The clock struck one!", anglais: "The clock struck one,", francais: "L'horloge sonne une heure," },
      { debut: 11.0, images: [["mouse"]], morceaux: [], affiche: "The mouse ran down!", anglais: "The mouse ran down,", francais: "et la souris redescend !" },
      { debut: 12.9, images: [["clock", "maison"], ["mouse"]], morceaux: [], affiche: "Hickory, dickory, dock", anglais: "Hickory, dickory, dock.", francais: "Tic, tac, tic, tac." },
    ],
  },
  {
    id: "mulberry-bush", sorte: "comptine", titreEn: "Here we go round the mulberry bush", titreFr: "Autour du buisson de mûres", emoji: "🌳",
    audio: { fichier: "/audio/histoires/mulberry-bush.mp3", lecteur: "Carol Stripling (LibriVox)", source: "https://librivox.org/the-babys-songbook-by-walter-crane/" },
    pages: [
      { debut: 0, images: [["bush"]], morceaux: [], affiche: "The mulberry bush", anglais: "(music)", francais: "Une ronde autour d'un buisson de mûres. Tourne et tape dans tes mains !" },
      { debut: 2.4, images: [["bush"]], morceaux: [], affiche: "Here we go round the mulberry bush", anglais: "Here we go round the mulberry bush, the mulberry bush, the mulberry bush,", francais: "On tourne autour du buisson de mûres," },
      { debut: 10.0, images: [["bush"], ["morning", "temps"]], morceaux: [], affiche: "All on a frosty morning", anglais: "Here we go round the mulberry bush, all on a frosty morning.", francais: "par un matin de gelée." },
      { debut: 14.4, images: [["hands", "corps"]], morceaux: [], affiche: "This is the way we clap our hands", anglais: "This is the way we clap our hands, this is the way we clap our hands, this is the way we clap our hands,", francais: "Voici comment on tape dans les mains !" },
      { debut: 21.6, images: [["hands", "corps"], ["morning", "temps"]], morceaux: [], affiche: "All on a frosty morning", anglais: "All on a frosty morning.", francais: "par un matin de gelée." },
    ],
  },
  {
    id: "girls-and-boys", sorte: "comptine", titreEn: "Girls and boys, come out to play", titreFr: "Les enfants, venez jouer !", emoji: "🧒",
    audio: { fichier: "/audio/histoires/girls-and-boys.mp3", lecteur: "Jenn Broda (LibriVox)", source: SOURCE_OPERA },
    pages: [
      { debut: 0.0, images: [["children"]], morceaux: [], affiche: "Come to your playfellows in the street,", anglais: "Come to your playfellows in the street,", francais: "Viens retrouver tes amis dans la rue," },
      { debut: 6.4, images: [["children"]], morceaux: [], affiche: "Come with a whoop and come with a call,", anglais: "Come with a whoop and come with a call,", francais: "viens en criant de joie," },
      { debut: 12.5, images: [["children"]], morceaux: [], affiche: "Come with a good will or not at all,", anglais: "Come with a good will or not at all,", francais: "viens de bon cœur," },
      { debut: 18.2, images: [["children"]], morceaux: [], affiche: "Up the ladder and down the wall,", anglais: "Up the ladder and down the wall,", francais: "monte à l'échelle et descends du mur," },
      { debut: 23.3, images: [["bread"]], morceaux: [], affiche: "The penny loaf will serve you all.", anglais: "The penny loaf will serve you all.", francais: "un petit pain à un penny suffira pour tous !" },
    ],
  },
  {
    id: "three-ships", sorte: "comptine", titreEn: "I saw three ships", titreFr: "J'ai vu trois bateaux", emoji: "🚢",
    audio: { fichier: "/audio/histoires/three-ships.mp3", lecteur: "Jenn Broda (LibriVox)", source: SOURCE_OPERA },
    pages: [
      { debut: 0.0, images: [["ship"], ["sea"]], morceaux: [], affiche: "I saw three ships come sailing by, sailing by, sailing by,", anglais: "I saw three ships come sailing by, sailing by, sailing by,", francais: "J'ai vu trois bateaux passer en naviguant," },
      { debut: 7.7, images: [["ship"], ["sea"]], morceaux: [], affiche: "I saw three ships come sailing by, on New Year's Day in the morning.", anglais: "I saw three ships come sailing by, on New Year's Day in the morning.", francais: "trois bateaux, le matin du jour de l'An." },
      { debut: 16.4, images: [["ship"]], morceaux: [], affiche: "And what do you think was in them then, in them then, in them then?", anglais: "And what do you think was in them then, in them then, in them then?", francais: "Et que croyez-vous qu'il y avait dedans ?" },
      { debut: 25.1, images: [["children"]], morceaux: [], affiche: "Three pretty girls were in them then, on New Year's Day in the morning.", anglais: "Three pretty girls were in them then, on New Year's Day in the morning.", francais: "Trois jolies filles étaient dedans, le matin du jour de l'An." },
      { debut: 34.2, images: [["children"]], morceaux: [], affiche: "And one could whistle and one could sing, the other play on the violin,", anglais: "And one could whistle and one could sing, the other play on the violin,", francais: "L'une savait siffler, l'autre chanter, l'autre jouer du violon," },
      { debut: 43.4, images: [["ship"]], morceaux: [], affiche: "Such joy there was at my wedding, on New Year's Day in the morning.", anglais: "Such joy there was at my wedding, on New Year's Day in the morning.", francais: "quelle joie à mon mariage, le matin du jour de l'An !" },
    ],
  },
  {
    id: "jack-horner", sorte: "comptine", titreEn: "Little Jack Horner", titreFr: "Le petit Jack Horner", emoji: "🥧",
    audio: { fichier: "/audio/histoires/jack-horner.mp3", lecteur: "Jenn Broda (LibriVox)", source: SOURCE_OPERA },
    pages: [
      { debut: 0.0, images: [["pie"]], morceaux: [], affiche: "Little Jack Horner sat in a corner,", anglais: "Little Jack Horner sat in a corner,", francais: "Le petit Jack Horner est assis dans un coin," },
      { debut: 4.2, images: [["pie"]], morceaux: [], affiche: "Eating a Christmas pie.", anglais: "Eating a Christmas pie.", francais: "il mange une tarte de Noël." },
      { debut: 6.8, images: [["plum"], ["pie"]], morceaux: [], affiche: "He put in his thumb and pulled out a plum,", anglais: "He put in his thumb and pulled out a plum,", francais: "Il met son pouce, et sort une prune," },
      { debut: 11.7, images: [["boy"]], morceaux: [], affiche: "And said, What a good boy am I!", anglais: "And said, What a good boy am I!", francais: "et dit : « Que je suis un bon garçon ! »" },
    ],
  },
  {
    id: "jolly-miller", sorte: "comptine", titreEn: "The jolly miller", titreFr: "Le meunier joyeux", emoji: "🌾",
    audio: { fichier: "/audio/histoires/jolly-miller.mp3", lecteur: "Jenn Broda (LibriVox)", source: SOURCE_OPERA },
    pages: [
      { debut: 0.0, images: [["mill"]], morceaux: [], affiche: "There was a jolly miller once, lived on the River Dee.", anglais: "There was a jolly miller once, lived on the River Dee.", francais: "Il était une fois un meunier joyeux, au bord de la rivière Dee." },
      { debut: 6.7, images: [["mill"]], morceaux: [], affiche: "He worked and sang from morn till night, no lark more blithe than he.", anglais: "He worked and sang from morn till night, no lark more blithe than he.", francais: "Il travaillait et chantait du matin au soir, plus joyeux qu'une alouette." },
      { debut: 15.0, images: [["mill"]], morceaux: [], affiche: "And this the burden of his song forever used to be:", anglais: "And this the burden of his song forever used to be:", francais: "Et voici le refrain de sa chanson :" },
      { debut: 21.1, images: [["mill"]], morceaux: [], affiche: "I care for nobody, no, not I, and nobody cares for me.", anglais: "I care for nobody, no, not I, and nobody cares for me.", francais: "Je ne me soucie de personne, et personne ne se soucie de moi." },
    ],
  },
  {
    id: "bo-peep", sorte: "comptine", titreEn: "Little Bo-Peep", titreFr: "La petite Bo-Peep", emoji: "🐑",
    audio: { fichier: "/audio/histoires/bo-peep.mp3", lecteur: "Jenn Broda (LibriVox)", source: SOURCE_OPERA },
    pages: [
      { debut: 0.0, images: [["sheep"]], morceaux: [], affiche: "Little Bo-Peep has lost her sheep, and doesn't know where to find them.", anglais: "Little Bo-Peep has lost her sheep, and doesn't know where to find them.", francais: "La petite Bo-Peep a perdu ses moutons et ne sait pas où les trouver." },
      { debut: 7.6, images: [["sheep"]], morceaux: [], affiche: "Leave them alone, they'll all come home, and bring their tails behind them.", anglais: "Leave them alone, they'll all come home, and bring their tails behind them.", francais: "Laisse-les, ils reviendront, avec leur queue derrière eux." },
      { debut: 14.7, images: [["sheep"]], morceaux: [], affiche: "Little Bo-Peep fell fast asleep, and dreamt she heard them bleating.", anglais: "Little Bo-Peep fell fast asleep, and dreamt she heard them bleating.", francais: "Bo-Peep s'endort et rêve qu'elle entend les moutons bêler." },
      { debut: 20.7, images: [["sheep"]], morceaux: [], affiche: "But when she awoke, she found it a joke, for they were still a-fleeting.", anglais: "But when she awoke, she found it a joke, for they were still a-fleeting.", francais: "Mais en se réveillant, elle voit que c'était une blague : ils sont toujours loin." },
      { debut: 26.7, images: [["sheep"]], morceaux: [], affiche: "Then up she took her little crook, determined for to find them.", anglais: "Then up she took her little crook, determined for to find them.", francais: "Elle prend sa petite houlette, bien décidée à les retrouver." },
      { debut: 32.7, images: [["sheep"]], morceaux: [], affiche: "She found them indeed, but it made her heart bleed, for they'd left their tails behind them.", anglais: "She found them indeed, but it made her heart bleed, for they'd left their tails behind them.", francais: "Elle les retrouve, mais elle a le cœur gros : ils ont laissé leur queue derrière eux." },
      { debut: 38.7, images: [["sheep"]], morceaux: [], affiche: "It happened one day, as Bo-Peep did stray into a meadow hard by,", anglais: "It happened one day, as Bo-Peep did stray into a meadow hard by,", francais: "Un jour, Bo-Peep se promène dans un pré tout près," },
      { debut: 44.8, images: [["tree"]], morceaux: [], affiche: "There she espied their tails side by side, all hung on a tree to dry.", anglais: "There she espied their tails side by side, all hung on a tree to dry.", francais: "et voit leurs queues, côte à côte, pendues à un arbre pour sécher." },
      { debut: 50.8, images: [["hill"]], morceaux: [], affiche: "She heaved a sigh and wiped her eye, and over the hillocks went rambling,", anglais: "She heaved a sigh and wiped her eye, and over the hillocks went rambling,", francais: "Elle soupire, essuie son œil et part à travers les collines," },
      { debut: 56.6, images: [["sheep"]], morceaux: [], affiche: "And tried what she could, as a shepherdess should, to tack again each to its lambkin.", anglais: "And tried what she could, as a shepherdess should, to tack again each to its lambkin.", francais: "et fait de son mieux pour remettre chaque queue à son agneau." },
    ],
  },
  {
    id: "lady-loved-a-swine", sorte: "comptine", titreEn: "There was a lady loved a swine", titreFr: "La dame qui aimait un cochon", emoji: "🐷",
    audio: { fichier: "/audio/histoires/lady-loved-a-swine.mp3", lecteur: "Jenn Broda (LibriVox)", source: SOURCE_OPERA },
    pages: [
      { debut: 0.0, images: [["pig"]], morceaux: [], affiche: "There was a lady loved a swine, Honey, said she,", anglais: "There was a lady loved a swine, Honey, said she,", francais: "Une dame aimait un cochon. « Mon chéri, dit-elle," },
      { debut: 5.0, images: [["pig"]], morceaux: [], affiche: "Pig-hog, wilt thou be mine? Hunc, said he.", anglais: "Pig-hog, wilt thou be mine? Hunc, said he.", francais: "veux-tu être à moi ? — Grouin ! » dit-il." },
      { debut: 9.2, images: [["pig"]], morceaux: [], affiche: "I'll build thee a silver sty, Honey, said she,", anglais: "I'll build thee a silver sty, Honey, said she,", francais: "« Je te bâtirai une étable en argent, mon chéri," },
      { debut: 13.8, images: [["pig"]], morceaux: [], affiche: "And in it thou shalt lie. Hunc, said he.", anglais: "And in it thou shalt lie. Hunc, said he.", francais: "et tu y dormiras. — Grouin ! » dit-il." },
      { debut: 17.8, images: [["pig"]], morceaux: [], affiche: "Pinned with a silver pin, Honey, said she,", anglais: "Pinned with a silver pin, Honey, said she,", francais: "« Fermée avec une épingle d'argent, mon chéri," },
      { debut: 22.0, images: [["pig"]], morceaux: [], affiche: "That thou mayst go out and in. Hunc, said he.", anglais: "That thou mayst go out and in. Hunc, said he.", francais: "pour que tu puisses entrer et sortir. — Grouin ! » dit-il." },
      { debut: 26.5, images: [["pig"]], morceaux: [], affiche: "Wilt thou have me now, Honey, said she? Speak, or my heart will break. Hunc, said he.", anglais: "Wilt thou have me now, Honey, said she? Speak, or my heart will break. Hunc, said he.", francais: "« Veux-tu de moi, mon chéri ? Parle ! — Grouin ! » dit-il." },
    ],
  },
  {
    id: "over-the-hills", sorte: "comptine", titreEn: "Over the hills and far away", titreFr: "Par-delà les collines", emoji: "⛰️",
    audio: { fichier: "/audio/histoires/over-the-hills.mp3", lecteur: "Jenn Broda (LibriVox)", source: SOURCE_OPERA },
    pages: [
      { debut: 0.0, images: [["hill"]], morceaux: [], affiche: "Tom, he was a piper's son, he learned to play when he was young,", anglais: "Tom, he was a piper's son, he learned to play when he was young,", francais: "Tom, fils d'un joueur de pipeau, apprit à jouer tout petit," },
      { debut: 8.9, images: [["hill"]], morceaux: [], affiche: "But all the tunes that he could play was Over the hills and far away.", anglais: "But all the tunes that he could play was Over the hills and far away.", francais: "mais il ne jouait qu'un seul air : « Par-delà les collines »." },
      { debut: 18.3, images: [["hill"]], morceaux: [], affiche: "Over the hills and a great way off, the wind shall blow my top-knot off.", anglais: "Over the hills and a great way off, the wind shall blow my top-knot off.", francais: "Par-delà les collines, très loin, le vent m'emportera mon bonnet." },
      { debut: 28.0, images: [["children"]], morceaux: [], affiche: "Now, as he piped, he made such a noise that he pleased both the girls and boys,", anglais: "Now, as he piped, he made such a noise that he pleased both the girls and boys,", francais: "Son pipeau faisait tant de bruit qu'il plaisait aux filles et aux garçons," },
      { debut: 38.8, images: [["hill"]], morceaux: [], affiche: "And they stopped to hear him play Over the hills and far away.", anglais: "And they stopped to hear him play Over the hills and far away.", francais: "et ils s'arrêtaient pour l'écouter jouer." },
    ],
  },
  {
    id: "nut-tree", sorte: "comptine", titreEn: "I had a little nut tree", titreFr: "J'avais un petit noyer", emoji: "🌰",
    audio: { fichier: "/audio/histoires/nut-tree.mp3", lecteur: "Jenn Broda (LibriVox)", source: SOURCE_OPERA },
    pages: [
      { debut: 0.0, images: [["tree"]], morceaux: [], affiche: "I had a little nut tree, nothing would it bear,", anglais: "I had a little nut tree, nothing would it bear,", francais: "J'avais un petit noyer qui ne donnait rien," },
      { debut: 5.8, images: [["tree"], ["nut"]], morceaux: [], affiche: "But a silver nutmeg and a golden pear.", anglais: "But a silver nutmeg and a golden pear.", francais: "sauf une noix de muscade en argent et une poire en or." },
      { debut: 10.4, images: [["king"]], morceaux: [], affiche: "The King of Spain's daughter came to visit me,", anglais: "The King of Spain's daughter came to visit me,", francais: "La fille du roi d'Espagne est venue me voir," },
      { debut: 15.9, images: [["tree"]], morceaux: [], affiche: "And all for the sake of my little nut tree.", anglais: "And all for the sake of my little nut tree.", francais: "tout ça pour mon petit noyer !" },
    ],
  },
  {
    id: "jack-and-jill", sorte: "comptine", titreEn: "Jack and Jill", titreFr: "Jack et Jill", emoji: "🪣",
    audio: { fichier: "/audio/histoires/jack-and-jill.mp3", lecteur: "Jenn Broda (LibriVox)", source: SOURCE_OPERA },
    pages: [
      { debut: 0.0, images: [["hill"], ["water"]], morceaux: [], affiche: "Jack and Jill went up the hill to fetch a pail of water.", anglais: "Jack and Jill went up the hill to fetch a pail of water.", francais: "Jack et Jill montent la colline chercher un seau d'eau." },
      { debut: 7.6, images: [["hill"]], morceaux: [], affiche: "Jack fell down and broke his crown, and Jill came tumbling after.", anglais: "Jack fell down and broke his crown, and Jill came tumbling after.", francais: "Jack tombe, se cogne la tête, et Jill roule derrière lui !" },
    ],
  },
  {
    id: "dance-a-baby", sorte: "comptine", titreEn: "Dance a baby diddy", titreFr: "Danse, petit bébé", emoji: "👶",
    audio: { fichier: "/audio/histoires/dance-a-baby.mp3", lecteur: "Jenn Broda (LibriVox)", source: SOURCE_OPERA },
    pages: [
      { debut: 0.0, images: [["baby"]], morceaux: [], affiche: "Dance a baby diddy, what can mammy do wi' thee?", anglais: "Dance a baby diddy, what can mammy do wi' thee?", francais: "Danse, petit bébé ! Que peut faire maman pour toi ?" },
      { debut: 7.3, images: [["baby"]], morceaux: [], affiche: "Sit in her lap, give it some pap, and dance a baby diddy.", anglais: "Sit in her lap, give it some pap, and dance a baby diddy.", francais: "Elle te prend sur ses genoux, te donne à manger et te fait danser !" },
    ],
  },
  {
    id: "king-cole", sorte: "comptine", titreEn: "Old King Cole", titreFr: "Le vieux roi Cole", emoji: "👑",
    audio: { fichier: "/audio/histoires/king-cole.mp3", lecteur: "Jenn Broda (LibriVox)", source: SOURCE_OPERA },
    pages: [
      { debut: 0.0, images: [["king"]], morceaux: [], affiche: "Old King Cole was a merry old soul, and a merry old soul was he.", anglais: "Old King Cole was a merry old soul, and a merry old soul was he.", francais: "Le vieux roi Cole était un joyeux vieux bonhomme." },
      { debut: 9.9, images: [["king"]], morceaux: [], affiche: "He called for his pipe, and he called for his bowl,", anglais: "He called for his pipe, and he called for his bowl,", francais: "Il demanda sa pipe, il demanda son bol," },
      { debut: 17.6, images: [["king"]], morceaux: [], affiche: "And he called for his fiddlers three.", anglais: "And he called for his fiddlers three.", francais: "et il demanda ses trois violonistes." },
      { debut: 23.2, images: [["fiddle"]], morceaux: [], affiche: "Every fiddler, he had a fiddle, and a very fine fiddle had he.", anglais: "Every fiddler, he had a fiddle, and a very fine fiddle had he.", francais: "Chaque violoniste avait un violon, et quel beau violon !" },
      { debut: 32.6, images: [["king"], ["fiddle"]], morceaux: [], affiche: "Oh, there's none so rare as can compare with King Cole and his fiddlers three.", anglais: "Oh, there's none so rare as can compare with King Cole and his fiddlers three.", francais: "Personne n'est aussi extraordinaire que le roi Cole et ses trois violonistes !" },
    ],
  },
  {
    id: "hey-diddle-diddle", sorte: "comptine", titreEn: "Hey diddle diddle", titreFr: "Hey diddle diddle", emoji: "🌙",
    audio: { fichier: "/audio/histoires/hey-diddle-diddle.mp3", lecteur: "Jenn Broda (LibriVox)", source: SOURCE_OPERA },
    pages: [
      { debut: 0.0, images: [["cat"], ["fiddle"]], morceaux: [], affiche: "Hey diddle diddle, the cat and the fiddle,", anglais: "Hey diddle diddle, the cat and the fiddle,", francais: "Hey diddle diddle, le chat et le violon," },
      { debut: 4.7, images: [["cow"], ["moon"]], morceaux: [], affiche: "The cow jumped over the moon.", anglais: "The cow jumped over the moon.", francais: "la vache saute par-dessus la lune !" },
      { debut: 7.8, images: [["dog"]], morceaux: [], affiche: "The little dog laughed to see such fun,", anglais: "The little dog laughed to see such fun,", francais: "Le petit chien rit de voir ça," },
      { debut: 12.0, images: [["dish"], ["spoon"]], morceaux: [], affiche: "And the dish ran away with the spoon.", anglais: "And the dish ran away with the spoon.", francais: "et l'assiette s'enfuit avec la cuillère !" },
    ],
  },
  {
    id: "jingle-bells", sorte: "comptine", titreEn: "Jingle Bells", titreFr: "Jingle Bells", emoji: "🛷",
    audio: { fichier: "/audio/histoires/jingle-bells.mp3", lecteur: "Ryan Deramos (LibriVox)", source: SOURCE_NOEL_2009 },
    pages: [
      { debut: 0.0, images: [["sleigh"], ["snow"]], morceaux: [], affiche: "Dashing through the snow, in a one-horse open sleigh,", anglais: "Dashing through the snow, in a one-horse open sleigh,", francais: "Dans la neige, en traîneau tiré par un cheval," },
      { debut: 7.3, images: [["sleigh"]], morceaux: [], affiche: "O'er the fields we go, laughing all the way;", anglais: "O'er the fields we go, laughing all the way;", francais: "on traverse les champs en riant tout le chemin ;" },
      { debut: 14.0, images: [["bells"]], morceaux: [], affiche: "Bells on bobtail ring, making spirits bright,", anglais: "Bells on bobtail ring, making spirits bright,", francais: "les clochettes tintent et mettent de la joie," },
      { debut: 20.7, images: [["sleigh"]], morceaux: [], affiche: "What fun it is to ride and sing a sleighing song tonight!", anglais: "What fun it is to ride and sing a sleighing song tonight!", francais: "quel plaisir de rouler et de chanter ce soir !" },
      { debut: 27.8, images: [["bells"]], morceaux: [], affiche: "Oh, jingle bells, jingle bells, jingle all the way!", anglais: "Oh, jingle bells, jingle bells, jingle all the way!", francais: "Oh, clochettes, clochettes, tintez tout le chemin !" },
      { debut: 38.5, images: [["sleigh"]], morceaux: [], affiche: "Oh, what joy it is to ride in a one-horse open sleigh!", anglais: "Oh, what joy it is to ride in a one-horse open sleigh!", francais: "Quelle joie de rouler en traîneau !" },
      { debut: 44.3, images: [["bells"]], morceaux: [], affiche: "Hey! Jingle bells, jingle bells, jingle all the way!", anglais: "Hey! Jingle bells, jingle bells, jingle all the way!", francais: "Hé ! Clochettes, clochettes, tintez tout le chemin !" },
      { debut: 50.7, images: [["sleigh"]], morceaux: [], affiche: "Oh, what joy it is to ride in a one-horse open sleigh!", anglais: "Oh, what joy it is to ride in a one-horse open sleigh!", francais: "Quelle joie de rouler en traîneau !" },
    ],
  },
  {
    id: "deck-the-halls", sorte: "comptine", titreEn: "Deck the Halls", titreFr: "Décorons la maison", emoji: "🎄",
    audio: { fichier: "/audio/histoires/deck-the-halls.mp3", lecteur: "Kara Schallenberg (LibriVox)", source: SOURCE_NOEL_2009 },
    pages: [
      { debut: 0.0, images: [["tree"]], morceaux: [], affiche: "Deck the halls with boughs of holly, fa la la la la, la la la la!", anglais: "Deck the halls with boughs of holly, fa la la la la, la la la la!", francais: "Décorons la maison avec du houx !" },
      { debut: 6.6, images: [["children"]], morceaux: [], affiche: "'Tis the season to be jolly, fa la la la la, la la la la!", anglais: "'Tis the season to be jolly, fa la la la la, la la la la!", francais: "C'est la saison pour être joyeux !" },
      { debut: 13.0, images: [["children"]], morceaux: [], affiche: "Don we now our gay apparel, fa la la la la, la la la la!", anglais: "Don we now our gay apparel, fa la la la la, la la la la!", francais: "Mettons nos plus beaux habits !" },
      { debut: 19.5, images: [["bells"]], morceaux: [], affiche: "Troll the ancient Yuletide carol, fa la la la la, la la la la!", anglais: "Troll the ancient Yuletide carol, fa la la la la, la la la la!", francais: "Chantons le vieux chant de Noël !" },
      { debut: 25.7, images: [["fire"]], morceaux: [], affiche: "See the blazing Yule before us, fa la la la la, la la la la!", anglais: "See the blazing Yule before us, fa la la la la, la la la la!", francais: "Regardez la bûche qui flambe devant nous !" },
      { debut: 31.7, images: [["music"]], morceaux: [], affiche: "Strike the harp and join the chorus, fa la la la la, la la la la!", anglais: "Strike the harp and join the chorus, fa la la la la, la la la la!", francais: "Jouons de la harpe et chantons tous ensemble !" },
      { debut: 38.5, images: [["music"]], morceaux: [], affiche: "Follow me in merry measure, fa la la la la, la la la la!", anglais: "Follow me in merry measure, fa la la la la, la la la la!", francais: "Suivez-moi en rythme joyeux !" },
      { debut: 44.2, images: [["star"]], morceaux: [], affiche: "While I tell of Yuletide treasure, fa la la la la, la la la la!", anglais: "While I tell of Yuletide treasure, fa la la la la, la la la la!", francais: "Pendant que je chante les trésors de Noël !" },
    ],
  },
  {
    id: "o-christmas-tree", sorte: "comptine", titreEn: "O Christmas tree", titreFr: "Mon beau sapin", emoji: "🎄",
    audio: { fichier: "/audio/histoires/o-christmas-tree.mp3", lecteur: "Ryan Deramos (LibriVox)", source: SOURCE_NOEL_2010 },
    pages: [
      { debut: 0.0, images: [["tree"]], morceaux: [], affiche: "O Christmas tree, O Christmas tree, how faithful are your branches!", anglais: "O Christmas tree, O Christmas tree, how faithful are your branches!", francais: "Ô sapin de Noël, que tes branches sont fidèles !" },
      { debut: 13.0, images: [["tree"], ["star"]], morceaux: [], affiche: "O Christmas tree, O Christmas tree, how faithful are your branches!", anglais: "O Christmas tree, O Christmas tree, how faithful are your branches!", francais: "Ô sapin de Noël, que tes branches sont fidèles !" },
    ],
  },
  {
    id: "silent-night", sorte: "comptine", titreEn: "Silent night", titreFr: "Douce nuit", emoji: "🌙",
    audio: { fichier: "/audio/histoires/silent-night.mp3", lecteur: "Katherine Eastman (LibriVox)", source: SOURCE_NOEL_2009 },
    pages: [
      { debut: 0.0, images: [["night"], ["moon"]], morceaux: [], affiche: "Silent night, holy night, all is calm, all is bright.", anglais: "Silent night, holy night, all is calm, all is bright.", francais: "Douce nuit, sainte nuit, tout est calme, tout est lumineux." },
      { debut: 17.1, images: [["baby"]], morceaux: [], affiche: "Round yon Virgin, Mother and Child,", anglais: "Round yon Virgin, Mother and Child,", francais: "Autour de la Mère et de son enfant," },
      { debut: 27.0, images: [["baby"]], morceaux: [], affiche: "Holy infant, so tender and mild,", anglais: "Holy infant, so tender and mild,", francais: "le saint bébé si tendre et si doux," },
      { debut: 35.0, images: [["night"], ["star"]], morceaux: [], affiche: "Sleep in heavenly peace, sleep in heavenly peace.", anglais: "Sleep in heavenly peace, sleep in heavenly peace.", francais: "dort dans une paix céleste." },
    ],
  },
  {
    id: "joy-to-the-world", sorte: "comptine", titreEn: "Joy to the world", titreFr: "Joie sur la terre", emoji: "🌍",
    audio: { fichier: "/audio/histoires/joy-to-the-world.mp3", lecteur: "la famille Kunkel (LibriVox)", source: SOURCE_NOEL_2009 },
    pages: [
      { debut: 0.0, images: [["star"]], morceaux: [], affiche: "Joy to the world, the Lord is come! Let earth receive her King;", anglais: "Joy to the world, the Lord is come! Let earth receive her King;", francais: "Joie sur la terre, le Seigneur est venu ! Que la terre accueille son Roi ;" },
      { debut: 11.7, images: [["children"]], morceaux: [], affiche: "Let every heart prepare Him room,", anglais: "Let every heart prepare Him room,", francais: "que chaque cœur lui fasse une place," },
      { debut: 19.7, images: [["star"], ["tree"]], morceaux: [], affiche: "And heaven and nature sing, and heaven and nature sing!", anglais: "And heaven and nature sing, and heaven and nature sing!", francais: "et que le ciel et la nature chantent !" },
    ],
  },
  {
    id: "ding-dong-merrily", sorte: "comptine", titreEn: "Ding dong merrily on high", titreFr: "Ding dong, joyeuses cloches", emoji: "🔔",
    audio: { fichier: "/audio/histoires/ding-dong-merrily.mp3", lecteur: "Sunshine Paul (LibriVox)", source: SOURCE_NOEL_2009 },
    pages: [
      { debut: 0.0, images: [["bells"]], morceaux: [], affiche: "Ding dong! Merrily on high, in heaven the bells are ringing;", anglais: "Ding dong! Merrily on high, in heaven the bells are ringing;", francais: "Ding dong ! Là-haut, les cloches du ciel sonnent ;" },
      { debut: 6.4, images: [["bells"], ["star"]], morceaux: [], affiche: "Ding dong! Verily the sky is riven with angels singing.", anglais: "Ding dong! Verily the sky is riven with angels singing.", francais: "ding dong ! le ciel est rempli d'anges qui chantent." },
      { debut: 13.6, images: [["star"]], morceaux: [], affiche: "Gloria, Hosanna in excelsis!", anglais: "Gloria, Hosanna in excelsis!", francais: "Gloire ! Hosanna dans les hauteurs !" },
      { debut: 21.9, images: [["bells"]], morceaux: [], affiche: "Gloria, Hosanna in excelsis!", anglais: "Gloria, Hosanna in excelsis!", francais: "Gloire ! Hosanna dans les hauteurs !" },
    ],
  },
  {
    id: "away-in-a-manger", sorte: "comptine", titreEn: "Away in a manger", titreFr: "Dans une crèche", emoji: "⭐",
    audio: { fichier: "/audio/histoires/away-in-a-manger.mp3", lecteur: "Emily et Megan Conkle (LibriVox)", source: SOURCE_NOEL_2009 },
    pages: [
      { debut: 0.0, images: [["baby"]], morceaux: [], affiche: "Away in a manger, no crib for a bed,", anglais: "Away in a manger, no crib for a bed,", francais: "Dans une crèche, sans berceau pour lit," },
      { debut: 7.9, images: [["baby"]], morceaux: [], affiche: "The little Lord Jesus laid down His sweet head.", anglais: "The little Lord Jesus laid down His sweet head.", francais: "le petit Jésus a posé sa douce tête." },
      { debut: 15.4, images: [["star"], ["night"]], morceaux: [], affiche: "The stars in the bright sky looked down where He lay,", anglais: "The stars in the bright sky looked down where He lay,", francais: "Les étoiles du ciel regardaient où il dormait," },
      { debut: 22.8, images: [["hay"]], morceaux: [], affiche: "The little Lord Jesus asleep on the hay.", anglais: "The little Lord Jesus asleep on the hay.", francais: "le petit Jésus endormi sur la paille." },
    ],
  },
];
