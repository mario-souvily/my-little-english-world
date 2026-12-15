/**
 * stockage.ts — Enregistrement local des choix de chaque enfant (ADR-006).
 *
 * RÔLE : lire et écrire le compagnon choisi par un enfant, sur l'appareil (localStorage, qui persiste dans
 * l'APK Capacitor comme dans Chrome). C'est le SEUL fichier qui touche au stockage : quand Supabase arrivera,
 * on y ajoutera l'envoi vers la base sans changer les écrans.
 * PIÈGE : localStorage peut être indisponible (navigation privée, quota) : tout est dans try/catch,
 * et une lecture ratée rend « pas encore choisi », jamais une erreur à l'écran.
 */
import { ANIMAUX, COULEURS, type ChoixCompagnon } from "@/metier/compagnons";

const cleStockage = (enfant: string) => `mlew.compagnon.${enfant}`;
const EVENEMENT = "mlew-compagnon"; // prévient les autres écrans ouverts que le choix a changé

export function lireCompagnon(enfant: string): ChoixCompagnon | null {
  try {
    const brut = localStorage.getItem(cleStockage(enfant));
    if (!brut) return null;
    const c = JSON.parse(brut) as ChoixCompagnon;
    const valide = ANIMAUX.some((a) => a.cle === c.animal) && COULEURS.some((x) => x.cle === c.couleur);
    return valide ? c : null;
  } catch {
    return null;
  }
}

export function ecrireCompagnon(enfant: string, choix: ChoixCompagnon): void {
  try {
    localStorage.setItem(cleStockage(enfant), JSON.stringify(choix));
    window.dispatchEvent(new Event(EVENEMENT));
  } catch {
    /* stockage indisponible : le choix vaut pour cette fois seulement */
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
