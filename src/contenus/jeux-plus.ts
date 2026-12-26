/**
 * jeux-plus.ts — Contenus des jeux ajoutés le 26/12/2026 (ADR-034) : « Simon says » et le coloriage.
 * (Le bingo et le puzzle n'ont pas de contenu propre : ils utilisent les mots appris.)
 *
 * SIMON SAYS : des ordres simples à MIMER. La voix dit « Simon says: jump! » → l'enfant le fait, puis touche le
 * bouton vert. Pour les grands, la voix dit parfois l'ordre SANS « Simon says » : il ne faut pas bouger (bouton rouge).
 * COLORIAGE : des dessins simples faits de zones ; la voix dit « Colour the sun yellow. » ; l'enfant choisit la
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
export interface Coloriage {
  id: string;
  titreEn: string;
  titreFr: string;
  emoji: string;
  zones: Zone[];
}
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
    z("soleil", "the sun|le soleil|el sol", "yellow", [C(52, 50, 28)]),
    z("voiture", "the car|la voiture|el coche", "red", ["M40,215V170Q40,160 52,158L88,150L112,112Q117,104 127,104H190Q200,104 206,112L232,152L250,158Q262,160 262,172V215z"]),
    z("fenetres", "the windows|les fenêtres|las ventanas", "white", ["M122,120H152V150H104z", "M162,120H188L208,150H162z"]),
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
  "It's sunny!", "It's rainy!", "It's cloudy!", "It's snowy!", "It's windy!", "Simon says!", "Don't move!", "Again!", "Let's sing!", "Zero", "zero",
];
