/**
 * voix.ts — Dire un mot à voix haute, en anglais ou en français.
 *
 * DEUX CHEMINS :
 * - dans l'APK (Android) : le plugin @capacitor-community/text-to-speech utilise la voix du téléphone
 *   (moteur de synthèse Android, hors ligne si la voix est installée). La WebView Android n'a PAS
 *   speechSynthesis : sans ce plugin, le téléphone resterait muet.
 * - sur PC (navigateur) : speechSynthesis du navigateur.
 * Si aucune voix n'est disponible, rien n'est dit, sans erreur : l'écran reste utilisable.
 * `dire()` renvoie une promesse résolue quand la phrase est finie : on peut enchaîner français puis anglais.
 * Un nouvel appel coupe la phrase en cours (l'enfant tape vite).
 * FLUIDITÉ (ADR-017) : les morceaux consécutifs de même langue sont dits en UNE phrase (`regrouper`).
 *   Un appel par morceau faisait recharger la voix Android à chaque fois : la parole était saccadée.
 *   Hauteur (pitch) laissée à 1 : modifiée, certains moteurs Android déforment le son.
 * VOIX ENREGISTRÉE (ADR-031, 26/12/2026) : pour l'ANGLAIS, on joue d'abord un fichier son préparé d'avance
 *   (public/voix/*.mp3, fabriqués par scripts/voix/generer_voix.py, table src/contenus/voix-enregistrees.json).
 *   C'est la même voix sur tous les appareils, vérifiée mot par mot. La synthèse du téléphone ne sert plus que
 *   de SECOURS : texte absent de la table (prénom de l'enfant, mots de la famille) ou fichier illisible.
 *   Le français et l'espagnol (langue de la famille) restent dits par la synthèse du téléphone.
 * PIÈGE : la clé de la table est le texte anglais EXACT (majuscules et ponctuation comprises). Si tu changes un
 *   texte anglais, relance scripts/voix (sinon l'appli retombe en silence sur la synthèse pour ce texte).
 */
import MANIFESTE from "@/contenus/voix-enregistrees.json";

export type Langue = "en" | "fr" | "es";
const CODES: Record<Langue, string> = { en: "en-GB", fr: "fr-FR", es: "es-ES" };
const TABLE = MANIFESTE as Record<string, string>;
/**
 * Un morceau à dire : [texte, langue] ; un troisième élément "m" demande la voix d'homme (Max, dans les dialogues).
 * Clé de la table : le texte pour la voix principale (féminine), « m|texte » pour la voix de Max.
 */
export type Morceau = [string, Langue] | [string, Langue, "m"];
/** Le fichier son d'un texte anglais (nom sans extension), ou undefined s'il n'est pas enregistré. */
export const fichierVoix = (texte: string, langue: Langue = "en", voix?: "m"): string | undefined => (langue === "en" ? ((voix && TABLE[`${voix}|${texte.trim()}`]) || TABLE[texte.trim()]) : undefined);
let audio: HTMLAudioElement | null = null; // l'enregistrement en cours de lecture

/** Joue un enregistrement ; la promesse vaut false si le fichier n'a pas pu être lu (on retombe alors sur la synthèse). */
function jouerFichier(nom: string, lent: boolean): Promise<boolean> {
  return new Promise((fini) => {
    try {
      const a = new Audio(`${process.env.NEXT_PUBLIC_BASE ?? ""}/voix/${nom}.mp3`);
      audio = a;
      a.playbackRate = lent ? 0.8 : 1;
      let rendu = false;
      const rendre = (ok: boolean) => {
        if (rendu) return;
        rendu = true;
        if (audio === a) audio = null;
        fini(ok);
      };
      a.onended = () => rendre(true);
      a.onerror = () => rendre(false);
      a.onpause = () => rendre(true); // coupé par arreter() : on ne redit pas le mot avec la synthèse
      a.play().catch(() => rendre(false));
      setTimeout(() => rendre(true), 30000); // filet de sécurité
    } catch {
      fini(false);
    }
  });
}
let jeton = 0; // numéro de la dernière demande : une phrase plus ancienne ne doit plus parler

export function estNatif(): boolean {
  try {
    // Capacitor injecte window.Capacitor dans l'APK ; absent dans un navigateur ordinaire.
    const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
    return !!cap?.isNativePlatform?.();
  } catch {
    return false;
  }
}

/** Vitesse normale de la voix (1 = vitesse du téléphone). Ralentie le 21/12/2026 : « elle parle trop vite » (Mario). */
export const VITESSE_PAR_DEFAUT = 0.65;

