"use client";
/**
 * ActivitesLecture.tsx — Niveau 4 « Read and write » (6-8 ans) : quatre activités qui partagent le même cadre
 * (une suite de mots, un écran par mot, barre d'avancement) :
 *   - Sons   : on voit l'image et on entend le mot ; quelle est sa PREMIÈRE LETTRE ? (3 lettres au choix, 2 pour les petits)
 *   - Epeler : on entend le mot ; on touche ses lettres DANS L'ORDRE (les grands ont 2 lettres en trop) ;
 *   - Lire   : on LIT le mot écrit (pas de son avant la réponse) ; on touche le bon dessin ;
 *   - Phrase : on entend la phrase ; on touche ses mots DANS L'ORDRE.
 * RÈGLES COMMUNES : une erreur fait trembler la touche et compte pour les étoiles ; le mot est redit quand il est
 * réussi ; pas de chronomètre. Le tracé des lettres est dans ActiviteTracer.tsx.
 * POURQUOI « la première lettre » plutôt que le son isolé : une voix enregistrée ne peut pas dire un son seul
 * (« b ») sans le déformer (« beu ») ; on fait donc entendre le son DANS le mot, comme en classe (ADR-033).
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { BoutonSon } from "@/composants/BoutonSon";
import { ImageMot } from "@/composants/ImageMot";
import type { Mot } from "@/contenus/vocabulaire";
import { morceauxConsigne, sousTitre, type CleConsigne } from "@/metier/consignes";
import { melanger, questionPour } from "@/metier/jeu";
import { sonBravo, sonEssaieEncore } from "@/metier/sons";
import { dire, direSuite } from "@/metier/voix";
import { pointsAvancement, type PropsActivite } from "./commun";

const LETTRES = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
type Sorte = "sons" | "epeler" | "lire" | "phrase";
const TITRES: Record<Sorte, string> = { sons: "First letter?", epeler: "Spell it!", lire: "Read and find", phrase: "Make the sentence" };

/** Les touches à proposer pour un mot, selon l'activité. */
function touchesPour(sorte: Sorte, mot: Mot, grand: boolean): string[] {
  if (sorte === "sons") {
    const bonne = mot.en[0].toUpperCase();
    return melanger([bonne, ...melanger(LETTRES.filter((l) => l !== bonne)).slice(0, grand ? 2 : 1)]);
  }
  if (sorte === "epeler") {
    const lettres = mot.en.toUpperCase().replace(/[^A-Z]/g, "").split("");
    const enTrop = grand ? melanger(LETTRES.filter((l) => !lettres.includes(l))).slice(0, 2) : [];
    return melanger([...lettres, ...enTrop]);
  }
  if (sorte === "phrase") return melanger(mot.en.split(" "));
  return [];
}
/** Ce que l'enfant doit toucher, dans l'ordre. */
const attendu = (sorte: Sorte, mot: Mot): string[] => (sorte === "sons" ? [mot.en[0].toUpperCase()] : sorte === "epeler" ? mot.en.toUpperCase().replace(/[^A-Z]/g, "").split("") : sorte === "phrase" ? mot.en.split(" ") : []);

