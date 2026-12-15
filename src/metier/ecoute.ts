/**
 * ecoute.ts — Écouter l'enfant dire un mot (reconnaissance vocale), pour vérifier sa prononciation.
 *
 * DEUX CHEMINS :
 * - APK Android : plugin @capacitor-community/speech-recognition = le service de reconnaissance du téléphone
 *   (Google en général ; hors ligne si le pack de langue anglaise est installé, sinon en ligne) ;
 * - PC : SpeechRecognition du navigateur (Chrome / Edge, en ligne).
 * L'appli N'ENREGISTRE AUCUN SON : elle reçoit seulement le texte reconnu (5 propositions au plus) et garde
 * uniquement « réussi / pas réussi » par mot (stockage.ts, champ `oral`). Voir ADR-012.
 * Résultats : « ok » avec les phrases entendues, « rien » (silence), « refuse » (micro refusé),
 * « indisponible » (pas de service de reconnaissance), « erreur ».
 * PIÈGE : on coupe la voix de l'appli AVANT d'écouter, sinon le téléphone se reconnaît lui-même.
 */
import { arreter } from "@/metier/voix";

export type ResultatEcoute =
  | { etat: "ok"; phrases: string[] }
  | { etat: "rien" | "refuse" | "indisponible" | "erreur" };

const LANGUE = "en-GB";
const DUREE_MAX = 7000; // ms : au-delà, on arrête d'écouter (un enfant peut ne rien dire)

function estNatif(): boolean {
  try {
    const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
    return !!cap?.isNativePlatform?.();
  } catch {
    return false;
  }
}

type ReconnaissanceWeb = {
  lang: string;
  maxAlternatives: number;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

function constructeurWeb(): (new () => ReconnaissanceWeb) | null {
  const w = window as unknown as { SpeechRecognition?: new () => ReconnaissanceWeb; webkitSpeechRecognition?: new () => ReconnaissanceWeb };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/** Le micro peut-il servir ici ? (sans demander la permission) */
export async function ecouteDisponible(): Promise<boolean> {
  try {
    if (estNatif()) {
      const { SpeechRecognition } = await import("@capacitor-community/speech-recognition");
      return (await SpeechRecognition.available()).available;
    }
    return !!constructeurWeb();
  } catch {
    return false;
  }
}

async function ecouterNatif(): Promise<ResultatEcoute> {
  const { SpeechRecognition } = await import("@capacitor-community/speech-recognition");
  if (!(await SpeechRecognition.available()).available) return { etat: "indisponible" };
  let perm = await SpeechRecognition.checkPermissions();
  if (perm.speechRecognition !== "granted") perm = await SpeechRecognition.requestPermissions();
  if (perm.speechRecognition !== "granted") return { etat: "refuse" };
  const minuteur = setTimeout(() => void SpeechRecognition.stop().catch(() => {}), DUREE_MAX);
  try {
    const r = await SpeechRecognition.start({ language: LANGUE, maxResults: 5, popup: false, partialResults: false });
    const phrases = (r.matches ?? []).filter(Boolean);
    return phrases.length ? { etat: "ok", phrases } : { etat: "rien" };
  } catch (e) {
    const m = String(e instanceof Error ? e.message : e).toLowerCase();
    return m.includes("match") || m.includes("speech") || m.includes("timeout") ? { etat: "rien" } : { etat: "erreur" };
  } finally {
    clearTimeout(minuteur);
  }
}

function ecouterWeb(): Promise<ResultatEcoute> {
  const C = constructeurWeb();
  if (!C) return Promise.resolve({ etat: "indisponible" });
  return new Promise((fini) => {
    let rendu = false;
    const rendre = (r: ResultatEcoute) => {
      if (!rendu) {
        rendu = true;
        fini(r);
      }
    };
    const rec = new C();
    rec.lang = LANGUE;
    rec.maxAlternatives = 5;
    rec.interimResults = false;
    rec.continuous = false;
    rec.onresult = (e) => {
      const phrases: string[] = [];
      for (let i = 0; i < e.results.length; i++) for (let j = 0; j < e.results[i].length; j++) phrases.push(e.results[i][j].transcript);
      rendre(phrases.length ? { etat: "ok", phrases } : { etat: "rien" });
    };
    rec.onerror = (e) => rendre(e.error === "not-allowed" || e.error === "service-not-allowed" ? { etat: "refuse" } : e.error === "no-speech" ? { etat: "rien" } : { etat: "erreur" });
    rec.onend = () => rendre({ etat: "rien" });
    try {
      rec.start();
    } catch {
      rendre({ etat: "erreur" });
    }
    setTimeout(() => {
      try {
        rec.stop();
      } catch {
        /* déjà arrêté */
      }
    }, DUREE_MAX);
  });
}

export async function ecouter(): Promise<ResultatEcoute> {
  await arreter();
  try {
    return estNatif() ? await ecouterNatif() : await ecouterWeb();
  } catch {
    return { etat: "erreur" };
  }
}
