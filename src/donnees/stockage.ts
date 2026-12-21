/**
 * stockage.ts — Tout ce que l'appli enregistre sur l'appareil (ADR-006).
 *
 * RÔLE : SEUL fichier qui touche au stockage (localStorage, qui persiste dans l'APK Capacitor comme dans
 * Chrome). Trois choses par enfant : son compagnon, ses progrès, ses réglages (niveau). Plus un réglage
 * commun (dire le français). Quand Supabase arrivera (phase 3), on ajoutera l'envoi vers la base ICI,
 * sans changer les écrans.
 * PIÈGE : localStorage peut être indisponible ou corrompu : tout est dans try/catch, et une lecture ratée
 * rend la valeur par défaut, jamais une erreur à l'écran.
 * Clés : mlew.famille (liste des enfants, ADR-010), mlew.compagnon.<enfant>, mlew.progres.<enfant>,
 * mlew.reglages.<enfant>, mlew.reglages.
 */
import { ANIMAUX, COULEURS, type ChoixCompagnon } from "@/metier/compagnons";
import { EMPLACEMENTS, FAMILLE_PAR_DEFAUT, MAX_ENFANTS, PRENOM_MAX, compagnonParDefaut, niveauParDefaut, type Niveau, type Profil } from "@/donnees/enfants";

const EVENEMENT = "mlew-changement"; // prévient les écrans ouverts qu'une donnée a changé

function lire<T>(cle: string): T | null {
  try {
    const brut = localStorage.getItem(cle);
    return brut ? (JSON.parse(brut) as T) : null;
  } catch {
    return null;
  }
}

function ecrire(cle: string, valeur: unknown): void {
  try {
    if (valeur === null) localStorage.removeItem(cle);
    else localStorage.setItem(cle, JSON.stringify(valeur));
    window.dispatchEvent(new Event(EVENEMENT));
  } catch {
    /* stockage indisponible : la donnée vaut pour cette fois seulement */
  }
}

/** S'abonne aux changements (même onglet ou autre onglet) ; renvoie la fonction de désabonnement. */
export function surChangement(rappel: () => void): () => void {
  window.addEventListener(EVENEMENT, rappel);
  window.addEventListener("storage", rappel);
  return () => {
    window.removeEventListener(EVENEMENT, rappel);
    window.removeEventListener("storage", rappel);
  };
}

/* ---------- Famille (ADR-010) ---------- */

/** Liste des enfants telle qu'enregistrée : `maj` sert à la fusion entre appareils (le plus récent gagne). */
interface FamilleStockee {
  liste: Profil[];
  maj: number;
}

/** Nettoie un prénom saisi : espaces superflus retirés, longueur limitée. Vide = refusé (null). */
export function nettoyerPrenom(brut: string): string | null {
  const p = brut.replace(/\s+/g, " ").trim().slice(0, PRENOM_MAX).trim();
  return p ? p : null;
}

/** Les enfants de la famille. Rien d'enregistré (ou donnée corrompue) = Alessia et Eléanor. */
export function lireFamille(): Profil[] {
  const f = lire<FamilleStockee>("mlew.famille");
  if (!f || !Array.isArray(f.liste)) return FAMILLE_PAR_DEFAUT;
  const vus = new Set<string>();
  const liste: Profil[] = [];
  for (const p of f.liste) {
    const prenom = typeof p?.prenom === "string" ? nettoyerPrenom(p.prenom) : null;
    if (!prenom || !(EMPLACEMENTS as readonly string[]).includes(p.cle) || vus.has(p.cle)) continue;
    vus.add(p.cle);
    liste.push({ cle: p.cle, prenom });
  }
  return liste.length ? liste : FAMILLE_PAR_DEFAUT;
}
const ecrireFamille = (liste: Profil[]) => ecrire("mlew.famille", { liste, maj: Date.now() });

export const prenomDe = (cle: string): string | undefined => lireFamille().find((p) => p.cle === cle)?.prenom;

