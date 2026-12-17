"use client";
/**
 * Histoires.tsx — Deux écrans (ADR-015) :
 * - ListeHistoires : « Stories and songs », toutes ouvertes dès le début (écouter vient avant savoir dire) ;
 * - LecteurHistoire : lecture CONTINUE, comme un livre audio (ADR-018) : chaque page s'affiche pendant qu'on
 *   l'entend, puis la suivante arrive toute seule. Après une page avec une phrase à répéter (`dire`), un
 *   silence laisse l'enfant la redire (« À toi ! »), sans micro (ADR-017). Boutons : pause / reprendre,
 *   recommencer. Rien n'est noté : c'est un moment de plaisir.
 */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BoutonRetour } from "@/composants/BoutonRetour";
import { BoutonSon } from "@/composants/BoutonSon";
import { ImageMot } from "@/composants/ImageMot";
import { HISTOIRES, type Histoire, type PageHistoire } from "@/contenus/histoires";
import { lireProgres } from "@/donnees/stockage";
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

/** Silences entre les pages (ms) : assez pour souffler, et pour répéter quand la page le demande. */
const PAUSE_PAGE = 700;
const PAUSE_REPETER = 2600;
const PAUSE_LIGNE_COMPTINE = 250;

const attendre = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function LecteurHistoire({ enfant, histoire }: { enfant: string; histoire: Histoire }) {
  const [i, setI] = useState(0);
  const [enLecture, setEnLecture] = useState(true);
  const [aToi, setAToi] = useState(false);
  const [mode, setMode] = useState<ModeConsigne>("fr");
  const fin = i >= histoire.pages.length;
  const page: PageHistoire | null = fin ? null : histoire.pages[i];
  const tour = useRef(0); // numéro de lecture : une lecture plus ancienne (pause, retour) s'arrête d'elle-même
  useEffect(() => {
    setMode(modeConsigne(lireProgres(enfant)));
  }, [enfant]);

  // Lit la page i, puis passe toute seule à la suivante. Se relance quand la page ou l'état pause change.
  useEffect(() => {
    const moi = ++tour.current;
    const encore = () => moi === tour.current;
    setAToi(false);
    if (!enLecture) return;
    void (async () => {
      await attendre(350);
      if (!encore()) return;
      if (!page) {
        sonFin();
        await direSuite([["C'est fini ! Bravo !", "fr"], ["The end!", "en"]]);
        return;
      }
      if (page.notes) await jouerMelodie(page.notes);
      if (!encore()) return;
      await direSuite(page.morceaux, histoire.sorte === "comptine" ? 0.75 : 0.85);
      if (!encore()) return;
      if (page.dire) {
        setAToi(true);
        await attendre(PAUSE_REPETER);
      } else await attendre(histoire.sorte === "comptine" && !page.notes ? PAUSE_LIGNE_COMPTINE : PAUSE_PAGE);
      if (encore()) setI((x) => x + 1);
    })();
    return () => {
      tour.current += 1;
      void arreter();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- relancer seulement sur la page et la pause
  }, [i, enLecture]);

  const liste = `/histoires/${enfant}/`;
  const recommencer = () => {
    setI(0);
    setEnLecture(true);
  };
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
          <div className="w-full bg-white rounded-[40px] shadow-[0_10px_0_#DCCFF5] flex flex-col items-center gap-4 py-8 px-4">
            <span key={i} className="h-[150px] flex items-center justify-center gap-4 saute">
              {page.images.map(([mot, cat]) => (
                <ImageMot key={mot + cat} en={mot} cat={cat} taille={page.images.length > 2 ? 90 : page.images.length > 1 ? 120 : 150} />
              ))}
            </span>
            <span className="titre text-[26px] leading-tight text-encre text-center">{page.affiche}</span>
          </div>
          <p className={`titre text-[24px] text-[#5B3A9E] h-8 transition-opacity ${aToi ? "opacity-100 saute" : "opacity-0"}`}>
            {mode === "en" ? "Your turn!" : "À toi ! Répète !"}
          </p>
          <div className="flex items-center gap-4 w-full">
            <button type="button" aria-label="Recommencer" onClick={recommencer} className="w-[72px] h-[72px] rounded-full bg-white shadow-[0_6px_0_#DCCFF5] text-[32px] flex items-center justify-center active:translate-y-1">
              ⏮
            </button>
            <button
              type="button"
              onClick={() => setEnLecture(!enLecture)}
              className={`titre flex-1 h-[72px] rounded-full text-white text-[28px] active:translate-y-1 active:shadow-none ${enLecture ? "bg-[#7E57C2] shadow-[0_7px_0_#4B2F86]" : "bg-feuille shadow-[0_7px_0_#1C6646]"}`}
            >
              {enLecture ? "⏸ Pause" : "▶ Play"}
            </button>
          </div>
        </>
      )}
      {fin && (
        <div className="flex flex-col items-center gap-5 mt-6 w-full">
          <span className="text-[90px] saute">{histoire.emoji}</span>
          <h2 className="titre text-[44px] text-[#2E1A5C]">The end!</h2>
          <button type="button" onClick={recommencer} className="titre w-full h-[72px] rounded-full bg-feuille shadow-[0_7px_0_#1C6646] text-white text-[28px]">
            🔁 Again!
          </button>
          <Link href={liste} className="titre w-full h-[64px] rounded-full bg-white shadow-[0_6px_0_#DCCFF5] text-[#5B3A9E] text-[24px] flex items-center justify-center">
            📖 More stories
          </Link>
        </div>
      )}
    </main>
  );
}
