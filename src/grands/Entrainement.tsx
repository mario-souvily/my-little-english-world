"use client";
/**
 * Entrainement.tsx — « Training » de My English World : l'ENTRAÎNEMENT LIBRE (ADR-041, 30/12/2026, demande de Mario :
 * « l'entraînement sans avoir à refaire les leçons »). Adresse : /g/<joueur>/training/.
 *
 * Le joueur choisit Vocabulary, Grammar ou Mix. Une partie = 10 questions prises dans les étapes qu'il a DÉJÀ FAITES,
 * tous paliers confondus, en commençant par ce qu'il a le plus raté (Activites.tsx, questionsEntrainement).
 * Une seule réponse par question, la bonne s'allume aussitôt : on apprend de l'erreur sans rejouer la leçon.
 * CE QUE ÇA CHANGE dans les progrès : les statistiques par mot (c'est ce qui fait revenir les mots ratés) et le jour
 * joué (la série de jours continue). AUCUN point, aucune étoile, aucune étape ouverte : ce n'est pas le parcours.
 * Rien à s'entraîner tant qu'aucune leçon de vocabulaire ou de grammaire n'est faite : l'écran le dit.
 */
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { enregistrerPartie, lireReglagesEnfant } from "@/donnees/stockage";
import { useTr } from "@/donnees/useTr";
import { QUESTIONS_ENTRAINEMENT, Quiz, questionsEntrainement, type QuestionQuiz } from "@/grands/Activites";
import { CARTE, FOND, Retour, useProgres } from "@/grands/Ecrans";
import { TOUTES_LES_ETAPES, type Tranche } from "@/grands/contenu";
import { arreter } from "@/metier/voix";

type Quoi = "v" | "g" | "mix";
const CHOIX: [Quoi, string, string, string][] = [["v", "📚", "Vocabulary", "#4F8CFF"], ["g", "🧩", "Grammar", "#A66BFF"], ["mix", "🎲", "Mix", "#19B88A"]];

export function Entrainement({ enfant }: { enfant: string }) {
  const tr = useTr();
  const p = useProgres(enfant);
  const [tranche, setTranche] = useState<Tranche>("9-11");
  const [partie, setPartie] = useState<{ quoi: Quoi; questions: QuestionQuiz[]; n: number } | null>(null);
  const [fin, setFin] = useState<[number, number] | null>(null);
  useEffect(() => setTranche(lireReglagesEnfant(enfant).tranche ?? "9-11"), [enfant]);
  useEffect(() => () => void arreter(), []);
  const faites = useMemo(() => (p ? TOUTES_LES_ETAPES.filter((e) => (p.lecons[e.id] ?? 0) > 0) : []), [p]);
  if (!p) return <main className={FOND} />;
  const nMots = new Set(faites.flatMap((e) => (e.mots ?? []).map((m) => m.en))).size;
  const nPhrases = faites.reduce((n, e) => n + (e.trous?.length ?? 0), 0);
  const possible: Record<Quoi, boolean> = { v: nMots >= 4, g: nPhrases >= 1, mix: nMots >= 4 && nPhrases >= 1 };
  const lancer = (quoi: Quoi) => { setFin(null); setPartie({ quoi, questions: questionsEntrainement(quoi, faites, p.mots, tr.langue, tranche), n: (partie?.n ?? 0) + 1 }); };
  return (
    <main className={FOND} data-entrainement-grands={partie ? partie.quoi : "menu"}>
      <div className="self-stretch flex items-center gap-3">
        {partie ? <button type="button" aria-label="Retour" onClick={() => { setPartie(null); setFin(null); }} className="w-[48px] h-[48px] shrink-0 rounded-full bg-[#22346A] flex items-center justify-center text-[22px] titre">←</button> : <Retour vers={`/g/${enfant}/`} />}
        <span className="titre text-[22px] flex-1 leading-tight">💪 Training<span className="block text-[13px] font-bold text-[#9FB4E8]">{tr("S'entraîner sans refaire les leçons")}</span></span>
      </div>
      {!partie && (
        <>
          <p className="text-[15px] font-bold text-[#9FB4E8]">{nMots + nPhrases === 0 ? tr("Termine d'abord une leçon de vocabulaire ou de grammaire : l'entraînement reprend ce que tu as déjà fait.") : tr("{0} questions prises dans ce que tu as déjà fait. Ce que tu as raté revient en premier.", QUESTIONS_ENTRAINEMENT)}</p>
          {CHOIX.map(([quoi, emoji, nom, couleur]) => (
            <button key={quoi} type="button" disabled={!possible[quoi]} data-quoi={quoi} onClick={() => lancer(quoi)} className={`${CARTE} flex items-center gap-4 text-left active:translate-y-0.5 disabled:opacity-40`} style={{ borderLeft: `6px solid ${couleur}` }}>
              <span className="text-[34px]" aria-hidden="true">{possible[quoi] ? emoji : "🔒"}</span>
              <span className="flex-1 leading-tight"><span className="titre text-[22px]">{nom}</span><span className="block text-[14px] font-bold text-[#9FB4E8]">{quoi === "v" ? tr("{0} mots déjà vus", nMots) : quoi === "g" ? tr("{0} phrases déjà vues", nPhrases) : tr("Un peu des deux")}</span></span>
              <span className="titre text-[24px] text-[#9FB4E8]">→</span>
            </button>
          ))}
        </>
      )}
      {partie && !fin && <Quiz key={partie.n} questions={partie.questions} onFin={(note, total, resultats) => { enregistrerPartie(enfant, resultats); setFin([note, total]); }} pied={tr("Une seule réponse par question : la bonne s'allume.")} />}
      {partie && fin && (
        <div className={`${CARTE} flex flex-col items-center gap-4 text-center`} data-fin-entrainement={`${fin[0]}/${fin[1]}`}>
          <span className="text-[64px] leading-none" aria-hidden="true">{fin[0] === fin[1] ? "🎯" : fin[0] * 2 >= fin[1] ? "💪" : "🌱"}</span>
          <p className="titre text-[30px] leading-tight">{fin[0] === fin[1] ? "Perfect!" : fin[0] * 2 >= fin[1] ? "Well done!" : "Keep going!"}</p>
          <p className="titre text-[26px] text-[#FFC53D]">{fin[0]} / {fin[1]}</p>
          <p className="text-[15px] font-bold text-[#9FB4E8]">{fin[0] === fin[1] ? tr("Aucune faute. Essaie une autre série !") : tr("Ce que tu as raté reviendra en premier la prochaine fois.")}</p>
          <div className="flex gap-3 w-full">
            <button type="button" data-rejouer onClick={() => lancer(partie.quoi)} className="titre flex-1 h-[56px] rounded-[18px] bg-[#22346A] text-white text-[18px]">↺ Again</button>
            <Link href={`/g/${enfant}/`} data-continuer className="titre flex-1 h-[56px] rounded-[18px] bg-[#19B88A] text-white text-[18px] flex items-center justify-center">Menu</Link>
          </div>
        </div>
      )}
    </main>
  );
}
