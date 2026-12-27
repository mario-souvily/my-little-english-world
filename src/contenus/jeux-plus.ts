/**
 * jeux-plus.ts — Contenus des jeux ajoutés le 26/12/2026 (ADR-034) : « Simon says » et le coloriage.
 * (Le bingo et le puzzle n'ont pas de contenu propre : ils utilisent les mots appris.)
 *
 * SIMON SAYS : des ordres simples à MIMER. La voix dit « Simon says: jump! » → l'enfant le fait, puis touche le
 * bouton vert. Pour les grands, la voix dit parfois l'ordre SANS « Simon says » : il ne faut pas bouger (bouton rouge).
 * COLORIAGE : 16 dessins simples faits de zones, au choix de l'enfant ; la voix dit « Colour the sun yellow. » ; l'enfant choisit la
 * couleur puis touche la zone. Dessins originaux, tracés à la main (formes simples), dans un carré de 300.
 * VOIX : toutes les phrases anglaises d'ici sont enregistrées (scripts/voix) ; refais les voix après un changement.
 */
export interface Ordre {
  en: string;
  fr: string;
  es: string;
  emoji: string;
}
const o = (t: string): Ordre => {
  const [en, fr, es, emoji] = t.split("|");
  return { en, fr, es, emoji };
};
export const ORDRES: Ordre[] = [
  "Jump!|Saute !|¡Salta!|🤸", "Clap your hands!|Tape dans tes mains !|¡Da palmas!|👏", "Touch your nose!|Touche ton nez !|¡Tócate la nariz!|👃",
  "Touch your head!|Touche ta tête !|¡Tócate la cabeza!|🙂", "Touch your ears!|Touche tes oreilles !|¡Tócate las orejas!|👂", "Turn around!|Tourne sur toi-même !|¡Da una vuelta!|🔄",
  "Sit down!|Assieds-toi !|¡Siéntate!|🪑", "Stand up!|Lève-toi !|¡Levántate!|🧍", "Stamp your feet!|Tape des pieds !|¡Da pisotones!|🦶",
  "Wave your hand!|Fais coucou de la main !|¡Saluda con la mano!|👋", "Close your eyes!|Ferme les yeux !|¡Cierra los ojos!|😌", "Open your mouth!|Ouvre la bouche !|¡Abre la boca!|😮",
  "Hands up!|Les mains en l'air !|¡Manos arriba!|🙌", "Run on the spot!|Cours sur place !|¡Corre en el sitio!|🏃", "Touch your feet!|Touche tes pieds !|¡Tócate los pies!|🦶", "Sing a song!|Chante une chanson !|¡Canta una canción!|🎤",
].map(o);
/** Ce que dit la voix quand Simon parle : « Simon says: jump! ». */
export const simonDit = (ordre: Ordre) => `Simon says: ${ordre.en[0].toLowerCase()}${ordre.en.slice(1)}`;

export interface Zone {
  id: string;
  /** nom anglais avec son article : « the sun » */
  en: string;
  fr: string;
  es: string;
  /** couleur demandée (mot du vocabulaire « couleurs ») */
  couleur: string;
  /** dessin SVG de la zone (chemins et formes), dans un carré de 300 */
  formes: string[];
}
/** Élément dessiné mais pas à colorier (yeux, corps du bonhomme de neige…) : tracé juste après la zone `apres`. */
export interface Decor {
  apres: string;
  couleur: string;
  formes: string[];
}
export interface Coloriage {
  id: string;
  titreEn: string;
  titreFr: string;
  emoji: string;
  zones: Zone[];
  decor?: Decor[];
}
const SOMBRE = "#123A63";
const z = (id: string, noms: string, couleur: string, formes: string[]): Zone => {
  const [en, fr, es] = noms.split("|");
  return { id, en, fr, es, couleur, formes };
};
const C = (cx: number, cy: number, r: number) => `M${cx - r},${cy}a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0z`;
const E = (cx: number, cy: number, rx: number, ry: number) => `M${cx - rx},${cy}a${rx},${ry} 0 1,0 ${2 * rx},0a${rx},${ry} 0 1,0 ${-2 * rx},0z`;
const R = (x: number, y: number, w: number, h: number) => `M${x},${y}h${w}v${h}h${-w}z`;

