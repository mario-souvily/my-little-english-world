/**
 * bilan.ts — Le bilan de la semaine pour le parent (ADR-027) : jours joués, leçons, mots acquis, mots qui
 * bloquent, et trois petites phrases anglaises à dire à la maison avec les mots que l'enfant connaît.
 *
 * SOURCE : le journal des progrès (stockage.ts, `journal`, rempli à chaque partie depuis le 25/12/2026).
 * Avant cette date il n'y a pas de journal : le bilan le dit (« pas encore de partie cette semaine »).
 * Fonction pure : testée sans navigateur (tests/recompenses.test.ts).
 * PHRASES : un modèle par catégorie, écrit pour rester correct avec TOUS les mots de la catégorie
 * (pas d'article devant un mot qui n'en prend pas). Si tu ajoutes une catégorie, ajoute son modèle,
 * sinon le modèle général « Say it together » est utilisé.
 */
import { TOUS_LES_MOTS, type Mot } from "@/contenus/vocabulaire";
import type { Progres } from "@/donnees/stockage";

export interface Phrase {
  en: string;
  fr: string;
  /** la même explication en espagnol (langue de la famille, ADR-035) */
  es: string;
}
type Modele = (m: Mot) => Phrase;
const fr = (m: Mot) => m.fr.replace(/\s*\(.*\)/, "");
const note = (m: Mot) => `(${m.en} : ${fr(m)})`;
const es = (m: Mot) => (m.es ?? m.fr).replace(/\s*\(.*\)/, "");
const noteEs = (m: Mot) => `(${m.en}: ${es(m)})`;
const lesAnimaux: Modele = (m) => ({ en: `Where is the ${m.en}?`, fr: `Où est… ? ${note(m)}`, es: `¿Dónde está…? ${noteEs(m)}` });
const aManger: Modele = (m) => ({ en: `Mmm, ${m.en}! Do you want some?`, fr: `Miam ! Tu en veux ? ${note(m)}`, es: `¡Ñam! ¿Quieres? ${noteEs(m)}` });
const MODELES: Record<string, Modele> = {
  couleurs: (m) => ({ en: `What colour is it? It's ${m.en}!`, fr: `C'est de quelle couleur ? C'est ${fr(m)} !`, es: `¿De qué color es? ¡Es ${es(m)}!` }),
  chiffres: (m) => ({ en: `How many? ${m.en[0].toUpperCase()}${m.en.slice(1)}!`, fr: `Combien ? ${fr(m)} !`, es: `¿Cuántos? ¡${es(m)}!` }),
  animaux: lesAnimaux, ferme: lesAnimaux, sauvages: lesAnimaux, mer: lesAnimaux, "petites-betes": lesAnimaux,
  fruits: aManger, legumes: aManger, aliments: aManger, gouter: aManger,
  vetements: (m) => ({ en: `Put on your ${m.en}.`, fr: `Mets… ${note(m)}`, es: `Ponte… ${noteEs(m)}` }),
  corps: (m) => ({ en: `Touch your ${m.en}!`, fr: `Touche… ${note(m)}`, es: `Tócate… ${noteEs(m)}` }),
  famille: (m) => ({ en: `Who is it? It's ${m.en}!`, fr: `Qui est-ce ? C'est… ${note(m)}`, es: `¿Quién es? Es… ${noteEs(m)}` }),
  emotions: (m) => ({ en: `Are you ${m.en}?`, fr: `Est-ce que tu es… ? ${note(m)}`, es: `¿Estás…? ${noteEs(m)}` }),
  verbes: (m) => ({ en: `Time to ${m.en.replace(/\bmy\b/g, "your")}!`, fr: `C'est l'heure de… ${note(m)}`, es: `Es la hora de… ${noteEs(m)}` }),
  meteo: (m) => ({ en: `Look outside! Is it ${m.en}?`, fr: `Regarde dehors ! Est-ce qu'il fait… ? ${note(m)}`, es: `¡Mira fuera! ¿Hace…? ${noteEs(m)}` }),
  maison: lesAnimaux, objets: lesAnimaux, repas: lesAnimaux, transports: lesAnimaux,
};
const SANS_OU: string[] = ["breakfast", "lunch", "dinner", "rainbow"]; // « Where is the breakfast? » sonne faux
const general: Modele = (m) => ({ en: `Say it together: “${m.en}”`, fr: `Dites-le ensemble : « ${fr(m)} »`, es: `Decidlo juntos: «${es(m)}»` });
export function phrasePour(m: Mot): Phrase {
  if (SANS_OU.includes(m.en)) return general(m);
  return (MODELES[m.cat] ?? general)(m);
}

export interface Bilan {
  /** jours joués sur les 7 derniers jours */
  jours: number;
  lecons: number;
  /** mots réussis cette semaine (du premier coup, dans un jeu) */
  acquis: Mot[];
  /** mots ratés cette semaine et pas réussis depuis */
  bloquent: Mot[];
  phrases: Phrase[];
}

const cleJour = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const motDe = (en: string) => TOUS_LES_MOTS.find((m) => m.en === en);

/** Bilan des 7 derniers jours (aujourd'hui compris). `hasard` permet des tests reproductibles. */
export function bilanSemaine(p: Progres, maintenant = new Date(), hasard: () => number = Math.random): Bilan {
  const jours: string[] = [];
  for (let i = 6; i >= 0; i--) jours.push(cleJour(new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate() - i)));
  let lecons = 0;
  const etat = new Map<string, boolean>(); // dernier résultat connu de chaque mot dans la semaine
  for (const j of jours) {
    const x = p.journal?.[j];
    if (!x) continue;
    lecons += x.lecons ?? 0;
    for (const m of x.ko ?? []) etat.set(m, false);
    for (const m of x.ok ?? []) etat.set(m, true);
  }
  const acquis: Mot[] = [];
  const bloquent: Mot[] = [];
  for (const [en, ok] of etat) {
    const m = motDe(en);
    if (m) (ok ? acquis : bloquent).push(m);
  }
  // Phrases : avec les mots acquis de la semaine ; à défaut, avec les mots les mieux connus depuis le début.
  const connus = acquis.length
    ? acquis
    : Object.entries(p.mots ?? {})
        .filter(([, s]) => s.ok > 0)
        .sort((a, b) => b[1].ok - a[1].ok)
        .map(([en]) => motDe(en))
        .filter((m): m is Mot => !!m)
        .slice(0, 12);
  const phrases: Phrase[] = [];
  const cats = new Set<string>();
  const melange = [...connus].sort(() => hasard() - 0.5);
  // D'abord une phrase par catégorie différente (plus varié), puis on complète.
  for (const passe of [0, 1])
    for (const m of melange) {
      if (phrases.length >= 3) break;
      const ph = phrasePour(m);
      if (phrases.some((x) => x.en === ph.en) || (passe === 0 && cats.has(m.cat))) continue;
      cats.add(m.cat);
      phrases.push(ph);
    }
  return { jours: jours.filter((j) => (p.jours ?? []).includes(j)).length, lecons, acquis, bloquent, phrases };
}
