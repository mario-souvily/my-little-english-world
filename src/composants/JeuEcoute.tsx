"use client";
/**
 * JeuEcoute.tsx — Jeu « Listen and find » : l'appli dit un mot anglais, l'enfant touche le bon dessin.
 *
 * - Bonne réponse : son joyeux, la carte devient verte, le mot est redit, question suivante après 1,2 s.
 * - Mauvaise réponse : petit son doux, la carte tremble et se grise ; l'enfant réessaie (on ne perd jamais).
 *   Le mot raté revient une fois à la fin de la partie.
 * - `onFin` reçoit les résultats mot par mot (premier essai réussi ou non) et le nombre d'erreurs.
 */
import { useEffect, useRef, useState } from "react";
import { BoutonSon } from "@/composants/BoutonSon";
import { ImageMot } from "@/composants/ImageMot";
import type { Mot } from "@/contenus/vocabulaire";
import { questionPour, type Question } from "@/metier/jeu";
import { sonBravo, sonEssaieEncore } from "@/metier/sons";
import { morceauxConsigne, type ModeConsigne } from "@/metier/consignes";
import { dire, direSuite } from "@/metier/voix";

export function JeuEcoute({ questions, onFin, ileCle, mode = "fr" }: { questions: Question[]; ileCle: string | null; mode?: ModeConsigne; onFin: (r: { resultats: { mot: string; ok: boolean }[]; erreurs: number }) => void }) {
  const [file, setFile] = useState<Question[]>(questions);
  const [index, setIndex] = useState(0);
  const [rates, setRates] = useState<string[]>([]); // cartes déjà touchées à tort pour cette question
  const [gagne, setGagne] = useState<string | null>(null);
  const resultats = useRef<{ mot: string; ok: boolean }[]>([]);
  const dejaRepose = useRef<Set<string>>(new Set());
  const erreurs = useRef(0);
  const q = file[index];

  useEffect(() => {
    if (!q) return;
    // Première question : la consigne (français d'abord, puis anglais au fil des îles, consignes.ts), puis le mot.
    const t = setTimeout(() => direSuite(index === 0 ? [...morceauxConsigne("jeu", mode), [q.mot.en, "en"]] : [[q.mot.en, "en"]]), 350);
    return () => clearTimeout(t);
  }, [q, index, mode]);

  if (!q) return null;
  const total = file.length;

  function toucher(m: Mot) {
    if (gagne) return;
    if (m.en === q.mot.en) {
      sonBravo();
      setGagne(m.en);
      if (!resultats.current.some((r) => r.mot === m.en)) resultats.current.push({ mot: m.en, ok: rates.length === 0 });
      setTimeout(() => dire(m.en), 250);
      setTimeout(() => {
        setGagne(null);
        setRates([]);
        if (index + 1 < file.length) setIndex(index + 1);
        else onFin({ resultats: resultats.current, erreurs: erreurs.current });
      }, 1500);
    } else if (!rates.includes(m.en)) {
      sonEssaieEncore();
      erreurs.current += 1;
      setRates([...rates, m.en]);
      setTimeout(() => direSuite([...morceauxConsigne("rate", mode), [q.mot.en, "en"]]), 450);
      // Le mot raté revient une fois en fin de partie, avec d'autres dessins.
      if (!dejaRepose.current.has(q.mot.en)) {
        dejaRepose.current.add(q.mot.en);
        setFile((f) => [...f, questionPour(q.mot, q.choix.length, ileCle)]);
      }
    }
  }

  const colonnes = q.choix.length <= 2 ? "grid-cols-2" : "grid-cols-2";
  return (
    <div className="flex flex-col items-center gap-5 w-full" data-cible={q.mot.en}>
      <div className="flex gap-1.5 w-full" aria-label={`Question ${index + 1} sur ${total}`}>
        {file.map((_, i) => (
          <span key={i} className={`h-3 flex-1 rounded-full ${i < index ? "bg-feuille" : i === index ? "bg-[#F08A3C]" : "bg-white"}`} />
        ))}
      </div>
      <div className="flex items-center gap-4">
        <h1 className="titre text-[32px] leading-none text-encre">Find the…</h1>
        <BoutonSon taille={64} onClick={() => dire(q.mot.en)} etiquette="Réécouter le mot" />
      </div>
      {mode !== "en" && <p className="text-[16px] font-bold text-[#3D5A78] -mt-3">Écoute le mot, et touche le bon dessin.</p>}
      <div className={`grid ${colonnes} gap-4 w-full`}>
        {q.choix.map((m) => {
          const bon = gagne === m.en;
          const rate = rates.includes(m.en);
          return (
            <button
              key={m.en + index}
              type="button"
              aria-label={m.fr}
              data-en={m.en}
              onClick={() => toucher(m)}
              disabled={rate}
              className={`h-[150px] rounded-[30px] flex items-center justify-center border-[5px] transition-all ${
                bon ? "bg-[#DFF5E8] border-feuille scale-105" : rate ? "bg-[#EEF1F5] border-transparent opacity-40 animate-[secoue_0.4s]" : "bg-white border-transparent shadow-[0_6px_0_#CFE3F5] active:translate-y-1"
              }`}
            >
              <ImageMot en={m.en} cat={m.cat} taille={q.choix.length > 2 ? 96 : 116} />
            </button>
          );
        })}
      </div>
      {gagne && <p className="titre text-[30px] text-feuille">{q.mot.en}</p>}
    </div>
  );
}
