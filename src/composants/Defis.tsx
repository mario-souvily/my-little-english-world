"use client";
/**
 * Defis.tsx — « My challenges » : les trois défis de la semaine (ADR-030, règles dans metier/defis.ts).
 * Trois barres qui se remplissent toutes seules en jouant. Quand les trois sont pleines, un bouton donne la
 * médaille de la semaine (+5 étoiles). En bas : les cadeaux rares que les médailles débloquent dans la maison.
 * Rien de négatif n'est affiché (pas de défi « raté ») : tout repart à zéro le lundi.
 */
import { useTr } from "@/donnees/useTr";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { BoutonRetour } from "@/composants/BoutonRetour";
import { Celebration } from "@/composants/Celebration";
import { EnfantInconnu } from "@/composants/EnfantInconnu";
import { ETOILES_MEDAILLE, lireProgres, reclamerMedaille, surChangement } from "@/donnees/stockage";
import { useProfil } from "@/donnees/useFamille";
import { modeConsigne, type ModeConsigne } from "@/metier/consignes";
import { semaineDe, type Semaine } from "@/metier/defis";
import { RARES, imageMaison } from "@/metier/recompenses";
import { sonFin } from "@/metier/sons";
import { direSuite } from "@/metier/voix";

export function Defis({ enfant }: { enfant: string }) {
  const tr = useTr(); // textes dans la langue de la famille (useTr.ts)
  const profil = useProfil(enfant);
  const [semaine, setSemaine] = useState<Semaine | null>(null);
  const [mode, setMode] = useState<ModeConsigne>("fr");
  const [fete, setFete] = useState(false);
  const lire = useCallback(() => {
    const p = lireProgres(enfant);
    setSemaine(semaineDe(p));
    setMode(modeConsigne(p));
  }, [enfant]);
  useEffect(() => {
    lire();
    return surChangement(lire);
  }, [lire]);
  useEffect(() => {
    const s = semaineDe(lireProgres(enfant));
    const t = setTimeout(() => direSuite(s.reussie && !s.reclamee ? [[tr("Bravo ! Tu as réussi tes trois défis. Touche la médaille !"), tr.langue]] : [[tr("Voici tes défis de la semaine."), tr.langue], ["My challenges!", "en"]]), 400);
    return () => clearTimeout(t);
  }, [enfant]);
  if (profil === undefined || !semaine) return <main className="min-h-screen bg-[#EAF6FF]" />;
  if (profil === null) return <EnfantInconnu />;

  function reclamer() {
    if (!semaine || !semaine.reussie || !reclamerMedaille(enfant, semaine.id)) return;
    sonFin();
    setFete(true);
    void direSuite([[tr("Bravo ! Voici ta médaille de la semaine !"), tr.langue], ["A medal for you!", "en"]]);
  }

  return (
    <main className="min-h-screen bg-[#EAF6FF] flex flex-col items-center px-5 pt-5 pb-8 gap-4 max-w-[520px] mx-auto w-full" data-ecran="defis">
      {fete && <Celebration niveau={3} />}
      <div className="self-stretch flex items-center justify-between">
        <BoutonRetour vers={`/carte/${enfant}/`} />
        <h1 className="titre text-[28px] text-encre">My challenges</h1>
        <span className="titre h-[52px] px-4 rounded-full bg-white shadow-[0_4px_0_#CFE3F5] text-[20px] text-encre flex items-center" aria-label={`${semaine.medailles} médailles`} data-medailles={semaine.medailles}>
          🏅 {semaine.medailles}
        </span>
      </div>
      {mode !== "en" && <p className="text-[16px] font-bold text-[#3D5A78] text-center">{tr("Trois défis cette semaine. Ils avancent tout seuls quand tu joues.")}</p>}
      {semaine.defis.map((d) => {
        const plein = d.fait >= d.but;
        return (
          <section key={d.cle} data-defi={d.cle} data-fait={d.fait} className={`self-stretch rounded-[28px] p-4 flex flex-col gap-2 ${plein ? "bg-[#DFF5E8]" : "bg-white shadow-[0_6px_0_#CFE3F5]"}`}>
            <div className="flex items-center gap-3">
              <span className="text-[34px] leading-none">{d.emoji}</span>
              <span className="flex-1 min-w-0 flex flex-col">
                <span className="titre text-[21px] leading-tight text-encre">{d.en}</span>
                {mode !== "en" && <span className="text-[14px] font-bold text-[#3D5A78]">{tr.langue === "es" ? d.es : d.fr}</span>}
              </span>
              <span className="titre text-[20px] text-encre">{plein ? "✓" : `${d.fait} / ${d.but}`}</span>
            </div>
            <div className="h-4 rounded-full bg-[#E3EEF8] overflow-hidden" role="progressbar" aria-valuenow={d.fait} aria-valuemin={0} aria-valuemax={d.but}>
              <div className={`h-full rounded-full ${plein ? "bg-feuille" : "bg-[#F5C842]"}`} style={{ width: `${Math.max(4, (d.fait / d.but) * 100)}%` }} />
            </div>
          </section>
        );
      })}
      {semaine.reclamee ? (
        <p className="titre text-[24px] text-feuille text-center" data-etat="reclamee">🏅 Medal won this week!</p>
      ) : (
        <button type="button" disabled={!semaine.reussie} onClick={reclamer} data-etat={semaine.reussie ? "prete" : "attente"} className="titre w-full h-[72px] rounded-full bg-[#F5C842] shadow-[0_7px_0_#C9A227] text-encre text-[24px] disabled:opacity-40 disabled:shadow-none active:translate-y-1">
          🏅 {semaine.reussie ? `Get my medal! + ${ETOILES_MEDAILLE} ⭐` : "Finish the 3 challenges"}
        </button>
      )}
      <section className="self-stretch bg-white rounded-[28px] p-4 flex flex-col gap-3 shadow-[0_6px_0_#CFE3F5]">
        <h2 className="titre text-[20px] text-encre">Rare gifts</h2>
        {mode !== "en" && <p className="text-[14px] font-bold text-[#3D5A78] -mt-2">{tr("Des cadeaux rares pour la maison de ton ami, à gagner avec tes médailles.")}</p>}
        <div className="grid grid-cols-3 gap-3">
          {RARES.map((r) => {
            const ouvert = semaine.medailles >= (r.medailles ?? 0);
            return (
              <div key={r.id} data-rare={r.id} data-ouvert={ouvert} className={`h-[104px] rounded-[22px] flex flex-col items-center justify-center gap-0.5 border-4 ${ouvert ? "border-[#F5C842] bg-[#FFF9E0]" : "border-transparent bg-[#EEF3F8]"}`}>
                {/* le même dessin que dans la maison (ADR-040), pas l'emoji du téléphone */}
                {/* eslint-disable-next-line @next/next/no-img-element -- export statique : dessin déjà à la bonne taille */}
                <img src={imageMaison(r.id)} alt="" draggable={false} className={`w-[42px] h-[42px] select-none ${ouvert ? "" : "opacity-30 grayscale"}`} />
                <span className="text-[13px] font-extrabold text-encre">{r.en}</span>
                <span className="titre text-[14px] text-[#8A6A00]">{ouvert ? "✓" : `🏅 ${r.medailles}`}</span>
              </div>
            );
          })}
        </div>
        <Link href={`/maison/${enfant}/`} className="titre self-center h-[52px] px-6 rounded-full bg-[#26875C] shadow-[0_5px_0_#1C6646] text-white text-[19px] flex items-center">
          🏠 My house
        </Link>
      </section>
    </main>
  );
}
