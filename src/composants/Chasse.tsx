"use client";
/**
 * Chasse.tsx — « Treasure hunt » : la chasse au trésor du jour (ADR-030, règles dans metier/chasse.ts).
 * Trois cartes-missions à faire en vrai dans la maison. Toucher 🔊 redit la mission. Le bouton « Found it! »
 * est validé par un PARENT (ou par l'enfant devant lui) : pas de contrôle technique, c'est un jeu de confiance.
 * Chaque mission validée donne 1 étoile ; les trois, 2 de plus et une petite fête. Nouvelles missions demain.
 */
import { useTr } from "@/donnees/useTr";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { BoutonRetour } from "@/composants/BoutonRetour";
import { BoutonSon } from "@/composants/BoutonSon";
import { Celebration } from "@/composants/Celebration";
import { EnfantInconnu } from "@/composants/EnfantInconnu";
import { ImageMot } from "@/composants/ImageMot";
import { MISSIONS_PAR_JOUR, aujourdhui, chasseDuJour, lireProgres, validerMission } from "@/donnees/stockage";
import { useProfil } from "@/donnees/useFamille";
import { missionsDuJour, voixMission, type Mission } from "@/metier/chasse";
import { modeConsigne, type ModeConsigne } from "@/metier/consignes";
import { sonBravo, sonFin } from "@/metier/sons";
import { direSuite } from "@/metier/voix";

export function Chasse({ enfant }: { enfant: string }) {
  const tr = useTr(); // textes dans la langue de la famille (useTr.ts)
  const profil = useProfil(enfant);
  const [missions, setMissions] = useState<Mission[] | null>(null);
  const [faits, setFaits] = useState<string[]>([]);
  const [mode, setMode] = useState<ModeConsigne>("fr");
  const [fete, setFete] = useState(false);
  const lire = useCallback(() => {
    const p = lireProgres(enfant);
    setMissions(missionsDuJour(p, enfant, aujourdhui()));
    setFaits(chasseDuJour(p));
    setMode(modeConsigne(p));
  }, [enfant]);
  useEffect(() => {
    lire();
    const p = lireProgres(enfant);
    const fini = chasseDuJour(p).length >= MISSIONS_PAR_JOUR;
    const t = setTimeout(() => direSuite(fini ? [[tr("Bravo, tu as tout trouvé aujourd'hui ! Reviens demain."), tr.langue]] : [[tr("Voici ta chasse au trésor. Cherche dans la maison, et montre à un parent !"), tr.langue], ["Treasure hunt!", "en"]]), 400);
    return () => clearTimeout(t);
  }, [enfant, lire]);
  if (profil === undefined || !missions) return <main className="min-h-screen bg-[#FFF6D6]" />;
  if (profil === null) return <EnfantInconnu />;
  const tout = faits.length >= MISSIONS_PAR_JOUR;

  function valider(x: Mission) {
    const gain = validerMission(enfant, x.mot.en);
    if (!gain) return;
    lire();
    if (gain > 1) {
      sonFin();
      setFete(true);
      void direSuite([[tr("Bravo ! Tu as trouvé les trois trésors !"), tr.langue], ["Well done!", "en"]]);
    } else {
      sonBravo();
      void direSuite([[x.mot.en, "en"]]);
    }
  }

  return (
    <main className="min-h-screen bg-[#FFF6D6] flex flex-col items-center px-5 pt-5 pb-8 gap-4 max-w-[520px] mx-auto w-full" data-ecran="chasse">
      {fete && <Celebration niveau={3} />}
      <div className="self-stretch flex items-center justify-between">
        <BoutonRetour vers={`/carte/${enfant}/`} />
        <h1 className="titre text-[28px] text-encre">Treasure hunt</h1>
        <span className="titre h-[52px] px-4 rounded-full bg-white shadow-[0_4px_0_#F1DFA0] text-[20px] text-encre flex items-center" data-faits={faits.length}>
          {faits.length} / {MISSIONS_PAR_JOUR}
        </span>
      </div>
      {mode !== "en" && <p className="text-[16px] font-bold text-[#8A6A00] text-center">{tr("Cherche en vrai dans la maison, puis montre à un parent. Il touche « Found it! ».")}</p>}
      {missions.map((x) => {
        const fait = faits.includes(x.mot.en);
        return (
          <section key={x.mot.en} data-mission={x.mot.en} data-fait={fait} className={`self-stretch rounded-[30px] p-4 flex items-center gap-4 border-4 ${fait ? "bg-[#DFF5E8] border-feuille" : "bg-white border-transparent shadow-[0_6px_0_#F1DFA0]"}`}>
            <ImageMot en={x.mot.en} cat={x.mot.cat} taille={92} />
            <div className="flex-1 min-w-0 flex flex-col gap-2">
              <p className="titre text-[22px] leading-tight text-encre">{x.en}</p>
              {mode !== "en" && <p className="text-[14px] font-bold text-[#3D5A78] leading-tight">{tr.langue === "es" ? x.es : x.fr}</p>}
              <div className="flex items-center gap-3">
                <BoutonSon taille={52} onClick={() => direSuite(voixMission(x, mode === "en"))} etiquette="Réécouter la mission" />
                {fait ? (
                  <span className="titre text-[20px] text-feuille">✓ Found!</span>
                ) : (
                  <button type="button" onClick={() => valider(x)} className="titre h-[52px] px-5 rounded-full bg-feuille shadow-[0_5px_0_#1C6646] text-white text-[19px] active:translate-y-1">
                    ✓ Found it!
                  </button>
                )}
              </div>
            </div>
          </section>
        );
      })}
      {tout && (
        <div className="flex flex-col items-center gap-3 mt-2">
          <p className="titre text-[26px] text-feuille text-center">All found! + 5 ⭐</p>
          <p className="text-[15px] font-bold text-[#8A6A00] text-center">{tr("Bravo ! De nouveaux trésors t'attendent demain.")}</p>
          <Link href={`/maison/${enfant}/`} className="titre h-[60px] px-8 rounded-full bg-[#26875C] shadow-[0_6px_0_#1C6646] text-white text-[22px] flex items-center">
            🏠 My house
          </Link>
        </div>
      )}
    </main>
  );
}