/**
 * Ajoute un enfant dans le premier emplacement libre. Renvoie son profil, ou null si la famille est pleine
 * ou le prénom vide. Ses données repartent de zéro : la remise à zéro datée empêche le retour d'anciens
 * progrès venus du partage (un emplacement libéré puis réutilisé).
 */
export function ajouterEnfant(prenomSaisi: string): Profil | null {
  const prenom = nettoyerPrenom(prenomSaisi);
  const famille = lireFamille();
  const cle = EMPLACEMENTS.find((c) => !famille.some((p) => p.cle === c));
  if (!prenom || !cle || famille.length >= MAX_ENFANTS) return null;
  const profil = { cle, prenom };
  effacerProgres(cle);
  ecrireCompagnon(cle, compagnonParDefaut(cle, prenom));
  ecrireReglagesEnfant(cle, { niveau: niveauParDefaut(cle, prenom) });
  ecrireFamille([...famille, profil]);
  return profil;
}

export function renommerEnfant(cle: string, prenomSaisi: string): void {
  const prenom = nettoyerPrenom(prenomSaisi);
  if (!prenom) return;
  ecrireFamille(lireFamille().map((p) => (p.cle === cle ? { ...p, prenom } : p)));
}

/** Retire un enfant (au moins un doit rester) et efface ses progrès ; l'emplacement redevient libre. */
export function retirerEnfant(cle: string): void {
  const famille = lireFamille();
  if (famille.length <= 1) return;
  effacerProgres(cle);
  ecrireFamille(famille.filter((p) => p.cle !== cle));
}

/* ---------- Compagnon ---------- */

/** Compagnon choisi, ou celui par défaut de l'enfant (enfants.ts) s'il n'a encore rien choisi. */
export function lireCompagnon(enfant: string): ChoixCompagnon {
  const c = lire<ChoixCompagnon>(`mlew.compagnon.${enfant}`);
  const valide = c && ANIMAUX.some((a) => a.cle === c.animal) && COULEURS.some((x) => x.cle === c.couleur);
  return valide ? c : compagnonParDefaut(enfant, prenomDe(enfant));
}
export const ecrireCompagnon = (enfant: string, choix: ChoixCompagnon) => ecrire(`mlew.compagnon.${enfant}`, { animal: choix.animal, couleur: choix.couleur, maj: Date.now() });

/* ---------- Progrès ---------- */

export interface Progres {
  /** étoiles (1 à 3) de chaque leçon terminée, par identifiant de leçon */
  lecons: Record<string, number>;
  /** pour chaque mot (identifiant), bonnes et mauvaises réponses cumulées */
  mots: Record<string, { ok: number; ko: number }>;
  /** jours où l'enfant a joué (AAAA-MM-JJ), pour la série de jours */
  jours: string[];
  /** ancienne prononciation au micro (ADR-012, retirée par ADR-017) */
  /** OBSOLÈTE (micro retiré, ADR-017) : gardé pour lire et fusionner les anciennes données sans erreur. */
  oral?: Record<string, { ok: number; ko: number }>;
  /** leçons terminées aujourd'hui sur cet appareil (pour proposer une pause après 3 : séances courtes, ADR-014) */
  jourLecons?: { date: string; n: number };
  /** date (ms) de la dernière remise à zéro par un parent : les progrès plus anciens venant du partage sont ignorés */
  remiseAZero?: number;
}
const PROGRES_VIDE: Progres = { lecons: {}, mots: {}, jours: [] };

export function lireProgres(enfant: string): Progres {
  const p = lire<Progres>(`mlew.progres.${enfant}`);
  return p && typeof p === "object" ? { ...PROGRES_VIDE, ...p } : { ...PROGRES_VIDE };
}

