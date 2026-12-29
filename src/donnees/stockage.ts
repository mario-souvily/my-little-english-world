/**
 * stockage.ts — Tout ce que l'appli enregistre sur l'appareil (ADR-006).
 *
 * RÔLE : SEUL fichier qui touche au stockage (localStorage, qui persiste dans l'APK Capacitor comme dans
 * Chrome). Trois choses par enfant : son compagnon, ses progrès, ses réglages (niveau). Plus un réglage
 * commun (dire le français). Quand Supabase arrivera (phase 3), on ajoutera l'envoi vers la base ICI,
 * sans changer les écrans.
 * PIÈGE : localStorage peut être indisponible ou corrompu : tout est dans try/catch, et une lecture ratée
 * rend la valeur par défaut, jamais une erreur à l'écran.
 * Récompenses (ADR-027) : étoiles bonus, achats et tenue du compagnon sont rangés DANS les progrès de l'enfant
 * (une remise à zéro efface tout d'un coup, et le partage les fusionne avec le reste).
 * Mots de la famille (ADR-027) : mlew.mesmots, avec les photos ; JAMAIS envoyés au partage (photos de famille).
 * Clés : mlew.mesmots, mlew.famille (liste des enfants, ADR-010), mlew.compagnon.<enfant>, mlew.progres.<enfant>,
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
  /** étoiles gagnées dans les mini-jeux et le jeu à deux (les étoiles des leçons sont dans `lecons`) — ADR-027 */
  bonus?: number;
  /** identifiants des cadeaux achetés pour le compagnon (recompenses.ts) */
  achats?: string[];
  /**
   * ce qui est porté ou choisi en ce moment : accessoires « a- », un pelage « c- », l'ami qui suit « f- »
   * (recompenses.ts) ; `maj` : le plus récent gagne entre deux appareils
   */
  tenue?: { liste: string[]; maj: number };
  /**
   * l'œuf acheté (ADR-040) : son identifiant d'achat (« o-1 »… « o-8 »), le nombre de leçons finies depuis l'achat
   * (il est prêt à éclore à 5), et `eclos` quand l'enfant l'a fait éclore. Un seul œuf à la fois.
   */
  oeuf?: { id: string; fait: number; eclos?: boolean };
  /** journal des 21 derniers jours (pour le bilan du parent) : leçons finies, mots réussis / ratés ce jour-là */
  journal?: Record<string, { lecons: number; ok: string[]; ko: string[] }>;
  /** chasse au trésor du jour (ADR-030) : date AAAA-MM-JJ et mots anglais des missions validées */
  chasse?: { date: string; faits: string[] };
  /** semaines (lundi AAAA-MM-JJ) dont les trois défis ont été réussis ET la médaille réclamée (ADR-030) */
  trophees?: string[];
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
  // L'œuf de la maison (ADR-040) : chaque leçon ou activité FINIE le fait avancer, même rejouée (pas les mini-jeux).
  if (lecon && p.oeuf && !p.oeuf.eclos) p.oeuf = { ...p.oeuf, fait: Math.min(5, (p.oeuf.fait || 0) + 1) };
  if (!p.jours.includes(j)) p.jours = [...p.jours, j].slice(-60);
  // Journal du jour (bilan du parent) : un mot réussi sort de la liste « ratés » du jour, et inversement.
  const jour = p.journal?.[j] ?? { lecons: 0, ok: [], ko: [] };
  for (const r of resultats) {
    jour.ok = jour.ok.filter((m) => m !== r.mot);
    jour.ko = jour.ko.filter((m) => m !== r.mot);
    (r.ok ? jour.ok : jour.ko).push(r.mot);
  }
  if (lecon) jour.lecons += 1;
  p.journal = Object.fromEntries(Object.entries({ ...(p.journal ?? {}), [j]: jour }).sort().slice(-21));
  ecrire(`mlew.progres.${enfant}`, p);
}

/**
 * My English World (src/grands) : note des badges gagnés. Ils sont rangés dans `lecons` sous la clé « badge-<id> »
 * pour voyager avec la sauvegarde par code et la fusion (ADR-039). Ne compte pas comme une partie jouée.
 */
