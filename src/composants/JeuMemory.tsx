"use client";
/**
 * JeuMemory.tsx — Memory : des cartes retournées, deux par dessin ; l'enfant retourne deux cartes pour trouver
 * les paires (ADR-027). Chaque carte retournée DIT son mot : c'est l'écoute répétée qui fait apprendre.
 * - Paire trouvée : son joyeux, les deux cartes restent visibles (vertes).
 * - Pas la même : les deux cartes se retournent après 1,1 s ; cela compte un essai raté (pour les étoiles).
 * - Pendant qu'on attend (verrou), les autres cartes ne répondent pas : sinon trois cartes seraient visibles.
 * `onFin` reçoit le nombre d'essais ratés ; aucun résultat mot par mot (ce jeu ne teste pas un mot précis).
 */
import { useTr } from "@/donnees/useTr";
import { useEffect, useMemo, useRef, useState } from "react";
import { ImageMot } from "@/composants/ImageMot";
import type { Mot } from "@/contenus/vocabulaire";
import { morceauxConsigne, type ModeConsigne } from "@/metier/consignes";
import { melanger } from "@/metier/jeu";
import { sonBravo } from "@/metier/sons";
import { dire, direSuite } from "@/metier/voix";

export function JeuMemory({ mots, mode = "fr", onFin }: { mots: Mot[]; mode?: ModeConsigne; onFin: (r: { rates: number }) => void }) {
  const tr = useTr(); // textes dans la langue de la famille (useTr.ts)
  const cartes = useMemo(() => melanger(mots.flatMap((m, i) => [{ id: i * 2, mot: m }, { id: i * 2 + 1, mot: m }])), [mots]);
  const [ouvertes, setOuvertes] = useState<number[]>([]); // au plus deux cartes en cours
  const [trouves, setTrouves] = useState<string[]>([]);
  const rates = useRef(0);
  const verrou = useRef(false);
  const minuteries = useRef<ReturnType<typeof setTimeout>[]>([]);
  const plusTard = (f: () => void, ms: number) => void minuteries.current.push(setTimeout(f, ms));
  useEffect(() => () => minuteries.current.forEach(clearTimeout), []);
  useEffect(() => {
    const t = setTimeout(() => direSuite(morceauxConsigne("memory", mode)), 350);
    return () => clearTimeout(t);
  }, [mode]);

  function retourner(id: number) {
    const carte = cartes.find((c) => c.id === id)!;
    if (verrou.current || ouvertes.includes(id) || trouves.includes(carte.mot.en)) return;
    void dire(carte.mot.en);
    if (ouvertes.length === 0) return setOuvertes([id]);
    const premiere = cartes.find((c) => c.id === ouvertes[0])!;
    setOuvertes([ouvertes[0], id]);
    verrou.current = true;
    if (premiere.mot.en === carte.mot.en) {
      plusTard(() => {
        sonBravo();
        const suite = [...trouves, carte.mot.en];
        setTrouves(suite);
        setOuvertes([]);
        verrou.current = false;
        if (suite.length === mots.length) plusTard(() => onFin({ rates: rates.current }), 1300);
      }, 600);
    } else {
      rates.current += 1;
      plusTard(() => {
        setOuvertes([]);
        verrou.current = false;
      }, 1100);
    }
  }

  return (
    <div className="flex flex-col items-center gap-4 w-full" data-jeu="memory">
      <h1 className="titre text-[32px] leading-none text-encre">Find the pairs!</h1>
      {mode !== "en" && <p className="text-[16px] font-bold text-[#3D5A78] -mt-2 text-center">{tr("Retourne deux cartes pour trouver les deux mêmes dessins.")}</p>}
      <div className="grid grid-cols-3 gap-3 w-full">
        {cartes.map((c) => {
          const trouvee = trouves.includes(c.mot.en);
          const visible = trouvee || ouvertes.includes(c.id);
          return (
            <button
              key={c.id}
              type="button"
              aria-label={visible ? c.mot.fr : "Carte retournée"}
              data-en={c.mot.en}
              data-etat={trouvee ? "trouvee" : visible ? "ouverte" : "cachee"}
              onClick={() => retourner(c.id)}
              className={`h-[112px] rounded-[24px] flex items-center justify-center border-[5px] transition-colors ${
                trouvee ? "bg-[#DFF5E8] border-feuille" : visible ? "bg-white border-[#7E57C2]" : "bg-[#7E57C2] border-[#7E57C2] shadow-[0_6px_0_#4E3496] active:translate-y-1"
              }`}
            >
              {visible ? <ImageMot en={c.mot.en} cat={c.mot.cat} photo={c.mot.photo} taille={78} /> : <span className="titre text-[44px] text-white/90">?</span>}
            </button>
          );
        })}
      </div>
      <p className="titre text-[22px] text-[#5B3A9E]">
        {trouves.length} / {mots.length}
      </p>
    </div>
  );
}
