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
import { morceauxConsigne, sousTitre, type ModeConsigne } from "@/metier/consignes";
import { dire, direSuite, type Langue } from "@/metier/voix";

export function JeuEcoute({ questions, onFin, onRetour, ileCle, mode = "fr", annonce, sansRattrapage = false }: { questions: Question[]; onRetour?: () => void; /** dit à la place de la consigne avant le premier mot (jeu à deux : « À toi, … ! ») */ annonce?: [string, Langue][]; /** ne repose pas un mot raté en fin de partie (jeu à deux, mots de la famille) */ sansRattrapage?: boolean; ileCle: string | null; mode?: ModeConsigne; onFin: (r: { resultats: { mot: string; ok: boolean }[]; erreurs: number }) => void }) {
  const [file, setFile] = useState<Question[]>(questions);
  const [index, setIndex] = useState(0);
  const [rates, setRates] = useState<string[]>([]); // cartes déjà touchées à tort pour cette question
  const [gagne, setGagne] = useState<string | null>(null);
  const resultats = useRef<{ mot: string; ok: boolean }[]>([]);
  const dejaRepose = useRef<Set<string>>(new Set());
  const erreurs = useRef(0);
  const q = file[index];
  // Minuteries en cours (mot redit, question suivante) : annulées si l'enfant quitte l'écran, sinon la voix
  // parlait encore sur l'écran suivant.
  const minuteries = useRef<ReturnType<typeof setTimeout>[]>([]);
  const plusTard = (f: () => void, ms: number) => void minuteries.current.push(setTimeout(f, ms));
  useEffect(() => () => minuteries.current.forEach(clearTimeout), []);

  useEffect(() => {
    if (!q) return;
    // Première question : la consigne (français d'abord, puis anglais au fil des îles, consignes.ts), puis le mot.
    const t = setTimeout(() => direSuite(index === 0 ? [...(annonce ?? morceauxConsigne("jeu", mode)), [q.mot.en, "en"]] : [[q.mot.en, "en"]]), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `annonce` est recréée à chaque rendu : la suivre redirait le mot sans arrêt
  }, [q, index, mode]);

  if (!q) return null;
  const total = file.length;

  function toucher(m: Mot) {
    if (gagne) return;
    if (m.en === q.mot.en) {
      sonBravo();
      setGagne(m.en);
      if (!resultats.current.some((r) => r.mot === m.en)) resultats.current.push({ mot: m.en, ok: rates.length === 0 });
      plusTard(() => dire(m.en), 250);
      plusTard(() => {
        setGagne(null);
        setRates([]);
        if (index + 1 < file.length) setIndex(index + 1);
        else onFin({ resultats: resultats.current, erreurs: erreurs.current });
      }, 1500);
    } else if (!rates.includes(m.en)) {
      sonEssaieEncore();
      erreurs.current += 1;
      setRates([...rates, m.en]);
      plusTard(() => direSuite([...morceauxConsigne("rate", mode), [q.mot.en, "en"]]), 450);
      // Le mot raté revient une fois en fin de partie, avec d'autres dessins.
      if (!sansRattrapage && !dejaRepose.current.has(q.mot.en)) {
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
      {mode !== "en" && <p className="text-[16px] font-bold text-[#3D5A78] -mt-3">{sousTitre("jeu", mode)}</p>}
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
              <ImageMot en={m.en} cat={m.cat} photo={m.photo} taille={q.choix.length > 2 ? 96 : 116} />
            </button>
          );
        })}
      </div>
      {gagne && <p className="titre text-[30px] text-feuille">{q.mot.en}</p>}
      {/* Précédent : question d'avant ; sur la première question, retour aux mots de la leçon (si `onRetour`). */}
      {!gagne && (index > 0 || onRetour) && (
        <button
          type="button"
          onClick={() => {
            setRates([]);
            if (index > 0) setIndex(index - 1);
            else onRetour?.();
          }}
          className="titre self-start h-[56px] px-6 rounded-full bg-white shadow-[0_5px_0_#CFE3F5] text-encre text-[20px] active:translate-y-1"
        >
          ← Back
        </button>
      )}
    </div>
  );
}
