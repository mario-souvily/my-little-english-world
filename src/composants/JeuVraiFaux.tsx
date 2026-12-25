"use client";
/**
 * JeuVraiFaux.tsx — « Yes or no? » : un dessin est montré, l'appli dit un mot ; l'enfant touche le pouce vert
 * si c'est le bon mot, le pouce rouge sinon (ADR-027).
 * - Bonne réponse : son joyeux, « Yes! » ou « No! » puis le vrai mot du dessin ; question suivante.
 * - Mauvaise réponse : son doux, le vrai mot est dit et affiché ; on avance quand même (deux choix seulement :
 *   réessayer n'apprendrait rien). L'erreur compte pour les étoiles.
 * Le résultat enregistré porte sur le mot ENTENDU (c'est lui que l'enfant devait reconnaître).
 */
import { useEffect, useRef, useState } from "react";
import { BoutonSon } from "@/composants/BoutonSon";
import { ImageMot } from "@/composants/ImageMot";
import { morceauxConsigne, type ModeConsigne } from "@/metier/consignes";
import type { QuestionVraiFaux } from "@/metier/jeux";
import { sonBravo, sonEssaieEncore } from "@/metier/sons";
import { direSuite } from "@/metier/voix";

export function JeuVraiFaux({ questions, mode = "fr", onFin }: { questions: QuestionVraiFaux[]; mode?: ModeConsigne; onFin: (r: { resultats: { mot: string; ok: boolean }[]; erreurs: number }) => void }) {
  const [index, setIndex] = useState(0);
  const [reponse, setReponse] = useState<"juste" | "faux" | null>(null);
  const resultats = useRef<{ mot: string; ok: boolean }[]>([]);
  const erreurs = useRef(0);
  const minuteries = useRef<ReturnType<typeof setTimeout>[]>([]);
  const plusTard = (f: () => void, ms: number) => void minuteries.current.push(setTimeout(f, ms));
  useEffect(() => () => minuteries.current.forEach(clearTimeout), []);
  const q = questions[index];

  useEffect(() => {
    if (!q) return;
    const t = setTimeout(() => direSuite(index === 0 ? [...morceauxConsigne("vraifaux", mode), [q.dit.en, "en"]] : [[q.dit.en, "en"]]), 350);
    return () => clearTimeout(t);
  }, [q, index, mode]);
  if (!q) return null;

  function repondre(oui: boolean) {
    if (reponse) return;
    const juste = oui === q.vrai;
    if (juste) sonBravo();
    else {
      sonEssaieEncore();
      erreurs.current += 1;
    }
    resultats.current.push({ mot: q.dit.en, ok: juste });
    setReponse(juste ? "juste" : "faux");
    plusTard(() => direSuite(juste ? [[q.vrai ? "Yes!" : "No!", "en"], [q.image.en, "en"]] : [[q.image.en, "en"]]), 300);
    plusTard(() => {
      setReponse(null);
      if (index + 1 < questions.length) setIndex(index + 1);
      else onFin({ resultats: resultats.current, erreurs: erreurs.current });
    }, 2300);
  }

  return (
    <div className="flex flex-col items-center gap-5 w-full" data-jeu="vraifaux" data-vrai={q.vrai ? "oui" : "non"}>
      <div className="flex gap-1.5 w-full" aria-label={`Question ${index + 1} sur ${questions.length}`}>
        {questions.map((_, i) => (
          <span key={i} className={`h-3 flex-1 rounded-full ${i < index ? "bg-feuille" : i === index ? "bg-[#F08A3C]" : "bg-white"}`} />
        ))}
      </div>
      <div className="flex items-center gap-4">
        <h1 className="titre text-[32px] leading-none text-encre">Yes or no?</h1>
        <BoutonSon taille={64} onClick={() => direSuite([[q.dit.en, "en"]])} etiquette="Réécouter le mot" />
      </div>
      {mode !== "en" && <p className="text-[16px] font-bold text-[#3D5A78] -mt-3 text-center">Est-ce le bon mot ? Pouce vert : oui. Pouce rouge : non.</p>}
      <div className={`w-full h-[210px] rounded-[36px] bg-white flex flex-col items-center justify-center gap-2 border-[5px] ${reponse === "juste" ? "border-feuille" : reponse === "faux" ? "border-[#F08A3C]" : "border-transparent"} shadow-[0_8px_0_#CFE3F5]`}>
        <ImageMot en={q.image.en} cat={q.image.cat} photo={q.image.photo} taille={140} />
        {reponse && <span className="titre text-[26px] leading-none text-encre">{q.image.en}</span>}
      </div>
      <div className="flex gap-4 w-full">
        <button type="button" aria-label="Yes" data-reponse="oui" disabled={!!reponse} onClick={() => repondre(true)} className="titre flex-1 h-[96px] rounded-[30px] bg-feuille shadow-[0_7px_0_#1C6646] text-white text-[26px] flex flex-col items-center justify-center active:translate-y-1 disabled:opacity-60">
          <span className="text-[38px] leading-none">👍</span>Yes
        </button>
        <button type="button" aria-label="No" data-reponse="non" disabled={!!reponse} onClick={() => repondre(false)} className="titre flex-1 h-[96px] rounded-[30px] bg-corail shadow-[0_7px_0_#A93A20] text-white text-[26px] flex flex-col items-center justify-center active:translate-y-1 disabled:opacity-60">
          <span className="text-[38px] leading-none">👎</span>No
        </button>
      </div>
    </div>
  );
}
