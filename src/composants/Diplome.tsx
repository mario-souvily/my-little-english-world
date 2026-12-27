"use client";
/**
 * Diplome.tsx — « My diplomas » : un diplôme au prénom de l'enfant pour chaque île terminée (ADR-030, idée 6).
 * La liste montre les îles terminées (toutes les leçons ont au moins une étoile) ; toucher une île affiche son
 * diplôme en grand : prénom, île, nombre de mots, étoiles, date du jour, compagnon habillé.
 * IMPRESSION : le bouton « Imprimer » n'apparaît que là où le navigateur sait imprimer (PC, Clara). Dans l'appli
 * Android, la page ne peut pas lancer d'impression : on propose la capture d'écran. À l'impression, seul le
 * diplôme est gardé (classes `print:` de Tailwind).
 */
import { useTr } from "@/donnees/useTr";
import { useEffect, useState } from "react";
import { BoutonRetour } from "@/composants/BoutonRetour";
import { CompagnonHabille } from "@/composants/CompagnonHabille";
import { EnfantInconnu } from "@/composants/EnfantInconnu";
import { ILES, type Ile } from "@/contenus/vocabulaire";
import { lireCompagnon, lireProgres, type Progres } from "@/donnees/stockage";
import { useProfil } from "@/donnees/useFamille";
import { hexDe, type ChoixCompagnon } from "@/metier/compagnons";
import { accessoiresPortes } from "@/metier/recompenses";
import { direSuite, estNatif } from "@/metier/voix";

/** Les îles dont toutes les leçons ont au moins une étoile. */
export const ilesTerminees = (p: Progres): Ile[] => ILES.filter((i) => i.lecons.length > 0 && i.lecons.every((l) => (p.lecons[l.id] ?? 0) > 0));

export function Diplome({ enfant }: { enfant: string }) {
  const tr = useTr(); // textes dans la langue de la famille (useTr.ts)
  const profil = useProfil(enfant);
  const [progres, setProgres] = useState<Progres | null>(null);
  const [compagnon, setCompagnon] = useState<ChoixCompagnon | null>(null);
  const [ile, setIle] = useState<Ile | null>(null);
  const [peutImprimer, setPeutImprimer] = useState(false);
  useEffect(() => {
    setProgres(lireProgres(enfant));
    setCompagnon(lireCompagnon(enfant));
    setPeutImprimer(!estNatif() && typeof window.print === "function");
  }, [enfant]);
  useEffect(() => {
    if (!ile || !profil) return;
    const t = setTimeout(() => direSuite([[tr("Bravo {0} ! Voici ton diplôme.", profil.prenom), tr.langue], [`Well done, ${profil.prenom}!`, "en"]]), 400);
    return () => clearTimeout(t);
  }, [ile, profil]);
  if (profil === undefined || !progres || !compagnon) return <main className="min-h-screen bg-[#FFF6D6]" />;
  if (profil === null) return <EnfantInconnu />;
  const terminees = ilesTerminees(progres);

  if (ile) {
    const mots = ile.lecons.reduce((n, l) => n + l.mots.length, 0);
    const etoiles = ile.lecons.reduce((n, l) => n + (progres.lecons[l.id] ?? 0), 0);
    const date = new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
    return (
      <main className="min-h-screen bg-[#FFF6D6] flex flex-col items-center px-4 pt-5 pb-8 gap-4 max-w-[560px] mx-auto w-full print:bg-white print:p-0">
        <div className="self-stretch flex items-center justify-between print:hidden">
          <button type="button" aria-label="Retour aux diplômes" onClick={() => setIle(null)} className="w-[52px] h-[52px] rounded-full bg-white shadow-[0_4px_0_#F1DFA0] text-[24px]">
            ←
          </button>
          <h1 className="titre text-[26px] text-encre">My diploma</h1>
          <span className="w-[52px]" />
        </div>
        <article data-diplome={ile.cle} className="w-full bg-white rounded-[26px] p-3 shadow-[0_8px_0_#F1DFA0] print:shadow-none print:rounded-none">
          <div className="rounded-[18px] border-[6px] border-double px-4 py-6 flex flex-col items-center gap-3 text-center" style={{ borderColor: ile.couleur }}>
            <p className="titre text-[17px] tracking-[0.2em] text-[#8A6A00]">MY LITTLE ENGLISH WORLD</p>
            <h2 className="titre text-[44px] leading-none text-encre">Diploma</h2>
            <p className="text-[16px] font-bold text-[#3D5A78]">{tr("Ce diplôme est décerné à")}</p>
            <p className="titre text-[46px] leading-none" style={{ color: ile.couleur }}>{profil.prenom}</p>
            <CompagnonHabille animal={compagnon.animal} couleur={hexDe(compagnon.couleur)} taille={120} accessoires={accessoiresPortes(progres)} />
            <p className="text-[17px] font-bold text-encre">
              {tr("pour avoir terminé l'île")} <span className="titre text-[22px]">{ile.emoji} {ile.titreEn}</span>
            </p>
            <p className="titre text-[20px] text-encre">
              {mots} words · {etoiles} ⭐
            </p>
            <p className="text-[14px] text-[#3D5A78]">Le {date}</p>
            <p className="titre text-[26px] text-feuille">Well done!</p>
          </div>
        </article>
        {peutImprimer ? (
          <button type="button" onClick={() => window.print()} className="titre h-[60px] px-8 rounded-full bg-[#3B82F6] shadow-[0_6px_0_#2563C7] text-white text-[22px] print:hidden">
            🖨️ Imprimer
          </button>
        ) : (
          <p className="text-[15px] font-bold text-[#8A6A00] text-center print:hidden">{tr("Pour l'imprimer ou l'envoyer à la famille : fais une capture d'écran.")}</p>
        )}
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FFF6D6] flex flex-col items-center px-5 pt-5 pb-8 gap-4 max-w-[520px] mx-auto w-full" data-ecran="diplomes">
      <div className="self-stretch flex items-center justify-between">
        <BoutonRetour vers={`/album/${enfant}/`} />
        <h1 className="titre text-[28px] text-encre">My diplomas</h1>
        <span className="titre h-[52px] px-4 rounded-full bg-white shadow-[0_4px_0_#F1DFA0] text-[19px] text-encre flex items-center" data-nombre={terminees.length}>
          🎓 {terminees.length}
        </span>
      </div>
      {terminees.length === 0 && <p className="text-[17px] font-bold text-[#8A6A00] text-center mt-6">{tr("Termine toutes les leçons d'une île pour gagner ton premier diplôme !")}</p>}
      <div className="grid grid-cols-2 gap-4 w-full">
        {terminees.map((i) => (
          <button key={i.cle} type="button" data-ile={i.cle} onClick={() => setIle(i)} className="h-[130px] rounded-[28px] bg-white flex flex-col items-center justify-center gap-1 border-4 shadow-[0_6px_0_#F1DFA0] active:translate-y-1" style={{ borderColor: i.couleur }}>
            <span className="text-[40px] leading-none">{i.emoji}</span>
            <span className="titre text-[19px] leading-tight text-encre text-center px-1">{i.titreEn}</span>
            <span className="text-[13px] font-bold text-[#8A6A00]">🎓 Diploma</span>
          </button>
        ))}
      </div>
    </main>
  );
}