export function enregistrerBadges(enfant: string, ids: string[]): void {
  if (!ids.length) return;
  const p = lireProgres(enfant);
  for (const id of ids) p.lecons[`badge-${id}`] = 1;
  ecrire(`mlew.progres.${enfant}`, p);
}

/**
 * Efface TOUTES les données de l'appli sur cet appareil (famille, progrès, réglages, mots de la famille, code de
 * partage) : droit à l'effacement (RGPD), bouton « Effacer toutes les données » de l'espace parent (ADR-028).
 * Passe directement par localStorage (pas par `ecrire`) : on ne veut PAS déclencher un envoi au partage.
 */
export function effacerTout(): void {
  try {
    for (const cle of Object.keys(localStorage)) if (cle.startsWith("mlew.")) localStorage.removeItem(cle);
  } catch {
    /* stockage indisponible : rien à effacer */
  }
}

/* ---------- Récompenses : étoiles bonus, cadeaux du compagnon (ADR-027) ---------- */

/** Ajoute des étoiles gagnées dans un mini-jeu (et compte le jour comme joué). */
export function ajouterBonus(enfant: string, etoiles: number): void {
  const p = lireProgres(enfant);
  p.bonus = (p.bonus ?? 0) + Math.max(0, Math.round(etoiles));
  const j = aujourdhui();
  if (!p.jours.includes(j)) p.jours = [...p.jours, j].slice(-60);
  ecrire(`mlew.progres.${enfant}`, p);
}

/** Enregistre un cadeau acheté. Le contrôle du prix est fait par recompenses.ts (acheterCadeau). */
export function enregistrerAchat(enfant: string, id: string, portes?: string[]): void {
  const p = lireProgres(enfant);
  if (!(p.achats ?? []).includes(id)) p.achats = [...(p.achats ?? []), id];
  if (portes) p.tenue = { liste: portes, maj: Date.now() };
  ecrire(`mlew.progres.${enfant}`, p);
}

/** Note l'état de l'œuf (acheté, éclos) : le contrôle est fait par recompenses.ts (acheterOeuf, eclore). */
export function ecrireOeuf(enfant: string, oeuf: NonNullable<Progres["oeuf"]>): void {
  const p = lireProgres(enfant);
  p.oeuf = oeuf;
  ecrire(`mlew.progres.${enfant}`, p);
}

/** Change ce que le compagnon porte (accessoires, pelage) et l'ami qui le suit. */
export function ecrireTenue(enfant: string, liste: string[]): void {
  const p = lireProgres(enfant);
  p.tenue = { liste, maj: Date.now() };
  ecrire(`mlew.progres.${enfant}`, p);
}

/* ---------- Chasse au trésor et défis (ADR-030) ---------- */

export const MISSIONS_PAR_JOUR = 3;
/** Missions validées aujourd'hui (liste vide si la dernière chasse date d'un autre jour). */
export function chasseDuJour(p: Progres): string[] {
  return p.chasse?.date === aujourdhui() ? p.chasse.faits : [];
}
/**
 * Valide une mission de la chasse du jour : +1 étoile, et +2 de plus quand les trois sont faites.
 * Renvoie les étoiles gagnées par cet appui (0 si la mission était déjà validée).
 */
export function validerMission(enfant: string, mot: string): number {
  const p = lireProgres(enfant);
  const faits = chasseDuJour(p);
  if (faits.includes(mot) || faits.length >= MISSIONS_PAR_JOUR) return 0;
  const suite = [...faits, mot];
  const gain = 1 + (suite.length === MISSIONS_PAR_JOUR ? 2 : 0);
  p.chasse = { date: aujourdhui(), faits: suite };
  p.bonus = (p.bonus ?? 0) + gain;
  const j = aujourdhui();
  if (!p.jours.includes(j)) p.jours = [...p.jours, j].slice(-60);
  ecrire(`mlew.progres.${enfant}`, p);
  return gain;
}

export const ETOILES_MEDAILLE = 5;
/** Réclame la médaille d'une semaine réussie (une seule fois par semaine) : +5 étoiles. Le contrôle des défis est fait par defis.ts. */
export function reclamerMedaille(enfant: string, semaine: string): boolean {
  const p = lireProgres(enfant);
  if ((p.trophees ?? []).includes(semaine)) return false;
  p.trophees = [...(p.trophees ?? []), semaine];
  p.bonus = (p.bonus ?? 0) + ETOILES_MEDAILLE;
  ecrire(`mlew.progres.${enfant}`, p);
  return true;
}

