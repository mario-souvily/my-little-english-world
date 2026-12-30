"use client";
/**
 * ActiviteGrammaire.tsx — Niveau 5 « My first grammar » : des phrases à TROU, sans règle à apprendre (ADR-038).
 *
 * 1. MODÈLES : les deux premières phrases de la leçon sont montrées entières et dites (« one dog », « two dogs ») :
 *    l'enfant entend d'abord la différence. Flèche verte pour continuer.
 * 2. EXERCICES : un dessin, la phrase dans la langue de la famille (dite par le téléphone et écrite en petit), et la
 *    phrase anglaise avec un trou. L'enfant touche un mot pour l'ÉCOUTER (il ne sait pas forcément lire), puis valide
 *    avec le bouton vert. Bon mot : la phrase complète est dite par la voix enregistrée. Mauvais mot : il se grise.
 * RÈGLE : on ne fait jamais entendre une phrase fausse (seuls les mots proposés sont dits).
 * Niveau « petit » : deux mots au choix ; « grand » : jusqu'à trois.
 * Statistiques : la phrase entière compte comme un « mot » réussi ou raté (stockage.ts).
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { BoutonSon } from "@/composants/BoutonSon";
import { ImageMot } from "@/composants/ImageMot";
import type { ExerciceGrammaire } from "@/contenus/grammaire";
import { morceauxConsigne, sousTitre } from "@/metier/consignes";
import { melanger } from "@/metier/jeu";
import { langueFamille } from "@/metier/langue";
import { sonBravo, sonEssaieEncore } from "@/metier/sons";
import { dire, direSuite } from "@/metier/voix";
import { pointsAvancement, type PropsActivite } from "./commun";

/** Coupe la phrase autour du mot à trouver (première fois où il apparaît comme un mot entier). */
function autourDuTrou(e: ExerciceGrammaire): [string, string] {
  const m = new RegExp(`(^|[^A-Za-z'])(${e.trou.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})($|[^A-Za-z'])`).exec(e.phrase);
  const debut = m ? m.index + m[1].length : 0;
  return [e.phrase.slice(0, debut), e.phrase.slice(debut + e.trou.length)];
}

