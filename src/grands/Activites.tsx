"use client";
/**
 * Activites.tsx — Les exercices de My English World (9-15 ans, ADR-039). Aucun clavier : on touche.
 * Chaque activité appelle `onFin({ resultats, erreurs })` une fois (même contrat que les activités des petits).
 *   Vocab     : cartes à écouter (mot, traduction, image s'il y en a une, micro), puis quiz dans les deux sens ;
 *   Grammaire : la règle en une phrase, deux exemples dits, puis des phrases à trou (un appui = une réponse) ;
 *   Lecture   : le texte (une phrase touchée est dite, traduction à la demande), puis des questions ;
 *   Parler    : écouter, répéter au micro, se réécouter (rien n'est gardé) ;
 *   Bilan     : 25 questions du palier, une seule réponse par question ; 20 bonnes réponses pour réussir ;
 *   Quiz      : le même écran sert à l'entraînement libre (Entrainement.tsx, ADR-041) : 10 questions déjà vues.
 * Tranche « 9-11 ans » : 3 réponses au choix ; « 12-15 ans » : 4.
 *   Ecoute    : une conversation en bulles (voix de femme et voix d'homme), puis des questions ;
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { BoutonSon } from "@/composants/BoutonSon";
import { Enregistreur } from "@/composants/Enregistreur";
import { ImageMot } from "@/composants/ImageMot";
import { useTr } from "@/donnees/useTr";
import type { Dialogue } from "@/contenus/dialogues";
import type { Etape, MotG, Palier, Phrase, Tranche, Trou } from "@/grands/contenu";
import { melanger } from "@/metier/jeu";
import { sonBravo, sonEssaieEncore } from "@/metier/sons";
import { dire, direSuite } from "@/metier/voix";

export interface Resultat { resultats: { mot: string; ok: boolean }[]; erreurs: number }
type Fin = (r: Resultat) => void;
const nChoix = (t: Tranche) => (t === "9-11" ? 3 : 4);
const useMinuteries = () => {
  const m = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => m.current.forEach(clearTimeout), []);
  return (f: () => void, ms: number) => void m.current.push(setTimeout(f, ms));
};
export const Barre = ({ total, index }: { total: number; index: number }) => (
  <div className="flex gap-1 w-full" aria-hidden="true">
    {Array.from({ length: total }, (_, i) => <span key={i} className={`h-2 flex-1 rounded-full ${i < index ? "bg-[#19B88A]" : i === index ? "bg-[#FFC53D]" : "bg-white/15"}`} />)}
  </div>
);
const CARTE = "w-full rounded-[26px] bg-[#17254A] border border-white/10 p-5";
const VERT = "titre h-[64px] rounded-[20px] bg-[#19B88A] text-white text-[22px] active:translate-y-0.5 disabled:opacity-40";
const choixClasse = (etat: "libre" | "bon" | "faux") => `titre min-h-[60px] rounded-[18px] px-4 py-2 text-[19px] leading-tight text-left border-2 transition-colors ${etat === "bon" ? "bg-[#19B88A] border-[#19B88A] text-white" : etat === "faux" ? "bg-transparent border-white/10 text-white/30" : "bg-[#22346A] border-transparent text-white active:bg-[#2B4183]"}`;

/** Une question à réponses écrites : un appui = une réponse ; mauvaise réponse grisée, on recommence jusqu'à la bonne. */
/** `libre` : question personnelle (« Do you like chocolate? »), toutes les réponses sont justes. */
function Choix({ choix, bonne, libre, onBon, onFaux }: { choix: string[]; bonne: string; libre?: boolean; onBon: (choisi: string) => void; onFaux: () => void }) {
  const [rates, setRates] = useState<string[]>([]);
  const [fait, setFait] = useState<string | null>(null);
  return (
    <div className="flex flex-col gap-2.5 w-full" data-choix-bonne={bonne}>
      {choix.map((c) => (
        <button key={c} type="button" data-reponse={c} disabled={fait !== null || rates.includes(c)} onClick={() => { if (c === bonne || libre) { setFait(c); sonBravo(); onBon(c); } else { sonEssaieEncore(); setRates([...rates, c]); onFaux(); } }} className={choixClasse(fait === c ? "bon" : rates.includes(c) ? "faux" : "libre")}>
          {c}
        </button>
      ))}
    </div>
  );
}

