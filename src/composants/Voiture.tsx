"use client";
/**
 * Voiture.tsx — « Car mode » : écouter sans regarder l'écran (ADR-030, idée 7).
 *
 * Une fois lancé, le mode enchaîne tout seul, en boucle :
 *   MOTS_PAR_SERIE mots (le mot en français, puis deux fois en anglais, avec un silence pour répéter),
 *   puis une chanson enregistrée entière, puis de nouveaux mots…
 * Les mots sont ceux que l'enfant a APPRIS (ou ceux des deux premières îles s'il débute). Un seul gros bouton
 * (lecture / pause) et un bouton « suivant » : utilisable sans regarder. L'écran est gardé allumé quand
 * l'appareil le permet (`wakeLock`) ; s'il s'éteint, Android peut couper la voix : c'est noté à l'écran.
 * TECHNIQUE : même principe que LecteurSynthese — un numéro de « tour » ; toute lecture plus ancienne s'arrête
 * d'elle-même quand on met en pause, qu'on passe au suivant ou qu'on quitte l'écran.
 */
import { useTr } from "@/donnees/useTr";
import { langueFamille } from "@/metier/langue";
import { useEffect, useRef, useState } from "react";
import { BoutonRetour } from "@/composants/BoutonRetour";
import { EnfantInconnu } from "@/composants/EnfantInconnu";
import { HISTOIRES } from "@/contenus/histoires";
import type { Mot } from "@/contenus/vocabulaire";
import { lireProgres } from "@/donnees/stockage";
import { useProfil } from "@/donnees/useFamille";
import { melanger } from "@/metier/jeu";
import { motsPourDuo } from "@/metier/jeux";
import { arreter, direSuite } from "@/metier/voix";

export const MOTS_PAR_SERIE = 8;
const attendre = (ms: number) => new Promise((r) => setTimeout(r, ms));
const CHANSONS = HISTOIRES.filter((h) => h.sorte === "comptine" && h.audio);

export function Voiture({ enfant }: { enfant: string }) {
  const tr = useTr(); // textes dans la langue de la famille (useTr.ts)
  const profil = useProfil(enfant);
  const [enLecture, setEnLecture] = useState(false);
  const [etape, setEtape] = useState(0); // avance d'un cran à chaque mot ou chanson terminé
  const [affiche, setAffiche] = useState<{ titre: string; sous: string } | null>(null);
  const mots = useRef<Mot[]>([]);
  const chansons = useRef(melanger(CHANSONS));
  const tour = useRef(0);
  const audio = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    mots.current = melanger(motsPourDuo(lireProgres(enfant)));
  }, [enfant]);

  // Garde l'écran allumé pendant la lecture, quand l'appareil le permet.
  useEffect(() => {
    if (!enLecture) return;
    let verrou: { release: () => Promise<void> } | null = null;
    const nav = navigator as Navigator & { wakeLock?: { request: (t: "screen") => Promise<{ release: () => Promise<void> }> } };
    nav.wakeLock?.request("screen").then((v) => (verrou = v)).catch(() => {});
    return () => void verrou?.release().catch(() => {});
  }, [enLecture]);

  useEffect(() => {
    const moi = ++tour.current;
    const encore = () => moi === tour.current;
    if (!enLecture || mots.current.length === 0) return;
    void (async () => {
      await attendre(300);
      if (!encore()) return;
      const rang = etape % (MOTS_PAR_SERIE + 1);
      if (rang === MOTS_PAR_SERIE && chansons.current.length) {
        // Une chanson entière, puis on continue.
        const c = chansons.current[Math.floor(etape / (MOTS_PAR_SERIE + 1)) % chansons.current.length];
        setAffiche({ titre: `🎵 ${c.titreEn}`, sous: c.titreFr });
        const a = new Audio(`${process.env.NEXT_PUBLIC_BASE ?? ""}${c.audio!.fichier}`);
        audio.current = a;
        await new Promise<void>((fini) => {
          a.onended = () => fini();
          a.onerror = () => fini();
          a.play().catch(() => fini());
        });
      } else {
        const m = mots.current[(etape - Math.floor(etape / (MOTS_PAR_SERIE + 1))) % mots.current.length];
        const fr = m.fr.replace(/\s*\(.*\)/, "");
        setAffiche({ titre: m.en, sous: fr });
        await direSuite([langueFamille() === "es" && m.es ? [m.es.replace(/\s*\(.*\)/, ""), "es"] : [fr, "fr"], [m.en, "en"]]);
        if (!encore()) return;
        await attendre(1800); // le temps de répéter
        if (!encore()) return;
        await direSuite([[m.en, "en"]], 0.6);
        if (!encore()) return;
        await attendre(1200);
      }
      if (encore()) setEtape((x) => x + 1);
    })();
    return () => {
      tour.current += 1;
      audio.current?.pause();
      audio.current = null;
      void arreter();
    };
  }, [enLecture, etape]);

  if (profil === undefined) return <main className="min-h-screen bg-[#123A63]" />;
  if (profil === null) return <EnfantInconnu />;
  return (
    <main className="min-h-screen bg-[#123A63] text-white flex flex-col items-center px-5 pt-5 pb-8 gap-6 max-w-[520px] mx-auto w-full" data-ecran="voiture" data-etape={etape}>
      <div className="self-stretch flex items-center justify-between">
        <BoutonRetour vers={`/histoires/${enfant}/`} />
        <h1 className="titre text-[28px]">🚗 Car mode</h1>
        <span className="w-[52px]" />
      </div>
      <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center min-h-[180px]">
        {affiche ? (
          <>
            <p className="titre text-[52px] leading-none" data-titre>{affiche.titre}</p>
            <p className="text-[22px] font-bold opacity-80">{affiche.sous}</p>
          </>
        ) : (
          <p className="text-[19px] font-bold opacity-90">{tr("Touche le gros bouton, puis pose le téléphone : les mots et les chansons s'enchaînent tout seuls. Écoute et répète !")}</p>
        )}
      </div>
      <button type="button" onClick={() => setEnLecture(!enLecture)} aria-label={enLecture ? "Pause" : "Lecture"} className={`titre w-[190px] h-[190px] rounded-full text-[72px] active:translate-y-1 ${enLecture ? "bg-[#F08A3C] shadow-[0_10px_0_#B85F1C]" : "bg-feuille shadow-[0_10px_0_#1C6646]"}`}>
        {enLecture ? "⏸" : "▶"}
      </button>
      <button type="button" onClick={() => setEtape(etape + 1)} disabled={!enLecture} className="titre h-[64px] px-10 rounded-full bg-white/15 text-[22px] disabled:opacity-40">
        Next ⏭
      </button>
      <p className="text-[13px] opacity-70 text-center">{tr("Si l'écran s'éteint, le téléphone peut couper le son : laisse-le allumé, ou branché sur son support.")}</p>
    </main>
  );
}