/* ---------- Mots de la famille (ADR-027) ---------- */

/** Un mot ajouté par le parent, avec sa photo (image réduite, en « data URL »). */
export interface MonMot {
  id: string;
  en: string;
  fr: string;
  photo: string;
}
export const MAX_MES_MOTS = 24;

export function lireMesMots(): MonMot[] {
  const m = lire<{ liste: MonMot[] }>("mlew.mesmots");
  if (!m || !Array.isArray(m.liste)) return [];
  return m.liste.filter((x) => x && typeof x.en === "string" && typeof x.photo === "string" && x.photo.startsWith("data:image/")).slice(0, MAX_MES_MOTS);
}

/** Ajoute un mot. Renvoie false si la liste est pleine, le mot vide, déjà présent, ou si le stockage est plein. */
export function ajouterMonMot(en: string, fr: string, photo: string): boolean {
  const liste = lireMesMots();
  const mot = en.replace(/\s+/g, " ").trim().slice(0, 30);
  if (!mot || !photo.startsWith("data:image/") || liste.length >= MAX_MES_MOTS || liste.some((x) => x.en.toLowerCase() === mot.toLowerCase())) return false;
  const suivante = [...liste, { id: `m${Date.now()}`, en: mot, fr: fr.replace(/\s+/g, " ").trim().slice(0, 30), photo }];
  try {
    localStorage.setItem("mlew.mesmots", JSON.stringify({ liste: suivante })); // direct : on veut SAVOIR si le stockage est plein
    window.dispatchEvent(new Event(EVENEMENT_MES_MOTS));
    return true;
  } catch {
    return false;
  }
}

export function retirerMonMot(id: string): void {
  try {
    localStorage.setItem("mlew.mesmots", JSON.stringify({ liste: lireMesMots().filter((x) => x.id !== id) }));
    window.dispatchEvent(new Event(EVENEMENT_MES_MOTS));
  } catch {
    /* stockage indisponible */
  }
}

/** Événement séparé : les mots de la famille ne déclenchent PAS le partage (partage.ts écoute EVENEMENT). */
const EVENEMENT_MES_MOTS = "mlew-mesmots";
export function surMesMots(rappel: () => void): () => void {
  window.addEventListener(EVENEMENT_MES_MOTS, rappel);
  return () => window.removeEventListener(EVENEMENT_MES_MOTS, rappel);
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
  /** le parent a ouvert toutes les leçons de tous les niveaux (parcours.ts, estOuverte) */
  toutOuvert?: boolean;
  /** My English World (appli des 9-15 ans, src/grands) : tranche d'âge choisie à l'inscription */
  tranche?: "9-11" | "12-15";
}
export function lireReglagesEnfant(enfant: string): ReglagesEnfant {
  const r = lire<ReglagesEnfant>(`mlew.reglages.${enfant}`);
  const niveau = r?.niveau === "petit" || r?.niveau === "grand" ? r.niveau : niveauParDefaut(enfant, prenomDe(enfant));
  return { niveau, toutOuvert: r?.toutOuvert === true, ...(r?.tranche === "9-11" || r?.tranche === "12-15" ? { tranche: r.tranche } : {}) };
}
export const ecrireReglagesEnfant = (enfant: string, r: ReglagesEnfant) => ecrire(`mlew.reglages.${enfant}`, { ...r, maj: Date.now() });

export interface ReglagesCommuns {
  /** dire aussi le mot dans la langue de la famille pendant la découverte */
  direFrancais: boolean;
  /** langue de la famille : consignes et traductions (ADR-035). Français par défaut. */
  langue: "fr" | "es";
  /** le tutoriel du premier lancement a été vu (ou passé) */
  tutorielVu: boolean;
}
export function lireReglagesCommuns(): ReglagesCommuns {
  const r = lire<ReglagesCommuns>("mlew.reglages");
  return { direFrancais: r?.direFrancais ?? true, langue: r?.langue === "es" ? "es" : "fr", tutorielVu: r?.tutorielVu === true };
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
