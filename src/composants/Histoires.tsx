"use client";
/**
 * Histoires.tsx — Deux écrans (ADR-015) :
 * - ListeHistoires : « Stories and songs », toutes ouvertes dès le début (écouter vient avant savoir dire) ;
 * - LecteurHistoire : une page à la fois — images, air joué (comptines), texte dit, puis micro « Say it! »
 *   si la page a un mot à dire. L'enfant avance avec « Next → » ; rien n'est noté, c'est un moment de plaisir.
 */
import Link from "next/link";
import { useEffect, useState } from "react";
import { BoutonRetour } from "@/composants/BoutonRetour";
import { BoutonSon } from "@/composants/BoutonSon";
import { DireLeMot } from "@/composants/DireLeMot";
import { ImageMot } from "@/composants/ImageMot";
import { HISTOIRES, type Histoire, type PageHistoire } from "@/contenus/histoires";
import { lireProgres, lireReglagesCommuns } from "@/donnees/stockage";
import { modeConsigne, type ModeConsigne } from "@/metier/consignes";
import { jouerMelodie, sonFin } from "@/metier/sons";
import { arreter, direSuite } from "@/metier/voix";

export function ListeHistoires({ enfant }: { enfant: string }) {
  useEffect(() => {
    const t = setTimeout(() => direSuite([["Choisis une histoire ou une comptine.", "fr"], ["Stories and songs!", "en"]]), 400);
    return () => clearTimeout(t);
  }, []);
  const bloc = (sorte: Histoire["sorte"], titre: string, sous: string, fond: string) => (
    <section className="self-stretch bg-white rounded-[34px] p-4 flex flex-col gap-3 shadow-[0_8px_0_#E3C9F2]">
      <h2 className="titre text-[26px] text-[#2E1A5C] leading-tight">
        {titre} <span className="text-[15px] font-bold text-[#5B3A9E]">· {sous}</span>
      </h2>
      {HISTOIRES.filter((h) => h.sorte === sorte).map((h) => (
        <Link key={h.id} href={`/histoires/${enfant}/${h.id}/`} className="flex items-center gap-3 rounded-[24px] p-3 active:translate-y-1" style={{ background: fond }}>
          <span className="w-[60px] h-[60px] rounded-full bg-white flex items-center justify-center text-[34px] shrink-0">{h.emoji}</span>
          <span className="flex flex-col">
            <span className="titre text-[21px] leading-tight text-encre">{h.titreEn}</span>
            <span className="text-[15px] font-bold text-[#3D5A78]">{h.titreFr}</span>
          </span>
        </Link>
      ))}
    </section>
  );
  return (
    <main className="min-h-screen bg-lilas flex flex-col items-center px-4 pt-5 pb-10 gap-4 max-w-[520px] mx-auto w-full">
      <div className="self-stretch flex items-center gap-4">
        <BoutonRetour vers={`/carte/${enfant}/`} />
        <h1 className="titre text-[28px] text-[#2E1A5C]">Stories and songs</h1>
      </div>
      {bloc("histoire", "📖 Stories", "histoires", "#FFF1E2")}
      {bloc("comptine", "🎵 Songs", "comptines", "#EAF6FF")}
    </main>
  );
}

export function LecteurHistoire({ enfant, histoire }: { enfant: string; histoire: Histoire }) {
  const [i, setI] = useState(0);
  const [micro, setMicro] = useState(false);
  const [mode, setMode] = useState<ModeConsigne>("fr");
  const fin = i >= histoire.pages.length;
  const page: PageHistoire | null = fin ? null : histoire.pages[i];
  useEffect(() => {
    setMicro(lireReglagesCommuns().verifierPrononciation);
    setMode(modeConsigne(lireProgres(enfant)));
  }, [enfant]);

  // Lit une page : l'air d'abord (comptines), puis la voix. `annule` évite qu'une page quittée continue de parler.
  async function lire(p: PageHistoire, annule: () => boolean) {
    await arreter();
    if (p.notes) await jouerMelodie(p.notes);
    if (!annule()) await direSuite(p.morceaux, histoire.sorte === "comptine" ? 0.7 : 0.8);
  }
  useEffect(() => {
    let quitte = false;
    const t = setTimeout(() => {
      if (page) void lire(page, () => quitte);
      else {
        sonFin();
        void direSuite([["The end!", "en"], ["C'est fini ! Bravo !", "fr"]]);
      }
    }, 400);
    return () => {
      quitte = true;
      clearTimeout(t);
      void arreter();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- on relit seulement quand la page change
  }, [i]);

  const liste = `/histoires/${enfant}/`;
  return (
    <main className="min-h-screen bg-lilas flex flex-col items-center px-5 pt-5 pb-8 gap-5 max-w-[520px] mx-auto w-full">
      <div className="self-stretch flex items-center justify-between gap-3">
        <BoutonRetour vers={liste} />
        <span className="titre text-[19px] text-[#5B3A9E] text-center leading-tight">
          {histoire.emoji} {histoire.titreEn}
        </span>
        <span className="w-[52px]" />
      </div>
      {page && (
        <>
          <div className="flex gap-1.5 w-full">
            {histoire.pages.map((_, k) => (
              <span key={k} className={`h-3 flex-1 rounded-full ${k <= i ? "bg-[#7E57C2]" : "bg-[#DCCFF5]"}`} />
            ))}
          </div>
          <button type="button" aria-label="Réécouter" onClick={() => void lire(page, () => false)} className="w-full bg-white rounded-[40px] shadow-[0_10px_0_#DCCFF5] flex flex-col items-center gap-4 py-8 px-4">
            <span className="h-[150px] flex items-center justify-center gap-4">
              {page.images.map(([mot, cat]) => (
                <ImageMot key={mot + cat} en={mot} cat={cat} taille={page.images.length > 1 ? 120 : 150} />
              ))}
            </span>
            <span className="titre text-[26px] leading-tight text-encre text-center">{page.affiche}</span>
          </button>
          {micro && page.dire && <DireLeMot key={i} enfant={enfant} mot={page.dire} mode={mode} />}
          <div className="flex items-center gap-4 w-full">
            <BoutonSon taille={72} onClick={() => void lire(page, () => false)} etiquette="Réécouter" />
            <button type="button" onClick={() => setI(i + 1)} className="titre flex-1 h-[72px] rounded-full bg-feuille shadow-[0_7px_0_#1C6646] text-white text-[28px] active:translate-y-1 active:shadow-none">
              {i + 1 < histoire.pages.length ? "Next →" : "The end!"}
            </button>
          </div>
          {i > 0 && (
            <button type="button" onClick={() => setI(i - 1)} className="text-[16px] text-[#5B3A9E] underline">
              Revoir la page d&apos;avant
            </button>
          )}
        </>
      )}
      {fin && (
        <div className="flex flex-col items-center gap-5 w-full pt-10">
          <span className="text-[90px] saute">{histoire.emoji}</span>
          <h1 className="titre text-[44px] text-[#2E1A5C]">The end!</h1>
          <button type="button" onClick={() => setI(0)} className="titre w-full h-[68px] rounded-full bg-[#F08A3C] shadow-[0_6px_0_#B85F1C] text-white text-[26px]">
            Again!
          </button>
          <Link href={liste} className="titre w-full h-[68px] rounded-full bg-[#7E57C2] shadow-[0_6px_0_#4E3496] text-white text-[24px] flex items-center justify-center">
            More stories
          </Link>
        </div>
      )}
    </main>
  );
}
