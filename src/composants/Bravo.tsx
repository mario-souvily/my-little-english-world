"use client";
/** Bravo.tsx — Fin de partie : étoiles gagnées, compagnon qui saute, et les boutons pour continuer. */
import Link from "next/link";
import { useEffect } from "react";
import { Compagnon } from "@/composants/Compagnon";
import { hexDe, type ChoixCompagnon } from "@/metier/compagnons";
import { sonFin } from "@/metier/sons";
import { morceauxConsigne, type ModeConsigne } from "@/metier/consignes";
import { direSuite } from "@/metier/voix";

export function Bravo({ etoiles, compagnon, suite, carte, rejouer, message, mode = "fr", pause = false }: { pause?: boolean; etoiles: number; compagnon: ChoixCompagnon; suite?: string; carte: string; rejouer: () => void; message?: string; mode?: ModeConsigne }) {
  useEffect(() => {
    sonFin();
    const t = setTimeout(() => direSuite([...(mode === "en" ? ([["Great job!", "en"]] as [string, "en"][]) : ([["Bravo !", "fr"], ["Great job!", "en"]] as [string, "fr" | "en"][])), ...(pause ? morceauxConsigne("pause", mode) : [])]), 700);
    return () => clearTimeout(t);
  }, [mode, pause]);
  return (
    <div className="flex flex-col items-center gap-5 w-full pt-6">
      <h1 className="titre text-[48px] leading-none text-encre">Great job!</h1>
      {mode !== "en" && <p className="text-[18px] font-bold text-[#3D5A78] -mt-3">Bravo !</p>}
      <div className="flex gap-2" aria-label={`${etoiles} étoile${etoiles > 1 ? "s" : ""} sur 3`}>
        {[1, 2, 3].map((i) => (
          <svg key={i} aria-hidden="true" width="64" height="64" viewBox="0 0 24 24" className={i === 2 ? "-mt-3" : ""}>
            <path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 20.9l1.6-7L2 9.2l7.1-.6z" fill={i <= etoiles ? "#F5C842" : "#DCE3EC"} stroke={i <= etoiles ? "#D9A400" : "#C5CED9"} strokeWidth="1" />
          </svg>
        ))}
      </div>
      <div className="saute">
        <Compagnon animal={compagnon.animal} couleur={hexDe(compagnon.couleur)} taille={170} />
      </div>
      {message && <p className="text-[16px] text-[#3D5A78] text-center">{message}</p>}
      {suite && (
        <Link href={suite} className="titre w-full h-[72px] rounded-full bg-feuille shadow-[0_7px_0_#1C6646] text-white text-[28px] flex items-center justify-center">
          Next!
        </Link>
      )}
      <div className="flex gap-3 w-full">
        <button type="button" onClick={rejouer} className="titre flex-1 h-[60px] rounded-full bg-[#F08A3C] shadow-[0_6px_0_#B85F1C] text-white text-[22px]">
          Again!
        </button>
        <Link href={carte} className="titre flex-1 h-[60px] rounded-full bg-[#3B82F6] shadow-[0_6px_0_#2563C7] text-white text-[22px] flex items-center justify-center">
          Map
        </Link>
      </div>
    </div>
  );
}
