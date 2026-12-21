"use client";
/**
 * ChoixCompagnon.tsx — Écran « Choose your friend! » : l'enfant touche un animal puis une couleur.
 * Chaque toucher dit le mot en anglais. « This one! » enregistre le choix sur l'appareil (stockage.ts)
 * et revient à l'écran de l'enfant : l'accueil se met à jour tout de suite.
 */
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BoutonRetour } from "@/composants/BoutonRetour";
import { Compagnon } from "@/composants/Compagnon";
import { EnfantInconnu } from "@/composants/EnfantInconnu";
import { ecrireCompagnon, lireCompagnon } from "@/donnees/stockage";
import { useProfil } from "@/donnees/useFamille";
import { ANIMAUX, COULEURS, hexDe, phrase, type CleAnimal, type CleCouleur } from "@/metier/compagnons";
import { modeConsigne, morceauxConsigne, sousTitre, type ModeConsigne } from "@/metier/consignes";
import { lireProgres } from "@/donnees/stockage";
import { direSuite } from "@/metier/voix";

export function ChoixCompagnon({ enfant }: { enfant: string }) {
  const profil = useProfil(enfant);
  if (profil === undefined) return <main className="min-h-screen bg-lilas" />;
  if (profil === null) return <EnfantInconnu />;
  return <ChoixCompagnonPour enfant={enfant} prenom={profil.prenom} />;
}

function ChoixCompagnonPour({ enfant, prenom }: { enfant: string; prenom: string }) {
  const router = useRouter();
  const [animal, setAnimal] = useState<CleAnimal>("unicorn");
  const [couleur, setCouleur] = useState<CleCouleur>("pink");
  const [mode, setMode] = useState<ModeConsigne>("fr");
  useEffect(() => {
    const c = lireCompagnon(enfant);
    setAnimal(c.animal);
    setCouleur(c.couleur);
    const m = modeConsigne(lireProgres(enfant));
    setMode(m);
    const t = setTimeout(() => direSuite(morceauxConsigne("ami", m)), 400);
    return () => clearTimeout(t);
  }, [enfant]);
  // Animal ou couleur touché : en français puis en anglais tant que l'enfant débute (consignes.ts).
  const direNom = (x: { fr: string; en: string }) => direSuite(mode === "en" ? [[x.en, "en"]] : [[x.fr, "fr"], [x.en, "en"]]);
  const hex = hexDe(couleur);

  return (
    <main className="min-h-screen bg-lilas flex flex-col items-center px-[18px] pt-5 pb-7 gap-4 max-w-[480px] mx-auto w-full">
      <div className="self-stretch flex items-center justify-between">
        <BoutonRetour vers="/" />
        <span className="titre text-[22px] text-[#5B3A9E]">{prenom}</span>
        <button type="button" aria-label="Écouter" onClick={() => direSuite(morceauxConsigne("ami", mode))} className="w-[52px] h-[52px] rounded-full bg-corail shadow-[0_4px_0_#A93A20] flex items-center justify-center">
          <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /></svg>
        </button>
      </div>
      <h1 className="titre text-[34px] leading-none text-[#2E1A5C]">Choose your friend!</h1>
      {sousTitre("ami", mode) && <p className="text-[16px] font-bold text-[#5B3A9E] -mt-2">{sousTitre("ami", mode)}</p>}
      <div className="self-stretch grid grid-cols-3 gap-2.5">
        {ANIMAUX.map((a) => (
          <button
            key={a.cle}
            type="button"
            aria-label={a.fr}
            aria-pressed={animal === a.cle}
            onClick={() => {
              setAnimal(a.cle);
              direNom(a);
            }}
            className={`h-[110px] rounded-[26px] bg-white shadow-[0_5px_0_#DCCFF5] flex items-center justify-center border-4 ${animal === a.cle ? "border-[#5B3A9E]" : "border-transparent"}`}
          >
            <Compagnon animal={a.cle} couleur={hex} />
          </button>
        ))}
      </div>
      <p className="titre text-[22px] text-[#2E1A5C] mt-1">Pick a colour</p>
      <div role="group" aria-label="Couleurs" className="flex gap-3">
        {COULEURS.map((k) => (
          <button
            key={k.cle}
            type="button"
            aria-label={k.fr}
            aria-pressed={couleur === k.cle}
            onClick={() => {
              setCouleur(k.cle);
              direNom(k);
            }}
            style={{ background: k.hex }}
            className={`w-14 h-14 rounded-full ${couleur === k.cle ? "border-[5px] border-[#2E1A5C]" : "border-[5px] border-white"}`}
          />
        ))}
      </div>
      <p className="titre text-[20px] text-[#5B3A9E]">{phrase({ animal, couleur })}</p>
      <button
        type="button"
        onClick={() => {
          ecrireCompagnon(enfant, { animal, couleur });
          direSuite([[phrase({ animal, couleur }), "en"]]);
          router.push(`/enfant/${enfant}/`);
        }}
        className="titre self-stretch h-[72px] rounded-full bg-feuille shadow-[0_7px_0_#1C6646] text-white text-[26px]"
      >
        This one!
      </button>
    </main>
  );
}
