/**
 * partage.ts — Partage des progrès entre les appareils de la famille (téléphone, PC, Clara), ADR-008.
 *
 * PRINCIPE (sans compte, sans e-mail) :
 * - un « code famille » secret (24 caractères tirés au hasard) est créé dans l'espace parent d'un appareil,
 *   puis tapé dans l'espace parent des autres appareils ;
 * - la base Supabase (Europe) garde UN enregistrement par famille : l'instantané de stockage.ts ;
 *   la table n'est lisible par personne : on passe par deux fonctions (mlew_lire, mlew_ecrire) qui
 *   exigent le code (la base ne garde que son empreinte SHA-256) — voir supabase/migrations/ ;
 * - à l'ouverture de l'appli, au retour sur l'appli et 3 s après chaque changement : on lit la base,
 *   on fusionne (fusion.ts), on enregistre le résultat sur l'appareil puis dans la base.
 * - hors ligne ou base absente : rien ne se passe, l'appli marche comme avant, on réessaie plus tard.
 * CONFIGURATION : src/donnees/config-partage.ts (adresse du projet + clé publique « publishable »,
 * publique par nature). Vide = partage désactivé, l'espace parent l'indique.
 * Données envoyées : prénoms (clés alessia/eleanor), compagnons, niveaux, progrès. Rien d'autre.
 */
import { CONFIG_PARTAGE } from "@/donnees/config-partage";
import { ENFANTS } from "@/donnees/enfants";
import { fusionner } from "@/donnees/fusion";
import { EVENEMENT_CHANGEMENT, appliquerInstantane, instantane, type Instantane } from "@/donnees/stockage";

const CLE_CODE = "mlew.partage.code";
const CLE_ETAT = "mlew.partage.etat";
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sans 0/O ni 1/I : plus facile à recopier

export const partageConfigure = () => !!(CONFIG_PARTAGE.url && CONFIG_PARTAGE.cle);

export function lireCode(): string | null {
  try {
    return localStorage.getItem(CLE_CODE);
  } catch {
    return null;
  }
}

/** Normalise un code tapé à la main : majuscules, sans espaces ni tirets. */
export const normaliserCode = (c: string) => c.toUpperCase().replace(/[^A-Z0-9]/g, "");
/** Affiche un code par groupes de 4 : ABCD-EFGH-… */
export const afficherCode = (c: string) => c.match(/.{1,4}/g)?.join("-") ?? c;

export function creerCode(): string {
  const octets = crypto.getRandomValues(new Uint8Array(24));
  return Array.from(octets, (o) => ALPHABET[o % ALPHABET.length]).join("");
}

export interface EtatPartage {
  derniere: number | null; // date de la dernière synchronisation réussie
  erreur: string | null;
}
export function lireEtat(): EtatPartage {
  try {
    return { derniere: null, erreur: null, ...JSON.parse(localStorage.getItem(CLE_ETAT) ?? "{}") };
  } catch {
    return { derniere: null, erreur: null };
  }
}
function ecrireEtat(e: EtatPartage) {
  try {
    localStorage.setItem(CLE_ETAT, JSON.stringify(e));
    window.dispatchEvent(new Event("mlew-partage"));
  } catch {
    /* rien */
  }
}

async function rpc(fonction: string, corps: unknown): Promise<unknown> {
  const r = await fetch(`${CONFIG_PARTAGE.url}/rest/v1/rpc/${fonction}`, {
    method: "POST",
    headers: { apikey: CONFIG_PARTAGE.cle, "Content-Type": "application/json" },
    body: JSON.stringify(corps),
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const texte = await r.text();
  return texte ? JSON.parse(texte) : null;
}

let enCours: Promise<void> | null = null;
let ignorerEvenements = false;

/** Lit la base, fusionne, enregistre ici et là-bas. Sans effet si pas de code ou pas de configuration. */
export function synchroniser(): Promise<void> {
  if (enCours) return enCours;
  const code = lireCode();
  if (!code || !partageConfigure() || typeof navigator !== "undefined" && navigator.onLine === false) return Promise.resolve();
  enCours = (async () => {
    try {
      const distant = (await rpc("mlew_lire", { p_code: code })) as Instantane | null;
      const local = instantane(ENFANTS.map((e) => e.cle));
      const fusion = fusionner(local, distant);
      ignorerEvenements = true;
      try {
        appliquerInstantane(fusion);
      } finally {
        ignorerEvenements = false;
      }
      await rpc("mlew_ecrire", { p_code: code, p_donnees: fusion });
      ecrireEtat({ derniere: Date.now(), erreur: null });
    } catch (e) {
      ecrireEtat({ ...lireEtat(), erreur: e instanceof Error ? e.message : "erreur" });
    } finally {
      enCours = null;
    }
  })();
  return enCours;
}

/** Enregistre le code famille sur cet appareil et synchronise tout de suite. */
export async function utiliserCode(code: string | null): Promise<void> {
  try {
    if (code) localStorage.setItem(CLE_CODE, normaliserCode(code));
    else localStorage.removeItem(CLE_CODE);
  } catch {
    /* rien */
  }
  ecrireEtat({ derniere: null, erreur: null });
  if (code) await synchroniser();
}

let minuteur: ReturnType<typeof setTimeout> | null = null;
let demarre = false;

/** À appeler une fois au démarrage de l'appli (composant Partage dans layout.tsx). */
export function demarrerPartage(): () => void {
  if (demarre) return () => {};
  demarre = true;
  const apresChangement = () => {
    if (ignorerEvenements) return;
    if (minuteur) clearTimeout(minuteur);
    minuteur = setTimeout(() => void synchroniser(), 3000);
  };
  const auRetour = () => {
    if (document.visibilityState === "visible") void synchroniser();
  };
  window.addEventListener(EVENEMENT_CHANGEMENT, apresChangement);
  document.addEventListener("visibilitychange", auRetour);
  window.addEventListener("online", auRetour);
  void synchroniser();
  return () => {
    demarre = false;
    window.removeEventListener(EVENEMENT_CHANGEMENT, apresChangement);
    document.removeEventListener("visibilitychange", auRetour);
    window.removeEventListener("online", auRetour);
  };
}