export function ActiviteLecture({ sorte, mots, niveau, mode, onFin }: PropsActivite & { sorte: Sorte; mots: Mot[] }) {
  const [index, setIndex] = useState(0);
  const [pose, setPose] = useState<number[]>([]); // numéros des touches déjà posées, dans l'ordre
  const [secoue, setSecoue] = useState<number | null>(null);
  const [gagne, setGagne] = useState(false);
  const [rates, setRates] = useState<string[]>([]); // « lire » : dessins déjà touchés à tort
  const resultats = useRef<{ mot: string; ok: boolean }[]>([]);
  const erreurs = useRef(0);
  const erreurIci = useRef(false);
  const minuteries = useRef<ReturnType<typeof setTimeout>[]>([]);
  const plusTard = (f: () => void, ms: number) => void minuteries.current.push(setTimeout(f, ms));
  useEffect(() => () => minuteries.current.forEach(clearTimeout), []);
  const grand = niveau === "grand";
  const mot = mots[index];
  const touches = useMemo(() => (mot ? touchesPour(sorte, mot, grand) : []), [sorte, mot, grand]);
  const cible = useMemo(() => (mot ? attendu(sorte, mot) : []), [sorte, mot]);
  const question = useMemo(() => (mot && sorte === "lire" ? questionPour(mot, grand ? 3 : 2, mot.cat) : null), [mot, sorte, grand]);
  const consigne: CleConsigne = sorte;

  useEffect(() => {
    if (!mot) return;
    // « lire » : pas de son avant la réponse (sinon l'enfant écoute au lieu de lire) ; seule la consigne est dite.
    const t = setTimeout(() => {
      const debut = index === 0 ? morceauxConsigne(consigne, mode) : [];
      void direSuite(sorte === "lire" ? debut : [...debut, [mot.en, "en"]]);
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- on redit seulement quand le mot change
  }, [index]);
  if (!mot) return null;

  function reussi() {
    sonBravo();
    setGagne(true);
    resultats.current.push({ mot: mot.en, ok: !erreurIci.current });
    plusTard(() => dire(mot.en), 300);
    plusTard(() => {
      setGagne(false);
      setPose([]);
      setRates([]);
      erreurIci.current = false;
      if (index + 1 < mots.length) setIndex(index + 1);
      else onFin({ resultats: resultats.current, erreurs: erreurs.current });
    }, sorte === "phrase" ? 2600 : 1700);
  }
  function rate(k: number | null) {
    sonEssaieEncore();
    erreurs.current += 1;
    erreurIci.current = true;
    if (k !== null) {
      setSecoue(k);
      plusTard(() => setSecoue(null), 450);
    }
  }
  function toucher(k: number) {
    if (gagne || pose.includes(k)) return;
    const t = touches[k];
    if (t !== cible[pose.length]) return rate(k);
    if (sorte !== "phrase") void dire(t); // le nom de la lettre
    const suite = [...pose, k];
    setPose(suite);
    if (suite.length === cible.length) plusTard(reussi, sorte === "phrase" ? 100 : 500);
  }

  const taillePhrase = mot.en.length > 22 ? 22 : mot.en.length > 12 ? 28 : 40;
  return (
    <div className="flex flex-col items-center gap-4 w-full" data-activite={sorte} data-mot={mot.en}>
      <div className="flex gap-1.5 w-full">{pointsAvancement(mots.length, index).map((c, k) => <span key={k} className={`h-3 flex-1 rounded-full ${c}`} />)}</div>
      <div className="flex items-center gap-4">
        <h1 className="titre text-[30px] leading-none text-encre">{TITRES[sorte]}</h1>
        {sorte !== "lire" && <BoutonSon taille={60} onClick={() => dire(mot.en)} etiquette="Réécouter" />}
      </div>
      {mode !== "en" && <p className="text-[15px] font-bold text-[#3D5A78] text-center -mt-2">{sousTitre(consigne, mode)}</p>}

      {sorte !== "lire" && (
        <button type="button" onClick={() => dire(mot.en)} aria-label="Réécouter" className="bg-white rounded-[34px] shadow-[0_8px_0_#CFE3F5] p-4 flex items-center justify-center">
          <ImageMot en={mot.en} cat={mot.cat} taille={sorte === "phrase" ? 130 : 150} />
        </button>
      )}

      {sorte === "lire" && question && (
        <>
          <p className="titre text-encre text-center bg-white rounded-[26px] px-5 py-4 w-full shadow-[0_6px_0_#CFE3F5]" style={{ fontSize: taillePhrase + 8 }} data-a-lire>{mot.en}</p>
          <div className="grid grid-cols-2 gap-4 w-full">
            {question.choix.map((m) => {
              const bon = gagne && m.en === mot.en;
              const faux = rates.includes(m.en);
              return (
                <button key={m.en} type="button" data-en={m.en} disabled={faux || gagne} onClick={() => { if (m.en === mot.en) reussi(); else { setRates([...rates, m.en]); rate(null); } }} className={`h-[150px] rounded-[30px] flex items-center justify-center border-[5px] transition-all ${bon ? "bg-[#DFF5E8] border-feuille scale-105" : faux ? "bg-[#EEF1F5] border-transparent opacity-40" : "bg-white border-transparent shadow-[0_6px_0_#CFE3F5] active:translate-y-1"} ${question.choix.length === 3 && m === question.choix[2] ? "col-span-2 justify-self-center w-1/2" : ""}`}>
                  <ImageMot en={m.en} cat={m.cat} taille={104} />
                </button>
              );
            })}
          </div>
        </>
      )}

      {(sorte === "epeler" || sorte === "phrase") && (
        <div className="flex flex-wrap justify-center gap-2 min-h-[64px] w-full" data-reponse aria-label="Ta réponse">
          {cible.map((c, k) => (
            <span key={k} className={`titre rounded-[16px] flex items-center justify-center border-[3px] ${k < pose.length ? "bg-[#DFF5E8] border-feuille text-encre" : "bg-white/70 border-dashed border-[#9ACFE3] text-transparent"}`} style={sorte === "epeler" ? { width: 54, height: 60, fontSize: 34 } : { minWidth: 54, height: 52, fontSize: 22, padding: "0 12px" }}>
              {k < pose.length ? c : "·"}
            </span>
          ))}
        </div>
      )}

      {sorte !== "lire" && (
        <div className="flex flex-wrap justify-center gap-3 w-full" data-touches>
          {touches.map((t, k) => {
            const prise = pose.includes(k);
            return (
              <button key={k} type="button" data-touche={t} disabled={prise || gagne} onClick={() => toucher(k)} className={`titre rounded-[22px] text-white flex items-center justify-center shadow-[0_6px_0_rgba(0,0,0,0.2)] active:translate-y-1 transition-all ${prise ? "opacity-0 pointer-events-none" : ""} ${secoue === k ? "animate-[secoue_0.4s]" : ""}`} style={sorte === "phrase" ? { background: "#3B82F6", minHeight: 60, padding: "0 18px", fontSize: 24 } : { background: sorte === "sons" ? "#EF5350" : "#26A69A", width: sorte === "sons" ? 96 : 66, height: sorte === "sons" ? 96 : 72, fontSize: sorte === "sons" ? 44 : 38 }}>
                {sorte === "sons" ? <>{t}<span className="text-[30px] ml-1">{t.toLowerCase()}</span></> : t}
              </button>
            );
          })}
        </div>
      )}
      {gagne && <p className="titre text-feuille text-center" style={{ fontSize: taillePhrase }}>{mot.en}</p>}
    </div>
  );
}