async function direNatif(texte: string, langue: Langue, vitesse: number): Promise<void> {
  const { TextToSpeech } = await import("@capacitor-community/text-to-speech");
  try {
    await TextToSpeech.speak({ text: texte, lang: CODES[langue], rate: vitesse, pitch: 1, volume: 1, category: "playback" });
  } catch {
    // Voix britannique absente : on essaie l'anglais américain, puis on abandonne en silence.
    if (langue === "en") await TextToSpeech.speak({ text: texte, lang: "en-US", rate: vitesse, volume: 1, category: "playback" }).catch(() => {});
  }
}

function direWeb(texte: string, langue: Langue, vitesse: number): Promise<void> {
  return new Promise((fini) => {
    if (!("speechSynthesis" in window)) return fini();
    const u = new SpeechSynthesisUtterance(texte);
    u.lang = CODES[langue];
    u.rate = vitesse;
    const voix = window.speechSynthesis.getVoices();
    const choisie = voix.find((v) => v.lang === CODES[langue]) ?? voix.find((v) => v.lang.startsWith(langue));
    if (choisie) u.voice = choisie;
    u.onend = () => fini();
    u.onerror = () => fini();
    window.speechSynthesis.speak(u);
    setTimeout(fini, 8000); // filet de sécurité : certains navigateurs n'envoient jamais onend
  });
}

/** Charge le moteur de voix du téléphone dès l'ouverture : sans cela, la toute première phrase attend 1 à 2 s. */
export function prechaufferVoix(): void {
  try {
    if (estNatif()) void import("@capacitor-community/text-to-speech").then(({ TextToSpeech }) => TextToSpeech.getSupportedLanguages()).catch(() => {});
    else if ("speechSynthesis" in window) window.speechSynthesis.getVoices();
  } catch {
    /* pas de voix : rien à préparer */
  }
}

export async function arreter(): Promise<void> {
  jeton += 1;
  try {
    audio?.pause();
    audio = null;
  } catch {
    /* rien à arrêter */
  }
  try {
    if (estNatif()) {
      const { TextToSpeech } = await import("@capacitor-community/text-to-speech");
      await TextToSpeech.stop();
    } else if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  } catch {
    /* rien à arrêter */
  }
}

/** Colle les morceaux voisins de même langue : [["Écoute.","fr"],["Maman","fr"],["Mum","en"]] → 2 phrases. */
export function regrouper(morceaux: [string, Langue][]): [string, Langue][] {
  const sortie: [string, Langue][] = [];
  for (const [texte, langue] of morceaux) {
    const t = texte.trim();
    if (!t) continue;
    const dernier = sortie[sortie.length - 1];
    if (dernier && dernier[1] === langue) dernier[0] = `${dernier[0]}${/[.!?]$/.test(dernier[0]) ? "" : "."} ${t}`;
    else sortie.push([t, langue]);
  }
  return sortie;
}

/** Dit une suite de morceaux dans l'ordre, ex. [["bonjour","fr"],["Hello!","en"]]. */
export async function direSuite(morceaux: Morceau[], vitesse = VITESSE_PAR_DEFAUT): Promise<void> {
  await arreter();
  const moi = jeton;
  // Les textes enregistrés ne sont jamais collés à leurs voisins (la clé de la table est le texte exact) ;
  // les autres morceaux voisins de même langue sont regroupés comme avant (ADR-017).
  const suite: Morceau[] = [];
  let attente: [string, Langue][] = [];
  for (const m of morceaux) {
    if (fichierVoix(m[0], m[1], m[2])) {
      suite.push(...regrouper(attente), m[2] ? [m[0].trim(), m[1], m[2]] : [m[0].trim(), m[1]]);
      attente = [];
    } else attente.push([m[0], m[1]]);
  }
  suite.push(...regrouper(attente));
  for (const [texte, langue, voix] of suite) {
    if (moi !== jeton) return;
    try {
      const fichier = fichierVoix(texte, langue, voix);
      if (fichier && (await jouerFichier(fichier, vitesse < VITESSE_PAR_DEFAUT))) continue;
      if (moi !== jeton) return;
      if (estNatif()) await direNatif(texte, langue, vitesse);
      else await direWeb(texte, langue, vitesse);
    } catch {
      return;
    }
  }
}

export const dire = (texte: string, langue: Langue = "en", vitesse = VITESSE_PAR_DEFAUT) => direSuite([[texte, langue]], vitesse);
