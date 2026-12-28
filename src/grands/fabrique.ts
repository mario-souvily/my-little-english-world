/**
 * fabrique.ts — Petites fonctions pour ÉCRIRE le contenu de My English World sans répéter la forme des objets
 * (ADR-039). `fabrique(3)` rend les cinq fonctions du palier 3 ; chacune fabrique une étape et son identifiant.
 *
 * COMMENT ÉCRIRE (chaque texte = « anglais|français|espagnol ») :
 *   v("cle", "Titre|Titre fr|Título", "🎒", ["a trip|un voyage|un viaje", …])                    4 à 10 mots
 *   g("cle", titres, emoji, "règle en français|regla en español", ["phrase|trou|faux1,faux2|fr|es", …])  6 phrases au moins
 *   e("cle", titres, emoji, ["L|réplique|fr|es", "M|réplique|fr|es", …], [["question|fr|es", ["bonne", "fausse", "fausse"]], …])
 *   l("cle", titres, emoji, ["phrase|fr|es", …], [["question en anglais", ["bonne", "fausse", "fausse"]], …])
 *   s("cle", titres, emoji, ["phrase à dire|fr|es", …])
 * RÈGLES : la clé (minuscules, chiffres, tirets) ne change JAMAIS (les étoiles y sont attachées) ; la PREMIÈRE
 * réponse est la bonne ; le mot du trou n'apparaît qu'UNE fois dans la phrase ; chaque mauvaise réponse rend la
 * phrase vraiment fausse (attention au présent qui resterait correct : ajoute « yesterday », « last night »…) ;
 * L = Lily (voix de femme), M = Max (voix d'homme). Pas de barre « | » dans un texte.
 */
import type { Etape, MotG, Phrase, Trou } from "@/grands/types";

const t3 = (x: string): Phrase => { const [en, fr, es] = x.split("|"); return { en, fr, es }; };
const titres3 = (x: string) => { const [titreEn, titreFr, titreEs] = x.split("|"); return { titreEn, titreFr, titreEs }; };
type Questions = [string, string[]][];

export function fabrique(palier: number) {
  return {
    v: (cle: string, titres: string, emoji: string, lignes: string[]): Etape => ({ id: `p${palier}-v-${cle}`, section: "v", ...titres3(titres), emoji, mots: lignes.map(t3) as MotG[] }),
    g: (cle: string, titres: string, emoji: string, regle: string, lignes: string[]): Etape => ({
      id: `p${palier}-g-${cle}`, section: "g", ...titres3(titres), emoji, regle: { fr: regle.split("|")[0], es: regle.split("|")[1] },
      trous: lignes.map((x): Trou => { const [phrase, trou, faux, fr, es] = x.split("|"); return { phrase, trou, faux: faux.split(","), fr, es }; }),
    }),
    e: (cle: string, titres: string, emoji: string, lignes: string[], questions: Questions): Etape => {
      const tt = titres3(titres);
      const repliques = lignes.map((x) => { const [qui, en, fr, es] = x.split("|"); return { qui: qui === "L" ? ("lily" as const) : ("max" as const), en, fr, es }; });
      return { id: `p${palier}-e-${cle}`, section: "e", ...tt, emoji, dialogue: { id: `g${palier}-${cle}`, ...tt, emoji, repliques, questions: questions.map(([q, choix]) => ({ ...t3(q), choix: choix.map((en) => ({ en })) })) } };
    },
    l: (cle: string, titres: string, emoji: string, lignes: string[], questions: Questions): Etape => ({ id: `p${palier}-l-${cle}`, section: "l", ...titres3(titres), emoji, texte: lignes.map(t3), questions: questions.map(([en, choix]) => ({ en, choix })) }),
    s: (cle: string, titres: string, emoji: string, lignes: string[]): Etape => ({ id: `p${palier}-s-${cle}`, section: "s", ...titres3(titres), emoji, phrases: lignes.map(t3) }),
  };
}