export const aujourdhui = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/** Enregistre une partie : étoiles de la leçon (garde le meilleur score) et réponses mot par mot. */
export function enregistrerPartie(enfant: string, resultats: { mot: string; ok: boolean }[], lecon?: { id: string; etoiles: number }): void {
  const p = lireProgres(enfant);
  for (const r of resultats) {
    const m = p.mots[r.mot] ?? { ok: 0, ko: 0 };
    if (r.ok) m.ok += 1;
    else m.ko += 1;
    p.mots[r.mot] = m;
  }
  if (lecon) p.lecons[lecon.id] = Math.max(p.lecons[lecon.id] ?? 0, lecon.etoiles);
  const j = aujourdhui();
  if (lecon) p.jourLecons = { date: j, n: (p.jourLecons?.date === j ? p.jourLecons.n : 0) + 1 };
  if (!p.jours.includes(j)) p.jours = [...p.jours, j].slice(-60);
  ecrire(`mlew.progres.${enfant}`, p);
}

/** Remise à zéro : on garde la date de remise à zéro pour que le partage ne ramène pas les anciens progrès. */
/** Nombre de leçons terminées aujourd'hui sur cet appareil. */
export function leconsAujourdhui(enfant: string): number {
  const p = lireProgres(enfant);
  return p.jourLecons?.date === aujourdhui() ? p.jourLecons.n : 0;
}

export const effacerProgres = (enfant: string) => ecrire(`mlew.progres.${enfant}`, { ...PROGRES_VIDE, remiseAZero: Date.now() });

/* ---------- Réglages ---------- */

export interface ReglagesEnfant {
  niveau: Niveau;
}
export function lireReglagesEnfant(enfant: string): ReglagesEnfant {
  const r = lire<ReglagesEnfant>(`mlew.reglages.${enfant}`);
  const niveau = r?.niveau === "petit" || r?.niveau === "grand" ? r.niveau : niveauParDefaut(enfant, prenomDe(enfant));
  return { niveau };
}
export const ecrireReglagesEnfant = (enfant: string, r: ReglagesEnfant) => ecrire(`mlew.reglages.${enfant}`, { ...r, maj: Date.now() });

export interface ReglagesCommuns {
  /** dire aussi le mot en français pendant la découverte */
  direFrancais: boolean;
}
export function lireReglagesCommuns(): ReglagesCommuns {
  const r = lire<ReglagesCommuns>("mlew.reglages");
  return { direFrancais: r?.direFrancais ?? true };
}
export const ecrireReglagesCommuns = (r: ReglagesCommuns) => ecrire("mlew.reglages", { ...r, maj: Date.now() });

/* ---------- Instantané (pour le partage entre appareils, voir partage.ts) ---------- */

/** Toutes les données de l'appareil, telles qu'enregistrées (avec leurs dates `maj`). */
export interface Instantane {
  version: 1;
  enfants: Record<string, { compagnon: unknown; progres: Progres | null; reglages: unknown }>;
  reglages: unknown;
  /** liste des enfants (ADR-010) ; absente des anciens instantanés */
  famille?: unknown;
}

export function instantane(enfants: string[]): Instantane {
  return {
    version: 1,
    enfants: Object.fromEntries(
      enfants.map((e) => [e, { compagnon: lire(`mlew.compagnon.${e}`), progres: lire<Progres>(`mlew.progres.${e}`), reglages: lire(`mlew.reglages.${e}`) }]),
    ),
    reglages: lire("mlew.reglages"),
    famille: lire("mlew.famille"),
  };
}

/** Écrit un instantané fusionné sur l'appareil (sans redéclencher le partage, voir partage.ts). */
export function appliquerInstantane(inst: Instantane): void {
  for (const [e, d] of Object.entries(inst.enfants)) {
    ecrire(`mlew.compagnon.${e}`, d.compagnon ?? null);
    ecrire(`mlew.progres.${e}`, d.progres ?? null);
    ecrire(`mlew.reglages.${e}`, d.reglages ?? null);
  }
  ecrire("mlew.reglages", inst.reglages ?? null);
  ecrire("mlew.famille", inst.famille ?? null);
}

export const EVENEMENT_CHANGEMENT = EVENEMENT;
