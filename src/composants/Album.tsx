"use client";
/**
 * Album.tsx — « My stickers » : l'album d'autocollants (ADR-027). Chaque mot d'une leçon réussie devient un
 * autocollant, rangé par île ; les mots pas encore appris sont des cases « ? ». Toucher un autocollant dit le mot.
 * Un mot réussi au moins 3 fois dans les jeux porte une étoile dorée (autocollant « brillant »).
 * Rien n'est enregistré ici : l'album est calculé à partir des progrès.
 */
import { useTr } from "@/donnees/useTr";
import { morceauTraduit } from "@/metier/langue";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ilesTerminees } from "@/composants/Diplome";
import { BoutonRetour } from "@/composants/BoutonRetour";
import { EnfantInconnu } from "@/composants/EnfantInconnu";
import { ImageMot } from "@/composants/ImageMot";
import { ILES, TOUS_LES_MOTS, type Mot } from "@/contenus/vocabulaire";
import { lireMesMots, lireProgres, lireReglagesCommuns, type MonMot, type Progres } from "@/donnees/stockage";
import { useProfil } from "@/donnees/useFamille";
import { modeConsigne, morceauxConsigne } from "@/metier/consignes";
import { direSuite } from "@/metier/voix";

export const SEUIL_BRILLANT = 3;

export function Album({ enfant }: { enfant: string }) {
  const tr = useTr(); // textes dans la langue de la famille (useTr.ts)
  const profil = useProfil(enfant);
  const [progres, setProgres] = useState<Progres | null>(null);
  const [mesMots, setMesMots] = useState<MonMot[]>([]);
  const [direFr, setDireFr] = useState(true);
  useEffect(() => {
    const p = lireProgres(enfant);
    setProgres(p);
    setMesMots(lireMesMots());
    setDireFr(lireReglagesCommuns().direFrancais);
    const t = setTimeout(() => direSuite(morceauxConsigne("album", modeConsigne(p))), 400);
    return () => clearTimeout(t);
  }, [enfant]);
  if (profil === undefined || !progres) return <main className="min-h-screen bg-lilas" />;
  if (profil === null) return <EnfantInconnu />;

  const appris = (id: string) => (progres.lecons[id] ?? 0) > 0;
  const nombre = ILES.flatMap((i) => i.lecons).filter((l) => appris(l.id)).reduce((n, l) => n + l.mots.length, 0);
  const direMot = (m: { en: string; fr: string; es?: string }) => direSuite(direFr ? [morceauTraduit(m), [m.en, "en"]] : [[m.en, "en"]]);
  const vignette = (m: Mot, connu: boolean, cle: string) =>
    connu ? (
      <button key={cle} type="button" data-autocollant={m.en} aria-label={m.fr} onClick={() => direMot(m)} className="relative h-[92px] rounded-[18px] bg-white flex flex-col items-center justify-center gap-0.5 shadow-[0_4px_0_#DCCFF5] active:translate-y-1">
        <ImageMot en={m.en} cat={m.cat} photo={m.photo} taille={52} />
        <span className="text-[11px] font-extrabold text-encre leading-none text-center px-0.5 max-w-full truncate">{m.en}</span>
        {(progres.mots[m.en]?.ok ?? 0) >= SEUIL_BRILLANT && <span aria-label="brillant" className="absolute -top-1.5 -right-1.5 text-[18px]">🌟</span>}
      </button>
    ) : (
      <span key={cle} aria-label="Autocollant à gagner" className="h-[92px] rounded-[18px] border-[3px] border-dashed border-[#C9B8EE] flex items-center justify-center titre text-[30px] text-[#C9B8EE]">
        ?
      </span>
    );

  return (
    <main className="min-h-screen bg-lilas flex flex-col items-center px-4 pt-5 pb-10 gap-4 max-w-[520px] mx-auto w-full">
      <div className="self-stretch flex items-center justify-between">
        <BoutonRetour vers={`/carte/${enfant}/`} />
        <h1 className="titre text-[30px] text-[#2E1A5C]">My stickers</h1>
        <span className="titre h-[52px] px-3 rounded-full bg-white shadow-[0_4px_0_#DCCFF5] text-[17px] text-[#5B3A9E] flex items-center" data-total={nombre}>
          {nombre} / {TOUS_LES_MOTS.length}
        </span>
      </div>
      {ilesTerminees(progres).length > 0 && (
        <Link href={`/diplome/${enfant}/`} className="titre self-stretch h-[60px] rounded-full bg-[#F5C842] shadow-[0_6px_0_#C9A227] text-encre text-[21px] flex items-center justify-center gap-2 active:translate-y-1">
          🎓 My diplomas ({ilesTerminees(progres).length})
        </Link>
      )}
      {nombre === 0 && <p className="text-[16px] font-bold text-[#5B3A9E] text-center">{tr("Ton album est vide. Fais une leçon pour gagner tes premiers autocollants !")}</p>}
      {mesMots.length > 0 && (
        <section className="self-stretch bg-white/70 rounded-[26px] p-3 flex flex-col gap-2">
          <h2 className="titre text-[20px] text-[#2E1A5C]">📸 My family words</h2>
          <div className="grid grid-cols-4 gap-2">{mesMots.map((m) => vignette({ en: m.en, fr: m.fr, cat: "", photo: m.photo }, true, m.id))}</div>
        </section>
      )}
      {ILES.map((ile) => {
        const faits = ile.lecons.filter((l) => appris(l.id)).reduce((n, l) => n + l.mots.length, 0);
        const total = ile.lecons.reduce((n, l) => n + l.mots.length, 0);
        return (
          <section key={ile.cle} className="self-stretch bg-white/70 rounded-[26px] p-3 flex flex-col gap-2">
            <h2 className="titre text-[20px] text-[#2E1A5C] flex items-center justify-between">
              <span>
                {ile.emoji} {ile.titreEn}
              </span>
              <span className="text-[15px] text-[#5B3A9E]">
                {faits} / {total} {faits === total && "🏆"}
              </span>
            </h2>
            <div className="grid grid-cols-4 gap-2">{ile.lecons.flatMap((l) => l.mots.map((m) => vignette(m, appris(l.id), `${l.id}-${m.en}`)))}</div>
          </section>
        );
      })}
    </main>
  );
}
