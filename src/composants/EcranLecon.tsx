"use client";
/**
 * EcranLecon.tsx — Une leçon, en trois temps :
 *   1. Découverte : un mot à la fois (image, mot anglais, traduction), dit à voix haute
 *      (français puis anglais si le réglage « dire le français » est actif, sinon anglais seul) ;
 *   2. Jeu « Listen and find » (JeuEcoute) ;
 *   3. Bravo : étoiles, enregistrement des progrès, bouton vers la leçon suivante.
 * Les progrès ne sont enregistrés qu'à la fin du jeu : quitter en cours de route ne compte pas.
 */
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BoutonRetour } from "@/composants/BoutonRetour";
import { BoutonSon } from "@/composants/BoutonSon";
import { Bravo } from "@/composants/Bravo";
import { Compagnon } from "@/composants/Compagnon";
import { ImageMot } from "@/composants/ImageMot";
import { LECONS, TOUS_LES_MOTS, ileDe, leconDe, type Mot } from "@/contenus/vocabulaire";
import { enregistrerPartie, leconsAujourdhui, lireCompagnon, lireProgres, lireReglagesCommuns, lireReglagesEnfant, motsARedire } from "@/donnees/stockage";
import { hexDe, type ChoixCompagnon } from "@/metier/compagnons";
import { etoilesPour, questionsLecon, type Question } from "@/metier/jeu";
import { modeConsigne, morceauxConsigne, type ModeConsigne } from "@/metier/consignes";
import { direSuite } from "@/metier/voix";
import { JeuEcoute } from "@/composants/JeuEcoute";
import { DireLeMot } from "@/composants/DireLeMot";

type Etape = { nom: "decouverte"; i: number } | { nom: "jeu"; questions: Question[] } | { nom: "bravo"; etoiles: number };

