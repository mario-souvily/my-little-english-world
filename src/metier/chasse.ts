/**
 * chasse.ts — La chasse au trésor du jour (ADR-030, idée 1 retenue par Mario le 25/12/2026).
 *
 * PRINCIPE : chaque jour, trois missions à faire EN VRAI dans la maison (« Find something red! », « Show me your
 * nose! », « Let's find: socks! »). L'enfant cherche, un parent valide d'un appui. L'anglais sort de l'écran.
 * - Les missions sont les mêmes toute la journée pour un enfant (tirage fixé par la date et la clé de l'enfant),
 *   et changent le lendemain.
 * - On pioche d'abord dans les mots APPRIS des catégories qu'on trouve dans une maison ; s'il en manque, on
 *   complète avec les couleurs (la carte montre l'image et dit le mot : pas besoin de l'avoir appris).
 * - Récompense (stockage.ts, validerMission) : 1 étoile par mission, 2 de plus pour les trois.
 * PHRASES : sans article devant le mot (« Let's find: milk! ») pour rester justes avec tous les mots.
 * Fonction pure : testée par tests/recompenses.test.ts.
 */
import { ILES, type Mot } from "@/contenus/vocabulaire";
import { MISSIONS_PAR_JOUR, type Progres } from "@/donnees/stockage";
import { langueFamille } from "@/metier/langue";
import type { Langue } from "@/metier/voix";

/** Catégories qu'on peut chercher chez soi. */
const A_LA_MAISON = ["couleurs", "objets", "vetements", "maison", "repas", "fruits", "legumes", "aliments", "gouter", "corps"];
/** Mots écartés : pas trouvables ou pas souhaitables comme mission (repas de la journée, couteau, clé…). */
const ECARTES = ["breakfast", "lunch", "dinner", "knife", "key", "house", "phone", "sweets", "chocolate", "hair", "teeth", "white", "grey", "black", "brown"];

export interface Mission {
  mot: Mot;
  en: string;
  fr: string;
  /** la même consigne en espagnol (langue de la famille, ADR-035) */
  es: string;
}

const frSimple = (m: Mot) => m.fr.replace(/\s*\(.*\)/, "");
const esSimple = (m: Mot) => (m.es ?? m.fr).replace(/\s*\(.*\)/, "");
export function missionPour(m: Mot): Mission {
  if (m.cat === "couleurs") return { mot: m, en: `Find something ${m.en}!`, fr: `Trouve quelque chose de cette couleur : ${frSimple(m)} !`, es: `Busca algo de este color: ${esSimple(m)}.` };
  if (m.cat === "corps") return { mot: m, en: `Show me your ${m.en}!`, fr: `Montre-moi : ${frSimple(m)} !`, es: `Enséñame: ${esSimple(m)}.` };
  return { mot: m, en: `Let's find: ${m.en}!`, fr: `Cherche dans la maison : ${frSimple(m)} !`, es: `Busca por la casa: ${esSimple(m)}.` };
}
/** Ce que dit la voix pour une mission (français d'abord, sauf si l'enfant est passé aux consignes en anglais). */
export const voixMission = (x: Mission, anglaisSeul: boolean): [string, Langue][] => (anglaisSeul ? [[x.en, "en"]] : [langueFamille() === "es" ? [x.es, "es"] : [x.fr, "fr"], [x.en, "en"]]);

/** Petit générateur pseudo-aléatoire reproductible (même graine = même suite). */
function hasard(graine: string): () => number {
  let h = 2166136261;
  for (const c of graine) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/** Les trois missions du jour de cet enfant. `jour` : AAAA-MM-JJ. Une seule mission par catégorie si possible. */
export function missionsDuJour(p: Progres, enfant: string, jour: string): Mission[] {
  const alea = hasard(`${jour}|${enfant}`);
  const melanger = <T,>(l: T[]) => l.map((x) => [alea(), x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const utile = (m: Mot) => !ECARTES.includes(m.en);
  const appris = ILES.filter((i) => A_LA_MAISON.includes(i.cle)).flatMap((i) => i.lecons.filter((l) => (p.lecons[l.id] ?? 0) > 0).flatMap((l) => l.mots)).filter(utile);
  const couleurs = (ILES.find((i) => i.cle === "couleurs")?.lecons.flatMap((l) => l.mots) ?? []).filter(utile);
  const choisis: Mot[] = [];
  for (const passe of [0, 1])
    for (const m of [...melanger(appris), ...melanger(couleurs)]) {
      if (choisis.length >= MISSIONS_PAR_JOUR) break;
      if (choisis.some((x) => x.en === m.en) || (passe === 0 && choisis.some((x) => x.cat === m.cat))) continue;
      choisis.push(m);
    }
  return choisis.map(missionPour);
}
