"use client";
/**
 * JeuIntrus.tsx — « Odd one out » : quatre dessins, trois vont ensemble (même île), un non ; l'enfant touche
 * l'intrus (ADR-027). Chaque dessin touché DIT son mot.
 * - Intrus trouvé : son joyeux, le mot est redit, question suivante.
 * - Autre dessin : son doux, la carte se grise ; l'enfant réessaie (on ne perd jamais). Compte une erreur.
 */
import { useTr } from "@/donnees/useTr";
import { useEffect, useRef, useState } from "react";
import { ImageMot } from "@/composants/ImageMot";
import type { Mot } from "@/contenus/vocabulaire";
import { morceauxConsigne, type ModeConsigne } from "@/metier/consignes";
import type { QuestionIntrus } from "@/metier/jeux";
import { sonBravo, sonEssaieEncore } from "@/metier/sons";
import { dire, direSuite } from "@/metier/voix";

export function JeuIntrus({ questions, mode = "fr", onFin }: { questions: QuestionIntrus[]; mode?: ModeConsigne; onFin: (r: { erreurs: number }) => void }) {
  const tr = useTr(); // textes dans la langue de la famille (useTr.ts)
  const [index, setIndex] = useState(0);
  const [rates, setRates] = useState<string[]>([]);
  const [gagne, setGagne] = useState(false);
  const erreurs = useRef(0);
  const minuteries = useRef<ReturnType<typeof setTimeout>[]>([]);
  const plusTard = (f: () => void, ms: number) => void minuteries.current.push(setTimeout(f, ms));
  useEffect(() => () => minuteries.current.forEach(clearTimeout), []);
  const q = questions[index];
  useEffect(() => {
    if (index !== 0) return;
    const t = setTimeout(() => direSuite(morceauxConsigne("intrus", mode)), 350);
    return () => clearTimeout(t);
  }, [index, mode]);
  if (!q) return null;

  function toucher(m: Mot) {
    if (gagne) return;
    if (m === q.intrus) {
      sonBravo();
      setGagne(true);
      plusTard(() => dire(m.en), 250);
      plusTard(() => {
        setGagne(false);
        setRates([]);
        if (index + 1 < questions.length) setIndex(index + 1);
        else onFin({ erreurs: erreurs.current });
      }, 1900);
    } else if (!rates.includes(m.en)) {
      sonEssaieEncore();
      erreurs.current += 1;
      setRates([...rates, m.en]);
      plusTard(() => dire(m.en), 350);
    }
  }

  return (
    <div className="flex flex-col items-center gap-5 w-full" data-jeu="intrus" data-cible={q.intrus.en}>
      <div className="flex gap-1.5 w-full" aria-label={`Question ${index + 1} sur ${questions.length}`}>
        {questions.map((_, i) => (
          <span key={i} className={`h-3 flex-1 rounded-full ${i < index ? "bg-feuille" : i === index ? "bg-[#F08A3C]" : "bg-white"}`} />
        ))}
      </div>
      <h1 className="titre text-[30px] leading-none text-encre text-center">Which one is different?</h1>
      {mode !== "en" && <p className="text-[16px] font-bold text-[#3D5A78] -mt-3 text-center">{tr("Touche le dessin qui ne va pas avec les autres.")}</p>}
      <div className="grid grid-cols-2 gap-4 w-full">
        {q.choix.map((m) => {
          const bon = gagne && m === q.intrus;
          const rate = rates.includes(m.en);
          return (
            <button
              key={m.en + index}
              type="button"
              aria-label={m.fr}
              data-en={m.en}
              disabled={rate}
              onClick={() => toucher(m)}
              className={`h-[150px] rounded-[30px] flex items-center justify-center border-[5px] transition-all ${
                bon ? "bg-[#DFF5E8] border-feuille scale-105" : rate ? "bg-[#EEF1F5] border-transparent opacity-40 animate-[secoue_0.4s]" : "bg-white border-transparent shadow-[0_6px_0_#CFE3F5] active:translate-y-1"
              }`}
            >
              <ImageMot en={m.en} cat={m.cat} taille={100} />
            </button>
          );
        })}
      </div>
      {gagne && <p className="titre text-[28px] text-feuille text-center">{q.intrus.en}</p>}
    </div>
  );
}