/** L'ordre des zones est l'ordre de dessin (les premières sont derrière) ET l'ordre des consignes. */
export const COLORIAGES: Coloriage[] = [
  { id: "maison", titreEn: "My house", titreFr: "Ma maison", emoji: "🏠", zones: [
    z("ciel", "the sky|le ciel|el cielo", "blue", [R(0, 0, 300, 215)]),
    z("herbe", "the grass|l'herbe|la hierba", "green", [R(0, 215, 300, 85)]),
    z("soleil", "the sun|le soleil|el sol", "yellow", [C(248, 52, 30)]),
    z("maison", "the house|la maison|la casa", "orange", [R(70, 120, 150, 120)]),
    z("toit", "the roof|le toit|el tejado", "red", ["M55,122L145,48L235,122z"]),
    z("porte", "the door|la porte|la puerta", "brown", [R(125, 175, 40, 65)]),
  ] },
  { id: "poisson", titreEn: "The fish", titreFr: "Le poisson", emoji: "🐟", zones: [
    z("mer", "the sea|la mer|el mar", "blue", [R(0, 0, 300, 300)]),
    z("sable", "the sand|le sable|la arena", "yellow", ["M0,250Q75,225 150,250T300,245V300H0z"]),
    z("plante", "the plant|la plante|la planta", "green", ["M40,255Q20,200 45,150Q50,205 62,255z", "M62,255Q70,190 95,170Q85,215 82,255z"]),
    z("poisson", "the fish|le poisson|el pez", "orange", [E(150, 130, 70, 42), "M215,130L270,92V168z"]),
    z("etoile", "the star|l'étoile|la estrella", "pink", ["M235,225l9,19 21,3 -15,15 4,21 -19,-10 -19,10 4,-21 -15,-15 21,-3z"]),
  ] },
  { id: "fleur", titreEn: "The flower", titreFr: "La fleur", emoji: "🌷", zones: [
    z("ciel", "the sky|le ciel|el cielo", "blue", [R(0, 0, 300, 300)]),
    z("pot", "the pot|le pot|la maceta", "brown", ["M105,235h90l-12,60h-66z"]),
    z("tige", "the leaves|les feuilles|las hojas", "green", [R(145, 140, 10, 96), "M150,205Q110,200 100,170Q140,172 150,205z", "M150,190Q190,185 200,155Q160,157 150,190z"]),
    z("fleur", "the flower|la fleur|la flor", "pink", [C(150, 62, 26), C(112, 90, 26), C(188, 90, 26), C(126, 132, 26), C(174, 132, 26)]),
    z("coeur", "the middle|le cœur de la fleur|el centro", "yellow", [C(150, 100, 24)]),
  ] },
  { id: "voiture", titreEn: "The car", titreFr: "La voiture", emoji: "🚗", zones: [
    z("ciel", "the sky|le ciel|el cielo", "blue", [R(0, 0, 300, 220)]),
    z("route", "the road|la route|la carretera", "grey", [R(0, 220, 300, 80)]),
    z("soleil", "the sun|le soleil|el sol", "orange", [C(52, 50, 28)]),
    z("voiture", "the car|la voiture|el coche", "red", ["M40,215V170Q40,160 52,158L88,150L112,112Q117,104 127,104H190Q200,104 206,112L232,152L250,158Q262,160 262,172V215z"]),
    z("fenetres", "the windows|les fenêtres|las ventanas", "yellow", ["M122,120H152V150H104z", "M162,120H188L208,150H162z"]),
    z("roues", "the wheels|les roues|las ruedas", "black", [C(95, 218, 24), C(210, 218, 24)]),
  ] },
  { id: "papillon", titreEn: "The butterfly", titreFr: "Le papillon", emoji: "🦋", zones: [
    z("ciel", "the sky|le ciel|el cielo", "blue", [R(0, 0, 300, 230)]),
    z("herbe", "the grass|l'herbe|la hierba", "green", [R(0, 230, 300, 70)]),
    z("ailes", "the wings|les ailes|las alas", "purple", [E(105, 95, 48, 40), E(195, 95, 48, 40), E(115, 160, 36, 30), E(185, 160, 36, 30)]),
    z("corps", "the body|le corps|el cuerpo", "black", [E(150, 125, 11, 58)]),
    z("fleur", "the flower|la fleur|la flor", "red", [C(50, 236, 20), C(250, 240, 20)]),
  ] },
  { id: "arbre", titreEn: "The apple tree", titreFr: "Le pommier", emoji: "🌳", zones: [
    z("ciel", "the sky|le ciel|el cielo", "blue", [R(0, 0, 300, 235)]),
    z("herbe", "the grass|l'herbe|la hierba", "green", [R(0, 235, 300, 65)]),
    z("tronc", "the trunk|le tronc|el tronco", "brown", [R(132, 150, 36, 105)]),
    z("arbre", "the tree|l'arbre|el árbol", "green", [C(150, 95, 62), C(98, 120, 44), C(202, 120, 44)]),
    z("pommes", "the apples|les pommes|las manzanas", "red", [C(120, 80, 13), C(175, 105, 13), C(100, 130, 13), C(200, 135, 13)]),
    z("oiseau", "the bird|l'oiseau|el pájaro", "yellow", [E(245, 60, 22, 15), "M262,56l16,4 -16,6z"]),
  ] },
  // Dix dessins ajoutés le 27/12/2026 (demande de Mario : « il faudrait compléter encore »).
  { id: "bateau", titreEn: "The boat", titreFr: "Le bateau", emoji: "⛵", zones: [
    z("nuage", "the cloud|le nuage|la nube", "grey", [E(72, 48, 40, 18)]),
    z("mer", "the sea|la mer|el mar", "blue", ["M0,205Q37,190 75,205T150,205T225,205T300,205V300H0z"]),
    z("bateau", "the boat|le bateau|el barco", "red", ["M60,170H240L215,222H85z"]),
    z("grande", "the big sail|la grande voile|la vela grande", "yellow", ["M152,50V160H228z"]),
    z("petite", "the small sail|la petite voile|la vela pequeña", "orange", ["M142,74V160H82z"]),
  ], decor: [{ apres: "bateau", couleur: SOMBRE, formes: [R(145, 44, 4, 128)] }] },
  { id: "chat", titreEn: "The cat", titreFr: "Le chat", emoji: "🐱", zones: [
    z("tapis", "the carpet|le tapis|la alfombra", "purple", [E(150, 262, 132, 26)]),
    z("chat", "the cat|le chat|el gato", "orange", ["M205,235Q262,240 250,185Q246,176 240,186Q246,226 200,220z", E(150, 205, 62, 58), "M108,92L112,50L142,76z", "M192,92L188,50L158,76z", C(150, 112, 48)]),
    z("nez", "the nose|le nez|la nariz", "pink", ["M142,118h16l-8,10z"]),
    z("balle", "the ball|la balle|la pelota", "red", [C(50, 240, 22)]),
  ], decor: [{ apres: "chat", couleur: SOMBRE, formes: [C(132, 104, 5), C(168, 104, 5)] }] },
  { id: "fusee", titreEn: "The rocket", titreFr: "La fusée", emoji: "🚀", zones: [
    z("ciel", "the sky|le ciel|el cielo", "black", [R(0, 0, 300, 300)]),
    z("lune", "the moon|la lune|la luna", "grey", [C(246, 58, 30)]),
    z("feu", "the fire|le feu|el fuego", "yellow", ["M120,214Q150,292 180,214z"]),
    z("ailes", "the wings|les ailes|las alas", "orange", ["M106,160L64,226H106z", "M194,160L236,226H194z"]),
    z("fusee", "the rocket|la fusée|el cohete", "red", ["M150,30Q195,80 195,150V216H105V150Q105,80 150,30z"]),
    z("hublot", "the window|le hublot|la ventana", "blue", [C(150, 122, 22)]),
  ], decor: [{ apres: "ciel", couleur: "#FFFFFF", formes: [C(40, 50, 4), C(86, 120, 3), C(36, 200, 4), C(262, 170, 3), C(230, 262, 4), C(70, 270, 3)] }] },
  { id: "glace", titreEn: "The ice cream", titreFr: "La glace", emoji: "🍦", zones: [
    z("ciel", "the sky|le ciel|el cielo", "blue", [R(0, 0, 300, 300)]),
    z("cornet", "the cone|le cornet|el cucurucho", "brown", ["M105,150H195L150,282z"]),
    z("glace", "the ice cream|la glace|el helado", "pink", [C(150, 115, 54)]),
    z("cerise", "the cherry|la cerise|la cereza", "red", [C(150, 52, 16)]),
  ] },
  { id: "ballons", titreEn: "The balloons", titreFr: "Les ballons", emoji: "🎈", zones: [
    z("ciel", "the sky|le ciel|el cielo", "blue", [R(0, 0, 300, 240)]),
    z("herbe", "the grass|l'herbe|la hierba", "green", [R(0, 240, 300, 60)]),
    z("nuage", "the cloud|le nuage|la nube", "grey", [E(66, 48, 40, 18)]),
    z("grand", "the big balloon|le grand ballon|el globo grande", "red", [E(120, 110, 48, 58), "M112,166h16l-8,12z"]),
    z("petit", "the small balloon|le petit ballon|el globo pequeño", "yellow", [E(215, 135, 32, 40), "M209,173h12l-6,10z"]),
  ], decor: [{ apres: "herbe", couleur: SOMBRE, formes: [R(119, 176, 2, 76), R(214, 182, 2, 70)] }] },
  { id: "bonhomme", titreEn: "The snowman", titreFr: "Le bonhomme de neige", emoji: "⛄", zones: [
    z("ciel", "the sky|le ciel|el cielo", "blue", [R(0, 0, 300, 300)]),
    z("chapeau", "the hat|le chapeau|el sombrero", "black", [R(118, 38, 64, 42), R(100, 78, 100, 10)]),
    z("echarpe", "the scarf|l'écharpe|la bufanda", "red", ["M112,140H188V158H112z", "M168,158h18v42h-18z"]),
    z("nez", "the nose|le nez|la nariz", "orange", ["M150,110L192,119L150,126z"]),
    z("boutons", "the buttons|les boutons|los botones", "brown", [C(150, 190, 7), C(150, 214, 7), C(150, 238, 7)]),
  ], decor: [{ apres: "ciel", couleur: "#FFFFFF", formes: ["M0,252Q150,226 300,252V300H0z", C(150, 208, 60), C(150, 114, 40)] }, { apres: "nez", couleur: SOMBRE, formes: [C(136, 102, 4.5), C(164, 102, 4.5)] }] },
  { id: "train", titreEn: "The train", titreFr: "Le train", emoji: "🚂", zones: [
    z("ciel", "the sky|le ciel|el cielo", "blue", [R(0, 0, 300, 236)]),
    z("rails", "the rails|les rails|las vías", "brown", [R(0, 236, 300, 16)]),
    z("fumee", "the smoke|la fumée|el humo", "grey", [C(238, 62, 18), C(260, 38, 13)]),
    z("wagon", "the wagon|le wagon|el vagón", "green", [R(20, 140, 100, 80)]),
    z("train", "the train|le train|el tren", "red", [R(140, 150, 140, 70), R(140, 98, 62, 54), R(232, 104, 26, 48)]),
    z("roues", "the wheels|les roues|las ruedas", "black", [C(48, 226, 17), C(94, 226, 17), C(170, 226, 17), C(248, 226, 17)]),
  ], decor: [{ apres: "train", couleur: "#FFFFFF", formes: [R(152, 110, 38, 28)] }] },
  { id: "robot", titreEn: "The robot", titreFr: "Le robot", emoji: "🤖", zones: [
    z("bras", "the arms|les bras|los brazos", "red", [R(66, 128, 34, 72), R(200, 128, 34, 72)]),
    z("jambes", "the legs|les jambes|las piernas", "green", [R(112, 220, 30, 60), R(158, 220, 30, 60)]),
    z("corps", "the body|le corps|el cuerpo", "blue", [R(100, 116, 100, 106)]),
    z("tete", "the head|la tête|la cabeza", "grey", [R(112, 50, 76, 62)]),
    z("yeux", "the eyes|les yeux|los ojos", "yellow", [C(134, 78, 10), C(166, 78, 10)]),
    z("bouton", "the button|le bouton|el botón", "orange", [C(150, 166, 15)]),
  ], decor: [{ apres: "tete", couleur: SOMBRE, formes: [R(148, 28, 4, 22), C(150, 24, 6), R(134, 96, 32, 4)] }] },
  { id: "gateau", titreEn: "The birthday cake", titreFr: "Le gâteau d'anniversaire", emoji: "🎂", zones: [
    z("table", "the table|la table|la mesa", "brown", [R(0, 252, 300, 48)]),
    z("assiette", "the plate|l'assiette|el plato", "blue", [E(150, 250, 124, 16)]),
    z("gateau", "the cake|le gâteau|la tarta", "pink", [R(70, 150, 160, 98)]),
    z("bougie", "the candle|la bougie|la vela", "green", [R(143, 98, 14, 54)]),
    z("flamme", "the fire|la flamme|la llama", "orange", ["M150,64Q166,86 150,98Q134,86 150,64z"]),
  ], decor: [{ apres: "gateau", couleur: "#FFFFFF", formes: ["M70,150h160v22q-13,14 -27,0q-13,14 -27,0q-13,14 -27,0q-13,14 -26,0q-13,14 -27,0q-13,14 -26,0z"] }] },
  { id: "ours", titreEn: "The teddy bear", titreFr: "Le nounours", emoji: "🧸", zones: [
    z("mur", "the wall|le mur|la pared", "pink", [R(0, 0, 300, 300)]),
    z("ours", "the teddy bear|le nounours|el osito", "brown", [C(108, 58, 20), C(192, 58, 20), E(86, 190, 22, 34), E(214, 190, 22, 34), E(118, 268, 26, 20), E(182, 268, 26, 20), C(150, 200, 70), C(150, 100, 52)]),
    z("ventre", "the tummy|le ventre|la barriga", "yellow", [E(150, 210, 40, 46)]),
    z("noeud", "the bow|le nœud|el lazo", "red", ["M150,152L118,136V168z", "M150,152L182,136V168z"]),
    z("nez", "the nose|le nez|la nariz", "black", [E(150, 112, 11, 8)]),
  ], decor: [{ apres: "ours", couleur: SOMBRE, formes: [C(132, 92, 5), C(168, 92, 5)] }] },
];
/** La consigne anglaise d'une zone : « Colour the sun yellow. » */
export const consigneZone = (zone: Zone) => `Colour ${zone.en} ${zone.couleur}.`;

/**
 * Petites phrases anglaises dites par l'appli en dehors des contenus (écrans, félicitations) : listées ici pour
 * être ENREGISTRÉES. Une phrase dite avec `dire(…, "en")` qui n'est ni ici ni dans un contenu reste dite par la
 * synthèse du téléphone (scripts/voix/textes.ts relève aussi les phrases écrites en dur dans les composants).
 */
export const PHRASES_APPLI: string[] = [
  "Bingo!", "Well done!", "Great team!", "The end!", "Stories and songs!", "My challenges!", "A medal for you!", "Hello! How are you?", "Your turn!",
  "It's sunny!", "It's rainy!", "It's cloudy!", "It's snowy!", "It's windy!", "Simon says!", "Don't move!", "Again!", "Choose a picture!", "Let's sing!", "Zero", "zero",
];