export function EcranLecon({ enfant, leconId }: { enfant: string; leconId: string }) {
  const lecon = leconDe(leconId)!;
  const ile = ileDe(lecon.ile)!;
  const [etape, setEtape] = useState<Etape>({ nom: "decouverte", i: 0 });
  const [compagnon, setCompagnon] = useState<ChoixCompagnon | null>(null);
  const [direFr, setDireFr] = useState(true);
  const [mode, setMode] = useState<ModeConsigne>("fr");
  const [micro, setMicro] = useState(false);
  // Mots de la découverte : ceux de la leçon, puis les mots « à redire » (ratés au micro avant, 2 au plus),
  // puis ceux abandonnés au micro pendant cette leçon (une fois chacun) : « on y reviendra plus tard ».
  const [file, setFile] = useState<Mot[]>(lecon.mots);
  const [faitesAujourdhui, setFaitesAujourdhui] = useState(0);
  const [partie, setPartie] = useState(0); // change à chaque « Again! » pour repartir de zéro
  useEffect(() => {
    setCompagnon(lireCompagnon(enfant));
    setDireFr(lireReglagesCommuns().direFrancais);
    setMicro(lireReglagesCommuns().verifierPrononciation);
    setMode(modeConsigne(lireProgres(enfant)));
    const m = lireReglagesCommuns().verifierPrononciation;
    const p = lireProgres(enfant);
    const appris = new Set(LECONS.filter((l) => p.lecons[l.id]).flatMap((l) => l.mots.map((x) => x.en)));
    const aRedire = m ? motsARedire(enfant).filter((en) => appris.has(en) && !lecon.mots.some((x) => x.en === en)).slice(0, 2) : [];
    setFile([...lecon.mots, ...aRedire.map((en) => TOUS_LES_MOTS.find((x) => x.en === en)!).filter(Boolean)]);
  }, [enfant, lecon, partie]);
  const revenir = (m: Mot) => setFile((f) => (f.filter((x) => x.en === m.en).length >= 2 ? f : [...f, m]));

  const carte = `/carte/${enfant}/`;
  const indexLecon = LECONS.findIndex((l) => l.id === leconId);
  const suivante = LECONS[indexLecon + 1];

  const mot: Mot | null = etape.nom === "decouverte" ? (file[etape.i] ?? null) : null;
  const estRetour = etape.nom === "decouverte" && etape.i >= lecon.mots.length; // mot qui revient
  const avecGeste = ["verbes", "emotions", "corps"].includes(mot?.cat ?? ""); // on mime : le geste aide la mémoire
  const direMot = useMemo(() => (m: Mot) => direSuite(direFr ? [[m.fr.replace(/\s*\(.*\)/, ""), "fr"], [m.en, "en"]] : [[m.en, "en"]]), [direFr]);
  useEffect(() => {
    if (!mot) return;
    // Premier mot : d'abord la consigne (« Écoute bien et répète le mot »), puis le mot ; au premier mot en
    // mode « fr », on explique aussi la flèche verte.
    const premier = etape.nom === "decouverte" && etape.i === 0;
    const t = setTimeout(() => {
      const motSeul: [string, "fr" | "en"][] = direFr ? [[mot.fr.replace(/\s*\(.*\)/, ""), "fr"], [mot.en, "en"]] : [[mot.en, "en"]];
      if (!premier) return void direSuite([...(estRetour ? morceauxConsigne("retour", mode) : []), ...motSeul, ...(avecGeste ? morceauxConsigne("geste", mode) : [])]);
      const motDit: [string, "fr" | "en"][] = direFr ? [[mot.fr.replace(/\s*\(.*\)/, ""), "fr"], [mot.en, "en"]] : [[mot.en, "en"]];
      void direSuite([...morceauxConsigne("decouverte", mode), ...motDit, ...(avecGeste ? morceauxConsigne("geste", mode) : []), ...(micro ? morceauxConsigne("micro", mode) : []), ...(mode === "fr" ? morceauxConsigne("suivant", mode) : [])]);
    }, 400);
    return () => clearTimeout(t);
  }, [mot, direMot, etape, mode, direFr, micro, estRetour, avecGeste]);

  function lancerJeu() {
    const p = lireProgres(enfant);
    const appris = LECONS.slice(0, Math.max(indexLecon, 0)).filter((l) => p.lecons[l.id]).flatMap((l) => l.mots);
    setEtape({ nom: "jeu", questions: questionsLecon(lecon, lireReglagesEnfant(enfant).niveau, appris) });
  }

  return (
    <main className="min-h-screen bg-[#FFF1E2] flex flex-col items-center px-5 pt-5 pb-8 gap-5 max-w-[520px] mx-auto w-full" key={partie}>
      <div className="self-stretch flex items-center justify-between gap-3">
        <BoutonRetour vers={carte} />
        <span className="titre text-[20px] text-[#8A4B14] text-center">
          {ile.emoji} {ile.titreEn} {ile.lecons.length > 1 ? `· ${lecon.numero}` : ""}
        </span>
        <span className="w-[52px]">{compagnon && <Compagnon animal={compagnon.animal} couleur={hexDe(compagnon.couleur)} taille={52} />}</span>
      </div>

      {etape.nom === "decouverte" && mot && (
        <>
          <div className="flex gap-1.5 w-full">
            {file.map((_, i) => (
              <span key={i} className={`h-3 flex-1 rounded-full ${i <= etape.i ? "bg-[#F08A3C]" : "bg-[#F6D2B2]"}`} />
            ))}
          </div>
          <button type="button" onClick={() => direMot(mot)} aria-label="Réécouter" className="w-full bg-white rounded-[40px] shadow-[0_10px_0_#F6D2B2] flex flex-col items-center gap-3 py-8 px-4">
            <span className="h-[170px] flex items-center justify-center">
              <ImageMot en={mot.en} cat={mot.cat} taille={170} />
            </span>
            <span className="titre text-[52px] leading-none text-encre text-center">{mot.en}</span>
            <span className="text-[20px] text-[#8A4B14] font-bold">{mot.fr}</span>
          </button>
          {estRetour && mode !== "en" && <p className="text-[15px] font-bold text-[#5B3A9E] -my-2">On réessaie ce mot !</p>}
          {avecGeste && mode !== "en" && <p className="text-[15px] font-bold text-[#8A4B14] -my-2">Fais le geste en disant le mot !</p>}
          {micro && <DireLeMot key={etape.i} enfant={enfant} mot={mot.en} mode={mode} onAbandon={() => revenir(mot)} />}
          <div className="flex items-center gap-4 w-full">
            <BoutonSon taille={72} onClick={() => direSuite([[mot.en, "en"]], 0.6)} etiquette="Écouter lentement" />
            <button
              type="button"
              onClick={() => (etape.i + 1 < file.length ? setEtape({ nom: "decouverte", i: etape.i + 1 }) : lancerJeu())}
              className="titre flex-1 h-[72px] rounded-full bg-feuille shadow-[0_7px_0_#1C6646] text-white text-[28px] active:translate-y-1 active:shadow-none"
            >
              {etape.i + 1 < file.length ? "Next →" : "Let's play!"}
            </button>
          </div>
          {mode !== "en" && <p className="text-[15px] font-bold text-[#8A4B14] -mt-2">{etape.i + 1 < file.length ? (micro ? "Écoute, dis le mot au micro, puis touche la flèche verte." : "Écoute, répète, puis touche la flèche verte.") : "Touche « Let's play! » pour jouer."}</p>}
          {etape.i > 0 && (
            <button type="button" onClick={() => setEtape({ nom: "decouverte", i: etape.i - 1 })} className="text-[16px] text-[#8A4B14] underline">
              Revoir le mot d&apos;avant
            </button>
          )}
        </>
      )}

      {etape.nom === "jeu" && (
        <JeuEcoute
          questions={etape.questions}
          ileCle={lecon.ile}
          mode={mode}
          onFin={({ resultats, erreurs }) => {
            const etoiles = etoilesPour(erreurs);
            enregistrerPartie(enfant, resultats, { id: lecon.id, etoiles });
            setFaitesAujourdhui(leconsAujourdhui(enfant));
            setEtape({ nom: "bravo", etoiles });
          }}
        />
      )}

      {etape.nom === "bravo" && compagnon && (
        <Bravo
          etoiles={etape.etoiles}
          compagnon={compagnon}
          mode={mode}
          carte={carte}
          suite={suivante ? `/lecon/${enfant}/${suivante.id}/` : undefined}
          pause={faitesAujourdhui >= 3}
          message={!suivante ? "Tu as fini toutes les leçons ! Bravo !" : faitesAujourdhui >= 3 ? "Tu as bien travaillé ! C'est assez pour aujourd'hui. À demain !" : undefined}
          rejouer={() => {
            setPartie(partie + 1);
            setEtape({ nom: "decouverte", i: 0 });
          }}
        />
      )}
      {etape.nom === "bravo" && !compagnon && <Link href={carte}>Map</Link>}
    </main>
  );
}