export function ActiviteGrammaire({ exercices, niveau, mode, onFin, sansModeles = false }: PropsActivite & { exercices: ExerciceGrammaire[]; /** bilan et entraînement (ADR-041) : pas d'écran « Listen! », les phrases viennent de plusieurs leçons */ sansModeles?: boolean }) {
  const [phase, setPhase] = useState<"modeles" | "jeu">(sansModeles ? "jeu" : "modeles");
  const [i, setI] = useState(0);
  const [choisi, setChoisi] = useState<string | null>(null);
  const [rates, setRates] = useState<string[]>([]);
  const [gagne, setGagne] = useState(false);
  const erreurs = useRef(0);
  const erreurIci = useRef(false);
  const resultats = useRef<{ mot: string; ok: boolean }[]>([]);
  const minuteries = useRef<ReturnType<typeof setTimeout>[]>([]);
  const plusTard = (f: () => void, ms: number) => void minuteries.current.push(setTimeout(f, ms));
  useEffect(() => () => minuteries.current.forEach(clearTimeout), []);
  const langue = langueFamille();
  const modeles = exercices.slice(0, 2);
  const e = exercices[i];
  const choix = useMemo(() => exercices.map((x) => melanger([x.trou, ...(niveau === "petit" ? x.faux.slice(0, 1) : x.faux)])), [exercices, niveau]);

  useEffect(() => {
    const t = setTimeout(() => {
      if (phase === "modeles") void direSuite([...morceauxConsigne("modeles", mode), ...modeles.map((m): [string, "en"] => [m.phrase, "en"])]);
      else if (e) void direSuite([...(i === 0 ? morceauxConsigne("grammaire", mode) : []), [e[langue], langue]]);
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- on redit seulement quand l'écran change
  }, [phase, i]);

  if (phase === "modeles")
    return (
      <div className="flex flex-col items-center gap-4 w-full" data-grammaire="modeles">
        <h1 className="titre text-[30px] leading-none text-encre">Listen!</h1>
        {mode !== "en" && <p className="text-[15px] font-bold text-[#3D5A78] text-center -mt-2">{sousTitre("modeles", mode)}</p>}
        {modeles.map((m) => (
          <button key={m.phrase} type="button" onClick={() => dire(m.phrase)} className="w-full bg-white rounded-[30px] shadow-[0_8px_0_#CFE3F5] px-4 py-4 flex items-center gap-4 text-left active:translate-y-1">
            <ImageMot en={m.image.en} cat={m.image.cat} taille={96} />
            <span className="flex flex-col gap-1">
              <span className="titre text-[clamp(22px,6.5vw,30px)] leading-tight text-encre">
                {autourDuTrou(m)[0]}
                <span className="text-[#EF5350]">{m.trou}</span>
                {autourDuTrou(m)[1]}
              </span>
              {mode !== "en" && <span className="text-[16px] font-bold text-[#3D5A78]">{m[langue]}</span>}
            </span>
          </button>
        ))}
        <button type="button" data-suite onClick={() => setPhase("jeu")} className="titre w-full h-[72px] rounded-full bg-feuille shadow-[0_7px_0_#1C6646] text-white text-[26px] active:translate-y-1">Let&apos;s play!</button>
      </div>
    );

  if (!e) return null;
  const [avant, apres] = autourDuTrou(e);
  function valider() {
    if (!choisi || gagne) return;
    if (choisi === e.trou) {
      sonBravo();
      setGagne(true);
      resultats.current.push({ mot: e.phrase, ok: !erreurIci.current });
      plusTard(() => dire(e.phrase), 350);
      plusTard(() => {
        setGagne(false);
        setChoisi(null);
        setRates([]);
        erreurIci.current = false;
        if (i + 1 < exercices.length) setI(i + 1);
        else onFin({ resultats: resultats.current, erreurs: erreurs.current });
      }, 2600);
    } else {
      sonEssaieEncore();
      erreurs.current += 1;
      erreurIci.current = true;
      setRates([...rates, choisi]);
      setChoisi(null);
    }
  }
  return (
    <div className="flex flex-col items-center gap-4 w-full" data-grammaire="jeu" data-exercice={i} data-bonne={e.trou}>
      <div className="flex gap-1.5 w-full">{pointsAvancement(exercices.length, i).map((c, k) => <span key={k} className={`h-3 flex-1 rounded-full ${c}`} />)}</div>
      <div className="flex items-center gap-4">
        <h1 className="titre text-[28px] leading-none text-encre">Choose the word</h1>
        <BoutonSon taille={56} onClick={() => direSuite([[e[langue], langue]])} etiquette="Réécouter" />
      </div>
      {mode !== "en" && i === 0 && <p className="text-[15px] font-bold text-[#3D5A78] text-center -mt-2">{sousTitre("grammaire", mode)}</p>}
      <div className={`w-full rounded-[34px] p-4 flex flex-col items-center gap-3 border-[5px] ${gagne ? "bg-[#DFF5E8] border-feuille" : "bg-white border-transparent shadow-[0_8px_0_#CFE3F5]"}`}>
        <ImageMot en={e.image.en} cat={e.image.cat} taille={130} />
        <p className="titre text-[clamp(22px,6.5vw,30px)] leading-snug text-encre text-center" data-phrase>
          {avant}
          <span className={`inline-block min-w-[64px] px-2 mx-1 rounded-[12px] border-b-[4px] ${gagne ? "border-feuille text-feuille" : choisi ? "border-[#F5C842] text-[#B07A00] bg-[#FFF6D8]" : "border-[#9ACFE3] text-transparent"}`}>{gagne ? e.trou : (choisi ?? "…")}</span>
          {apres}
        </p>
        <p className="text-[17px] font-bold text-[#3D5A78] text-center">{e[langue]}</p>
      </div>
      <div className="flex justify-center gap-3 w-full flex-wrap">
        {choix[i].map((mot) => {
          const rate = rates.includes(mot);
          return (
            <button key={mot} type="button" data-choix={mot} disabled={rate || gagne} onClick={() => { setChoisi(mot); void dire(mot); }} className={`titre min-w-[96px] h-[76px] px-5 rounded-[24px] text-[28px] border-[5px] transition-all ${rate ? "bg-[#EEF1F5] border-transparent text-[#9AA8B8] opacity-50" : choisi === mot ? "bg-[#FFF6D8] border-[#F5C842] text-encre" : "bg-white border-transparent text-encre shadow-[0_6px_0_#CFE3F5] active:translate-y-1"}`}>
              {mot}
            </button>
          );
        })}
      </div>
      <button type="button" data-valider disabled={!choisi || gagne} onClick={valider} className="titre w-full h-[72px] rounded-full bg-feuille shadow-[0_7px_0_#1C6646] text-white text-[26px] active:translate-y-1 disabled:opacity-40 disabled:shadow-none">
        OK ✓
      </button>
    </div>
  );
}
