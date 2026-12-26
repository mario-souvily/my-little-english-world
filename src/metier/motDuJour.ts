/**
 * motDuJour.ts — Le mot du jour (ADR-030, idée 2) : le même mot pour toute la journée, dans l'appli (écran
 * « Today ») ET dans le widget de l'écran d'accueil d'Android (MotDuJourWidget.java).
 *
 * LES DEUX DOIVENT DONNER LE MÊME MOT. Règle commune : numéro du jour (jours écoulés depuis le 1/1/1970, à la date
 * LOCALE) modulo le nombre de mots de la liste. La liste est écrite dans public/mot-du-jour.json par
 * `npx tsx scripts/mot-du-jour.ts` (à relancer quand le vocabulaire ou les images changent ; un test vérifie
 * qu'elle est à jour). Le widget lit ce fichier dans l'APK (assets/public/mot-du-jour.json).
 * LISTE : les mots qui ont une image en fichier et qui ne sont pas des phrases, dans l'ordre du vocabulaire,
 * puis mélangés une fois pour toutes par un tirage fixe (sinon on aurait 12 fruits douze jours de suite).
 */
import { imageDe } from "@/contenus/images";
import { MOTS_NIVEAU_1 } from "@/contenus/vocabulaire";

export interface MotDuJour {
  en: string;
  fr: string;
  cat: string;
  /** chemin de l'image sous public/ (sans barre au début), pour le widget */
  image: string;
}

/** La liste complète, dans son ordre définitif. */
export function listeMotsDuJour(): MotDuJour[] {
  const vus = new Set<string>();
  const liste: MotDuJour[] = [];
  for (const m of MOTS_NIVEAU_1) { // un mot, une image : pas les phrases du niveau 2
    const img = imageDe(m.en, m.cat);
    if (img.type !== "fichier" || img.scene || vus.has(m.en)) continue;
    vus.add(m.en);
    liste.push({ en: m.en, fr: m.fr.replace(/\s*\(.*\)/, ""), cat: m.cat, image: img.valeur.replace(/^.*\/images\//, "images/") });
  }
  // Mélange fixe : chaque mot reçoit un rang calculé à partir de son texte (indépendant de l'ordre du vocabulaire).
  const rang = (t: string) => {
    let h = 2166136261;
    for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return h >>> 0;
  };
  return liste.sort((a, b) => rang(a.en) - rang(b.en) || a.en.localeCompare(b.en));
}

/** Numéro du jour local (identique à LocalDate.now().toEpochDay() côté Android). */
export const numeroDuJour = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);

export function motDuJour(d = new Date()): MotDuJour {
  const liste = listeMotsDuJour();
  return liste[numeroDuJour(d) % liste.length];
}
