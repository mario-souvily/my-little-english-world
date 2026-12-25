"use client";
/**
 * Carte.tsx — « Where to? » : les îles (catégories) et leurs leçons.
 * Une leçon s'ouvre quand la précédente a au moins une étoile (vocabulaire.ts, estOuverte) :
 * l'enfant avance du plus facile au plus difficile. Les leçons faites peuvent être refaites.
 * La prochaine leçon à faire est mise en avant et la carte défile jusqu'à elle.
 */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BoutonRetour } from "@/composants/BoutonRetour";
import { CompagnonHabille } from "@/composants/CompagnonHabille";
import { ILES, LECONS, estOuverte, prochaineLecon } from "@/contenus/vocabulaire";
import { lireCompagnon, lireProgres, surChangement, type Progres } from "@/donnees/stockage";
import { hexDe, type ChoixCompagnon } from "@/metier/compagnons";
import { modeConsigne, morceauxConsigne, sousTitre } from "@/metier/consignes";
import { accessoiresPortes, solde } from "@/metier/recompenses";
import { dire, direSuite } from "@/metier/voix";

export function Carte({ enfant }: { enfant: string }) {
  const [progres, setProgres] = useState<Progres | null>(null);
  const [compagnon, setCompagnon] = useState<ChoixCompagnon | null>(null);
  const cible = useRef<HTMLAnchorElement | null>(null);
  useEffect(() => {
    const lire = () => {
      setProgres(lireProgres(enfant));
      setCompagnon(lireCompagnon(enfant));
    };
    lire();
    return surChangement(lire);
  }, [enfant]);
  useEffect(() => {
    if (progres) cible.current?.scrollIntoView({ block: "center" });
  }, [progres]);
  const dejaDit = useRef(false);
  useEffect(() => {
    if (!progres || dejaDit.current) return;
    dejaDit.current = true; // la consigne n'est dite qu'à l'arrivée sur la carte, pas à chaque mise à jour
    const t = setTimeout(() => direSuite(morceauxConsigne("carte", modeConsigne(progres))), 500);
    return () => clearTimeout(t);
  }, [progres]);

  if (!progres) return <main className="min-h-screen bg-[#BFE6F5]" />;
  const prochaine = prochaineLecon(progres.lecons);
  const st = sousTitre("carte", modeConsigne(progres));
  const motsAppris = LECONS.filter((l) => progres.lecons[l.id]).reduce((n, l) => n + l.mots.length, 0);

  return (
    <main className="min-h-screen bg-[#BFE6F5] flex flex-col items-center px-4 pt-5 pb-10 gap-4 max-w-[520px] mx-auto w-full">
      <div className="self-stretch flex items-center justify-between sticky top-[env(safe-area-inset-top)] z-10 bg-[#BFE6F5]/90 py-2">
        <BoutonRetour vers={`/enfant/${enfant}/`} />
        <h1 className="titre text-[32px] text-encre">Where to?</h1>
        <Link href={`/compagnon/${enfant}/`} aria-label="Changer de compagnon" className="w-[56px] h-[56px] rounded-full bg-white flex items-center justify-center shadow-[0_4px_0_#9ACFE3]">
          {compagnon && <CompagnonHabille animal={compagnon.animal} couleur={hexDe(compagnon.couleur)} taille={46} accessoires={accessoiresPortes(progres)} />}
        </Link>
      </div>

      {st && <p className="text-[16px] font-bold text-[#1F4E6B] -mt-2 text-center">{st}</p>}
      {/* Les six « coins » de l'enfant (ADR-027, ADR-030) : histoires, jeux, chasse au trésor, maison, album, défis. */}
      <div className="grid grid-cols-3 gap-2 self-stretch">
        {(
          [
            [`/histoires/${enfant}/`, "📖", "Stories", "#7E57C2", "#4E3496"],
            [`/jeux/${enfant}/`, "🎮", "Games", "#F08A3C", "#B85F1C"],
            [`/chasse/${enfant}/`, "🔎", "Treasure hunt", "#E0A100", "#A87900"],
            [`/maison/${enfant}/`, "🏠", "My house", "#26875C", "#1C6646"],
            [`/album/${enfant}/`, "📒", "Stickers", "#EC407A", "#AD1457"],
            [`/defis/${enfant}/`, "🏅", "Challenges", "#3B82F6", "#2563C7"],
          ] as const
        ).map(([vers, emoji, nom, fond, ombre]) => (
          <Link key={vers} href={vers} className="titre h-[80px] rounded-[24px] text-white flex flex-col items-center justify-center gap-0.5 active:translate-y-1" style={{ background: fond, boxShadow: `0 6px 0 ${ombre}` }}>
            <span className="text-[28px] leading-none">{emoji}</span>
            <span className="text-[14px] leading-none">{nom}</span>
          </Link>
        ))}
      </div>
      <p className="titre text-[18px] text-[#1F4E6B] -mb-2" data-etoiles={solde(progres)}>
        ⭐ {solde(progres)} · {motsAppris} words
      </p>

      {ILES.map((ile) => {
        const ouverteIle = estOuverte(ile.lecons[0].id, progres.lecons);
        const faites = ile.lecons.filter((l) => progres.lecons[l.id]).length;
        return (
          <section key={ile.cle} className={`self-stretch rounded-[34px] p-4 flex flex-col gap-3 ${ouverteIle ? "bg-white shadow-[0_8px_0_#9ACFE3]" : "bg-white/55"}`}>
            <button type="button" onClick={() => ouverteIle && dire(ile.titreEn)} className="flex items-center gap-3 text-left">
              <span className="w-[64px] h-[64px] rounded-full flex items-center justify-center text-[34px] shrink-0" style={{ background: ouverteIle ? ile.couleur : "#D5DEE8" }}>
                {ouverteIle ? ile.emoji : "💤"}
              </span>
              <span className="flex flex-col">
                <span className="titre text-[26px] leading-tight text-encre">{ile.titreEn}</span>
                <span className="text-[15px] font-bold text-[#3D5A78]">
                  {ile.titreFr} · {faites}/{ile.lecons.length}
                </span>
              </span>
            </button>
            <div className="flex flex-wrap gap-3">
              {ile.lecons.map((l) => {
                const ouverte = estOuverte(l.id, progres.lecons);
                const etoiles = progres.lecons[l.id] ?? 0;
                const estProchaine = prochaine?.id === l.id;
                if (!ouverte)
                  return (
                    <span key={l.id} aria-label={`Leçon ${l.numero} fermée`} className="w-[74px] h-[74px] rounded-[22px] bg-[#E6ECF2] flex items-center justify-center text-[26px] opacity-70">
                      🔒
                    </span>
                  );
                return (
                  <Link
                    key={l.id}
                    ref={estProchaine ? cible : undefined}
                    href={`/lecon/${enfant}/${l.id}/`}
                    aria-label={`Leçon ${l.numero}${etoiles ? `, ${etoiles} étoiles` : ""}`}
                    className={`w-[74px] h-[74px] rounded-[22px] flex flex-col items-center justify-center text-white ${estProchaine ? "saute ring-4 ring-[#F5C842]" : ""}`}
                    style={{ background: ile.couleur, boxShadow: "0 5px 0 rgba(0,0,0,0.18)" }}
                  >
                    <span className="titre text-[28px] leading-none">{estProchaine ? "▶" : l.numero}</span>
                    <span className="text-[13px] leading-none mt-1">{etoiles ? "★".repeat(etoiles) : " "}</span>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}
      {!prochaine && <p className="titre text-[24px] text-encre text-center">You finished everything! 🎉</p>}
    </main>
  );
}
