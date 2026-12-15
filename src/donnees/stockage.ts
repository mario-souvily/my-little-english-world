/**
 * stockage.ts — Tout ce que l'appli enregistre sur l'appareil (ADR-006).
 *
 * RÔLE : SEUL fichier qui touche au stockage (localStorage, qui persiste dans l'APK Capacitor comme dans
 * Chrome). Trois choses par enfant : son compagnon, ses progrès, ses réglages (niveau). Plus un réglage
 * commun (dire le français). Quand Supabase arrivera (phase 3), on ajoutera l'envoi vers la base ICI,
 * sans changer les écrans.
 * PIÈGE : localStorage peut être indisponible ou corrompu : tout est dans try/catch, et une lecture ratée
 * rend la valeur par défaut, jamais une erreur à l'écran.
 * Clés : mlew.compagnon.<enfant>, mlew.progres.<enfant>, mlew.reglages.<enfant>, mlew.reglages.
 */
import { ANIMAUX, COULEURS, type ChoixCompagnon } from "@/metier/compagnons";
import { enfantDe, type Niveau } from "@/donnees/enfants";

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

/* ---------- Compagnon ---------- */

/** Compagnon choisi, ou celui par défaut de l'enfant (enfants.ts) s'il n'a encore rien choisi. */
export function lireCompagnon(enfant: string): ChoixCompagnon {
  const c = lire<ChoixCompagnon>(`mlew.compagnon.${enfant}`);
  const valide = c && ANIMAUX.some((a) => a.cle === c.animal) && COULEURS.some((x) => x.cle === c.couleur);
  return valide ? c : (enfantDe(enfant)?.compagnon ?? { animal: "cat", couleur: "pink" });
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
  /** prononciation : pour chaque mot, essais réussis / pas réussis au micro (ecoute.ts, ADR-012) */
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
/** Enregistre un essai de prononciation (aucun son n'est gardé : seulement réussi / pas réussi). */
export function enregistrerOral(enfant: string, mot: string, ok: boolean): void {
  const p = lireProgres(enfant);
  const oral = { ...(p.oral ?? {}) };
  const m = oral[mot] ?? { ok: 0, ko: 0 };
  oral[mot] = ok ? { ...m, ok: m.ok + 1 } : { ...m, ko: m.ko + 1 };
  ecrire(`mlew.progres.${enfant}`, { ...p, oral });
}

/** Nombre de leçons terminées aujourd'hui sur cet appareil. */
export function leconsAujourdhui(enfant: string): number {
  const p = lireProgres(enfant);
  return p.jourLecons?.date === aujourdhui() ? p.jourLecons.n : 0;
}

/** Mots déjà appris que l'enfant n'a pas encore réussi à dire au micro (plus d'essais ratés que réussis). */
export function motsARedire(enfant: string): string[] {
  const o = lireProgres(enfant).oral ?? {};
  return Object.entries(o).filter(([, s]) => s.ok === 0 && s.ko > 0).sort((a, b) => b[1].ko - a[1].ko).map(([m]) => m);
}

export const effacerProgres = (enfant: string) => ecrire(`mlew.progres.${enfant}`, { ...PROGRES_VIDE, remiseAZero: Date.now() });

/* ---------- Réglages ---------- */

export interface ReglagesEnfant {
  niveau: Niveau;
}
export function lireReglagesEnfant(enfant: string): ReglagesEnfant {
  const r = lire<ReglagesEnfant>(`mlew.reglages.${enfant}`);
  const niveau = r?.niveau === "petit" || r?.niveau === "grand" ? r.niveau : (enfantDe(enfant)?.niveau ?? "petit");
  return { niveau };
}
export const ecrireReglagesEnfant = (enfant: string, r: ReglagesEnfant) => ecrire(`mlew.reglages.${enfant}`, { ...r, maj: Date.now() });

export interface ReglagesCommuns {
  /** dire aussi le mot en français pendant la découverte */
  direFrancais: boolean;
  /** proposer le micro « Say it! » pour vérifier la prononciation (ADR-012) */
  verifierPrononciation: boolean;
}
export function lireReglagesCommuns(): ReglagesCommuns {
  const r = lire<ReglagesCommuns>("mlew.reglages");
  return { direFrancais: r?.direFrancais ?? true, verifierPrononciation: r?.verifierPrononciation ?? true };
}
export const ecrireReglagesCommuns = (r: ReglagesCommuns) => ecrire("mlew.reglages", { ...r, maj: Date.now() });

/* ---------- Instantané (pour le partage entre appareils, voir partage.ts) ---------- */

/** Toutes les données de l'appareil, telles qu'enregistrées (avec leurs dates `maj`). */
export interface Instantane {
  version: 1;
  enfants: Record<string, { compagnon: unknown; progres: Progres | null; reglages: unknown }>;
  reglages: unknown;
}

export function instantane(enfants: string[]): Instantane {
  return {
    version: 1,
    enfants: Object.fromEntries(
      enfants.map((e) => [e, { compagnon: lire(`mlew.compagnon.${e}`), progres: lire<Progres>(`mlew.progres.${e}`), reglages: lire(`mlew.reglages.${e}`) }]),
    ),
    reglages: lire("mlew.reglages"),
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
}

export const EVENEMENT_CHANGEMENT = EVENEMENT;