/* ---------- Vocabulaire ---------- */
/** `reserve` : les autres mots du palier, pour compléter les mauvaises réponses quand la leçon est courte. */
export function Vocab({ mots, reserve, tranche, onFin }: { mots: MotG[]; reserve: MotG[]; tranche: Tranche; onFin: Fin }) {
  const tr = useTr();
  const [phase, setPhase] = useState<"cartes" | "quiz">("cartes");
  const [i, setI] = useState(0);
  const erreurs = useRef(0);
  const rate = useRef(false);
  const resultats = useRef<{ mot: string; ok: boolean }[]>([]);
  const plusTard = useMinuteries();
  const ordre = useMemo(() => melanger(mots.map((_, k) => k)), [mots]);
  const m = phase === "cartes" ? mots[i] : mots[ordre[i]];
  /** quiz : une question sur deux part de l'anglais ENTENDU, l'autre de la traduction LUE */
  const ecoute = i % 2 === 0;
  const choix = useMemo(() => {
    if (!m) return [];
    const differents = (l: MotG[]) => melanger(l.filter((x) => x.en !== m.en && x[tr.langue] !== m[tr.langue] && !mots.some((y) => y !== x && y.en === x.en)));
    const autres = [...differents(mots), ...differents(reserve)].slice(0, nChoix(tranche) - 1);
    return melanger([m, ...autres]).map((x) => (ecoute ? x[tr.langue] : x.en));
  }, [m, mots, reserve, tranche, ecoute, tr.langue]);
  useEffect(() => {
    if (!m) return;
    const t = setTimeout(() => { if (phase === "cartes" || ecoute) void dire(m.en); }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- un mot à la fois
  }, [phase, i]);
  if (!m) return null;
  if (phase === "cartes")
    return (
      <div className="flex flex-col items-center gap-4 w-full" data-vocab="cartes" data-mot={m.en}>
        <Barre total={mots.length} index={i} />
        <button type="button" onClick={() => dire(m.en)} className={`${CARTE} flex flex-col items-center gap-3 active:translate-y-0.5`}>
          {m.image && <span className="bg-white rounded-[22px] p-2"><ImageMot en={m.image[0]} cat={m.image[1]} taille={110} /></span>}
          <span className="titre text-white text-center leading-tight" style={{ fontSize: m.en.length > 16 ? 28 : 40 }}>{m.en}</span>
          <span className="text-[19px] font-bold text-[#9FB4E8] text-center">{m[tr.langue]}</span>
        </button>
        <div className="flex items-center gap-3 w-full">
          <button type="button" aria-label={tr("Mot précédent")} disabled={i === 0} onClick={() => setI(i - 1)} className="titre w-[60px] h-[60px] shrink-0 rounded-full bg-[#22346A] text-white text-[26px] disabled:opacity-30">←</button>
          <BoutonSon taille={60} onClick={() => dire(m.en)} etiquette="Réécouter" />
          <Enregistreur modele={m.en} taille={60} />
          <button type="button" data-suite onClick={() => { if (i + 1 < mots.length) setI(i + 1); else { setPhase("quiz"); setI(0); } }} className={`${VERT} flex-1`}>{i + 1 < mots.length ? "Next →" : "Quiz!"}</button>
        </div>
        <p className="text-[14px] text-[#9FB4E8] text-center">{tr("Écoute, répète à voix haute, puis passe au mot suivant.")}</p>
      </div>
    );
  return (
    <div className="flex flex-col items-center gap-4 w-full" data-vocab="quiz" data-mot={m.en} key={`q${i}`}>
      <Barre total={mots.length} index={i} />
      <div className={`${CARTE} flex items-center justify-between gap-3`}>
        <span className="titre text-white text-[26px] leading-tight">{ecoute ? tr("Écoute. Que veut dire ce mot ?") : m[tr.langue]}</span>
        {ecoute && <BoutonSon taille={60} onClick={() => dire(m.en)} etiquette="Réécouter" />}
      </div>
      <Choix choix={choix} bonne={ecoute ? m[tr.langue] : m.en} onFaux={() => { erreurs.current += 1; rate.current = true; }} onBon={() => {
        resultats.current.push({ mot: m.en, ok: !rate.current });
        rate.current = false;
        if (!ecoute) void dire(m.en);
        plusTard(() => { if (i + 1 < mots.length) setI(i + 1); else onFin({ resultats: resultats.current, erreurs: erreurs.current }); }, 1100);
      }} />
    </div>
  );
}

/* ---------- Grammaire ---------- */
const couper = (t: Trou): [string, string] => {
  const m = new RegExp(`(^|[^A-Za-z'])(${t.trou.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})($|[^A-Za-z'])`).exec(t.phrase);
  const d = m ? m.index + m[1].length : 0;
  return [t.phrase.slice(0, d), t.phrase.slice(d + t.trou.length)];
};
export function Grammaire({ regle, trous, tranche, onFin }: { regle: { fr: string; es: string }; trous: Trou[]; tranche: Tranche; onFin: Fin }) {
  const tr = useTr();
  const [i, setI] = useState(-1); // -1 : la règle et ses exemples
  const [trouve, setTrouve] = useState(false);
  const erreurs = useRef(0);
  const rate = useRef(false);
  const resultats = useRef<{ mot: string; ok: boolean }[]>([]);
  const plusTard = useMinuteries();
  const exemples = trous.slice(0, 2);
  const t = trous[i];
  const choix = useMemo(() => (t ? melanger([t.trou, ...t.faux.slice(0, nChoix(tranche) - 1)]) : []), [t, tranche]);
  useEffect(() => {
    const m = setTimeout(() => { if (i === -1) void direSuite(exemples.map((e): [string, "en"] => [e.phrase, "en"])); }, 500);
    return () => clearTimeout(m);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- les exemples sont dits une fois
  }, [i]);
  if (i === -1)
    return (
      <div className="flex flex-col gap-4 w-full" data-grammaire-g="regle">
        <div className={CARTE}>
          <p className="titre text-[#FFC53D] text-[18px] mb-1">{tr("La règle")}</p>
          <p className="text-white text-[19px] leading-relaxed">{regle[tr.langue]}</p>
        </div>
        {exemples.map((e) => (
          <button key={e.phrase} type="button" onClick={() => dire(e.phrase)} className={`${CARTE} text-left active:translate-y-0.5`}>
            <span className="titre text-white text-[24px] leading-tight">{couper(e)[0]}<span className="text-[#FFC53D]">{e.trou}</span>{couper(e)[1]} <span aria-hidden="true">🔊</span></span>
            <span className="block text-[16px] font-bold text-[#9FB4E8] mt-1">{e[tr.langue]}</span>
          </button>
        ))}
        <button type="button" data-suite onClick={() => setI(0)} className={VERT}>{tr("À toi !")} →</button>
      </div>
    );
  if (!t) return null;
  const [avant, apres] = couper(t);
  return (
    <div className="flex flex-col items-center gap-4 w-full" data-grammaire-g="jeu" data-exercice={i} key={`t${i}`}>
      <Barre total={trous.length} index={i} />
      <div className={CARTE}>
        <p className="titre text-white text-[clamp(22px,6.5vw,28px)] leading-snug" data-phrase>
          {avant}<span className={`inline-block min-w-[56px] text-center px-2 mx-1 rounded-[10px] border-b-4 ${trouve ? "border-[#19B88A] text-[#19B88A]" : "border-[#FFC53D] text-transparent"}`}>{trouve ? t.trou : "…"}</span>{apres}
        </p>
        <p className="text-[17px] font-bold text-[#9FB4E8] mt-2">{t[tr.langue]}</p>
      </div>
      <Choix choix={choix} bonne={t.trou} onFaux={() => { erreurs.current += 1; rate.current = true; }} onBon={() => {
        setTrouve(true);
        resultats.current.push({ mot: t.phrase, ok: !rate.current });
        rate.current = false;
        void dire(t.phrase);
        plusTard(() => { setTrouve(false); if (i + 1 < trous.length) setI(i + 1); else onFin({ resultats: resultats.current, erreurs: erreurs.current }); }, 2400);
      }} />
    </div>
  );
}

/* ---------- Écoute ---------- */
/**
 * Une conversation entre Lily (voix de femme) et Max (voix d'homme), affichée comme une messagerie : les bulles
 * arrivent une par une et sont dites. 12-15 ans : le texte est caché au départ (on écoute d'abord), un bouton
 * l'affiche. Puis les questions (dites par Max) : la PREMIÈRE réponse du contenu est la bonne (dialogues.ts).
 */
export function Ecoute({ dialogue, tranche, onFin }: { dialogue: Dialogue; tranche: Tranche; onFin: Fin }) {
  const tr = useTr();
  const [vues, setVues] = useState(1);
  const [q, setQ] = useState(-1); // -1 : la conversation
  const [texte, setTexte] = useState(tranche === "9-11");
  const [traduction, setTraduction] = useState(false);
  const erreurs = useRef(0);
  const plusTard = useMinuteries();
  const bas = useRef<HTMLDivElement>(null);
  const direReplique = (k: number) => { const r = dialogue.repliques[k]; return direSuite([r.qui === "max" ? [r.en, "en", "m"] : [r.en, "en"]]); };
  const melanges = useMemo(() => dialogue.questions.map((x) => melanger(x.choix.map((c) => c.en))), [dialogue]);
  useEffect(() => {
    const t = setTimeout(() => {
      if (q === -1) void direReplique(vues - 1);
      else void direSuite([[dialogue.questions[q].en, "en", "m"]]);
      bas.current?.scrollIntoView?.({ block: "nearest" });
    }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- une réplique ou une question à la fois
  }, [vues, q]);
  if (q === -1) {
    const fini = vues >= dialogue.repliques.length;
    return (
      <div className="flex flex-col gap-3 w-full" data-ecoute={vues}>
        <Barre total={dialogue.repliques.length} index={vues - 1} />
        <div className="flex flex-col gap-2.5 w-full">
          {dialogue.repliques.slice(0, vues).map((r, k) => {
            const max = r.qui === "max";
            return (
              <button key={k} type="button" onClick={() => direReplique(k)} className={`flex items-end gap-2 max-w-[92%] text-left active:opacity-70 ${max ? "self-end flex-row-reverse" : "self-start"}`}>
                <span className={`titre w-9 h-9 shrink-0 rounded-full flex items-center justify-center text-[16px] ${max ? "bg-[#4F8CFF]" : "bg-[#FF5E7E]"}`} aria-hidden="true">{max ? "M" : "L"}</span>
                <span className={`rounded-[20px] px-4 py-2.5 ${max ? "bg-[#22346A] rounded-br-[6px]" : "bg-[#17254A] border border-white/10 rounded-bl-[6px]"}`}>
                  <span className="block text-[12px] font-bold text-[#9FB4E8]">{max ? "Max" : "Lily"} 🔊</span>
                  <span className="block text-white text-[19px] font-bold leading-snug">{texte ? r.en : "• • •"}</span>
                  {traduction && <span className="block text-[14px] text-[#9FB4E8]">{r[tr.langue]}</span>}
                </span>
              </button>
            );
          })}
          <div ref={bas} />
        </div>
        <div className="flex gap-2">
          <button type="button" data-texte onClick={() => setTexte(!texte)} className="titre flex-1 h-[48px] rounded-[16px] bg-[#22346A] text-white text-[15px]">{texte ? tr("Cacher le texte") : tr("Voir le texte")}</button>
          <button type="button" data-traduction onClick={() => setTraduction(!traduction)} className="titre flex-1 h-[48px] rounded-[16px] bg-[#22346A] text-white text-[15px]">{traduction ? tr("Cacher la traduction") : tr("Voir la traduction")}</button>
        </div>
        <button type="button" data-suite onClick={() => (fini ? setQ(0) : setVues(vues + 1))} className={VERT}>{fini ? "Questions →" : "Next →"}</button>
        <p className="text-[14px] text-[#9FB4E8] text-center">{tr("Écoute. Touche une bulle pour la réentendre.")}</p>
      </div>
    );
  }
  const question = dialogue.questions[q];
  return (
    <div className="flex flex-col items-center gap-4 w-full" data-ecoute-question={q} key={`e${q}`}>
      <Barre total={dialogue.questions.length} index={q} />
      <div className={`${CARTE} flex items-center justify-between gap-3`}>
        <span><span className="titre text-white text-[24px] leading-tight block">{question.en}</span><span className="text-[15px] font-bold text-[#9FB4E8]">{question[tr.langue]}</span></span>
        <BoutonSon taille={56} onClick={() => direSuite([[question.en, "en", "m"]])} etiquette="Réécouter" />
      </div>
      <Choix choix={melanges[q]} bonne={question.choix[0].en} libre={question.libre} onFaux={() => { erreurs.current += 1; }} onBon={(choisi) => {
        void dire(choisi);
        plusTard(() => { if (q + 1 < dialogue.questions.length) setQ(q + 1); else onFin({ resultats: [], erreurs: erreurs.current }); }, 1500);
      }} />
      <button type="button" onClick={() => { setQ(-1); setVues(dialogue.repliques.length); }} className="text-[15px] font-bold text-[#9FB4E8] underline">{tr("Réécouter la conversation")}</button>
    </div>
  );
}

/* ---------- Lecture ---------- */
export function Lecture({ texte, questions, onFin }: { texte: Phrase[]; questions: { en: string; choix: string[] }[]; onFin: Fin }) {
  const tr = useTr();
  const [q, setQ] = useState(-1); // -1 : le texte
  const [traduction, setTraduction] = useState(false);
  const erreurs = useRef(0);
  const plusTard = useMinuteries();
  const melanges = useMemo(() => questions.map((x) => melanger(x.choix)), [questions]);
  if (q === -1)
    return (
      <div className="flex flex-col gap-3 w-full" data-lecture="texte">
        <div className={`${CARTE} flex flex-col gap-3`}>
          {texte.map((p) => (
            <button key={p.en} type="button" onClick={() => dire(p.en)} className="text-left active:opacity-70">
              <span className="text-white text-[21px] leading-relaxed font-bold">{p.en}</span>
              {traduction && <span className="block text-[15px] text-[#9FB4E8]">{p[tr.langue]}</span>}
            </button>
          ))}
        </div>
        <p className="text-[14px] text-[#9FB4E8] text-center">{tr("Touche une phrase pour l'écouter.")}</p>
        <div className="flex gap-3">
          <button type="button" data-traduction onClick={() => setTraduction(!traduction)} className="titre flex-1 h-[56px] rounded-[18px] bg-[#22346A] text-white text-[17px]">{traduction ? tr("Cacher la traduction") : tr("Voir la traduction")}</button>
          <button type="button" data-suite onClick={() => setQ(0)} className={`${VERT} flex-1 !h-[56px] !text-[19px]`}>Questions →</button>
        </div>
      </div>
    );
  const question = questions[q];
  return (
    <div className="flex flex-col items-center gap-4 w-full" data-lecture="questions" data-question={q} key={`l${q}`}>
      <Barre total={questions.length} index={q} />
      <div className={CARTE}><p className="titre text-white text-[24px] leading-tight">{question.en}</p></div>
      <Choix choix={melanges[q]} bonne={question.choix[0]} onFaux={() => { erreurs.current += 1; }} onBon={() => plusTard(() => { if (q + 1 < questions.length) setQ(q + 1); else onFin({ resultats: [], erreurs: erreurs.current }); }, 1000)} />
      <button type="button" onClick={() => setQ(-1)} className="text-[15px] font-bold text-[#9FB4E8] underline">{tr("Relire le texte")}</button>
    </div>
  );
}

/* ---------- Parler ---------- */
export function Parler({ phrases, onFin }: { phrases: Phrase[]; onFin: Fin }) {
  const tr = useTr();
  const [i, setI] = useState(0);
  const p = phrases[i];
  useEffect(() => {
    const t = setTimeout(() => p && dire(p.en), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- une phrase à la fois
  }, [i]);
  if (!p) return null;
  return (
    <div className="flex flex-col items-center gap-4 w-full" data-parler={i}>
      <Barre total={phrases.length} index={i} />
      <button type="button" onClick={() => dire(p.en)} className={`${CARTE} text-center active:translate-y-0.5`}>
        <span className="titre text-white text-[clamp(24px,7vw,32px)] leading-tight">{p.en}</span>
        <span className="block text-[18px] font-bold text-[#9FB4E8] mt-2">{p[tr.langue]}</span>
      </button>
      <div className="flex items-center gap-3 w-full">
        <BoutonSon taille={64} onClick={() => dire(p.en)} etiquette="Réécouter" />
        <Enregistreur modele={p.en} taille={64} />
        <button type="button" data-suite onClick={() => (i + 1 < phrases.length ? setI(i + 1) : onFin({ resultats: [], erreurs: 0 }))} className={`${VERT} flex-1`}>{i + 1 < phrases.length ? "Next →" : "Done ✓"}</button>
      </div>
      <p className="text-[14px] text-[#9FB4E8] text-center">{tr("Écoute, touche le micro violet, répète, puis compare ta voix au modèle.")}</p>
    </div>
  );
}

/* ---------- Quiz à une seule réponse : bilan du palier et entraînement libre (ADR-041) ---------- */
/**
 * Bilan du palier : 25 questions depuis le 30/12/2026 (12 avant), et 20 bonnes réponses pour réussir (80 %).
 * Les deux nombres ont été fixés par Mario le 30/12/2026 (un premier réglage à 19 a tenu une heure) : ne les change pas sans lui.
 */
export const QUESTIONS_BILAN = 25;
export const SEUIL_BILAN = 20;
/** Étoiles d'un bilan : 3 sans faute (25), 2 avec trois fautes au plus (22 à 24), 1 au seuil (20 ou 21), 0 en dessous (rien n'est enregistré). */
export const etoilesBilan = (note: number, total = QUESTIONS_BILAN) => (note >= total ? 3 : note >= total - 3 && note >= SEUIL_BILAN ? 2 : note >= SEUIL_BILAN ? 1 : 0);
/** Questions d'une partie d'entraînement. */
export const QUESTIONS_ENTRAINEMENT = 10;
/** `cle` : ce qui est noté dans les statistiques par mot (le mot anglais, ou la phrase entière pour la grammaire). */
export type QuestionQuiz = { cle: string; enonce: string; aide?: string; choix: string[]; bonne: string; dit?: string };
const questionMot = (m: MotG, tous: MotG[], langue: "fr" | "es", n: number, versAnglais: boolean): QuestionQuiz => {
  const autres = melanger(tous.filter((x) => x.en !== m.en && x[langue] !== m[langue])).slice(0, n - 1);
  return versAnglais ? { cle: m.en, enonce: m[langue], bonne: m.en, dit: m.en, choix: melanger([m.en, ...autres.map((x) => x.en)]) } : { cle: m.en, enonce: m.en, bonne: m[langue], dit: m.en, choix: melanger([m[langue], ...autres.map((x) => x[langue])]) };
};
const questionTrou = (t: Trou, langue: "fr" | "es"): QuestionQuiz => ({ cle: t.phrase, enonce: `${couper(t)[0]}…${couper(t)[1]}`, aide: t[langue], bonne: t.trou, dit: t.phrase, choix: melanger([t.trou, ...t.faux]) });
/** Bilan : moitié vocabulaire (traduction → mot anglais), moitié grammaire (phrase à trou), tirés dans tout le palier. */
export function questionsBilan(palier: Palier, langue: "fr" | "es"): QuestionQuiz[] {
  // Sans doublon : au palier 1, un mot (orange) et deux phrases reviennent dans deux leçons ; jamais deux fois la même question.
  const tousMots = palier.etapes.flatMap((e) => e.mots ?? []).filter((m, i, l) => l.findIndex((x) => x.en === m.en) === i);
  const tousTrous = palier.etapes.flatMap((e) => e.trous ?? []).filter((t, i, l) => l.findIndex((x) => x.phrase === t.phrase) === i);
  const v = melanger(tousMots).slice(0, Math.floor(QUESTIONS_BILAN / 2)).map((m) => questionMot(m, tousMots, langue, 4, true));
  const g = melanger(tousTrous).slice(0, QUESTIONS_BILAN - v.length).map((t) => questionTrou(t, langue));
  return melanger([...v, ...g]);
}
/**
 * Entraînement libre : 10 questions prises dans les étapes DÉJÀ FAITES (tous paliers confondus), ce qui a été le plus
 * raté d'abord (`erreurs` = Progres.mots). `quoi` : "v" vocabulaire (dans les deux sens), "g" grammaire, "mix" les deux.
 */
export function questionsEntrainement(quoi: "v" | "g" | "mix", etapesFaites: Etape[], erreurs: Record<string, { ok: number; ko: number }>, langue: "fr" | "es", tranche: Tranche, combien = QUESTIONS_ENTRAINEMENT): QuestionQuiz[] {
  const mots = etapesFaites.flatMap((e) => e.mots ?? []).filter((m, i, l) => l.findIndex((x) => x.en === m.en) === i);
  const trous = etapesFaites.flatMap((e) => e.trous ?? []).filter((t, i, l) => l.findIndex((x) => x.phrase === t.phrase) === i);
  const score = (cle: string) => { const x = erreurs[cle] ?? { ok: 0, ko: 0 }; return x.ko - x.ok * 0.5; };
  const tri = <T,>(l: T[], cle: (x: T) => string, n: number) => melanger(l).sort((a, b) => score(cle(b)) - score(cle(a))).slice(0, n);
  const nV = quoi === "v" ? combien : quoi === "g" ? 0 : Math.min(Math.ceil(combien / 2), mots.length);
  const nG = quoi === "g" ? combien : quoi === "v" ? 0 : combien - nV;
  const v = mots.length >= 4 ? tri(mots, (m) => m.en, nV).map((m, i) => questionMot(m, mots, langue, nChoix(tranche), i % 2 === 0)) : [];
  const g = tri(trous, (t) => t.phrase, nG).map((t) => questionTrou(t, langue));
  return melanger([...v, ...g]);
}
/** Une suite de questions à UNE seule réponse : la bonne s'allume, la phrase ou le mot est dit, puis question suivante. */
export function Quiz({ questions, pied, onFin }: { questions: QuestionQuiz[]; pied?: string; onFin: (note: number, total: number, resultats: { mot: string; ok: boolean }[]) => void }) {
  const [i, setI] = useState(0);
  const [reponse, setReponse] = useState<string | null>(null);
  const note = useRef(0);
  const resultats = useRef<{ mot: string; ok: boolean }[]>([]);
  const plusTard = useMinuteries();
  const q = questions[i];
  if (!q) return null;
  return (
    <div className="flex flex-col items-center gap-4 w-full" data-bilan={i} data-bonne={q.bonne}>
      <Barre total={questions.length} index={i} />
      <div className={CARTE}>
        <p className="titre text-white text-[24px] leading-tight">{q.enonce}</p>
        {q.aide && <p className="text-[16px] font-bold text-[#9FB4E8] mt-1">{q.aide}</p>}
      </div>
      <div className="flex flex-col gap-2.5 w-full">
        {q.choix.map((c) => (
          <button key={c} type="button" data-reponse={c} disabled={reponse !== null} onClick={() => {
            setReponse(c);
            if (c === q.bonne) { note.current += 1; sonBravo(); } else sonEssaieEncore();
            resultats.current.push({ mot: q.cle, ok: c === q.bonne });
            if (q.dit) void dire(q.dit);
            plusTard(() => { setReponse(null); if (i + 1 < questions.length) setI(i + 1); else onFin(note.current, questions.length, resultats.current); }, 1500);
          }} className={choixClasse(reponse === null ? "libre" : c === q.bonne ? "bon" : "faux")}>
            {c}
          </button>
        ))}
      </div>
      {pied && <p className="text-[14px] text-[#9FB4E8] text-center">{pied}</p>}
    </div>
  );
}
export function Bilan({ palier, onFin }: { palier: Palier; onFin: (note: number, total: number) => void }) {
  const tr = useTr();
  const questions = useMemo(() => questionsBilan(palier, tr.langue), [palier, tr.langue]);
  return <Quiz questions={questions} onFin={onFin} pied={tr("Une seule réponse par question. Il faut {0} bonnes réponses sur {1}.", SEUIL_BILAN, QUESTIONS_BILAN)} />;
}
export type { Etape };
