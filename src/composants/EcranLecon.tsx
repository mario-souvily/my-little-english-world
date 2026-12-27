"use client";
/**
 * EcranLecon.tsx — Une leçon, en trois temps :
 *   1. Découverte : un mot à la fois (image, mot anglais, traduction), dit à voix haute
 *      (français puis anglais si le réglage « dire le français » est actif, sinon anglais seul) ;
 *      l'enfant répète à voix haute, sans micro (ADR-017 : la reconnaissance vocale ne comprend pas
 *      les voix de 4-6 ans) ;
 *   2. Jeu « Listen and find » (JeuEcoute) ;
 *   3. Bravo : étoiles, enregistrement des progrès, bouton vers la leçon suivante.
 * Les progrès ne sont enregistrés qu'à la fin du jeu : quitter en cours de route ne compte pas.
 */
import { useTr } from "@/donnees/useTr";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BoutonRetour } from "@/composants/BoutonRetour";
import { BoutonSon } from "@/composants/BoutonSon";
import { Bravo } from "@/composants/Bravo";
import { Compagnon } from "@/composants/Compagnon";
import { ImageMot } from "@/composants/ImageMot";
import { imageDe } from "@/contenus/images";
import { LECONS, ILES, ileDe, leconDe, type Mot } from "@/contenus/vocabulaire";
import { enregistrerPartie, leconsAujourdhui, lireCompagnon, lireProgres, lireReglagesCommuns, lireReglagesEnfant } from "@/donnees/stockage";
import { hexDe, type ChoixCompagnon } from "@/metier/compagnons";
import { etoilesPour, questionsLecon, type Question } from "@/metier/jeu";
import { modeConsigne, morceauxConsigne, type ModeConsigne, sousTitre } from "@/metier/consignes";
import { accessoiresPortes } from "@/metier/recompenses";
import { direSuite, type Langue } from "@/metier/voix";
import { etapeSuivante, lienEtape } from "@/contenus/parcours";
import { morceauTraduit, t } from "@/metier/langue";
import { useLangue } from "@/donnees/useLangue";
import { Enregistreur } from "@/composants/Enregistreur";
import { JeuEcoute } from "@/composants/JeuEcoute";

type Etape = { nom: "decouverte"; i: number } | { nom: "jeu"; questions: Question[] } | { nom: "bravo"; etoiles: number };

export function EcranLecon({ enfant, leconId }: { enfant: string; leconId: string }) {
  const tr = useTr(); // textes dans la langue de la famille (useTr.ts)
  const lecon = leconDe(leconId)!;
  const ile = ileDe(lecon.ile)!;
  const [etape, setEtape] = useState<Etape>({ nom: "decouverte", i: 0 });
  const [compagnon, setCompagnon] = useState<ChoixCompagnon | null>(null);
  const [direFr, setDireFr] = useState(true);
  const [mode, setMode] = useState<ModeConsigne>("fr");
  const langue = useLangue(); // « fr » au premier rendu, puis la langue de la famille (pas d'écart avec la page exportée)
  const file: Mot[] = lecon.mots;
  const [faitesAujourdhui, setFaitesAujourdhui] = useState(0);
  const [partie, setPartie] = useState(0); // change à chaque « Again! » pour repartir de zéro
  useEffect(() => {
    setCompagnon(lireCompagnon(enfant));
    setDireFr(lireReglagesCommuns().direFrancais);
    setMode(modeConsigne(lireProgres(enfant)));
  }, [enfant, lecon, partie]);

  useEffect(() => {
    // Fluidité : on charge d'avance les images de l'île (mots de la leçon + dessins du jeu), sinon elles
    // apparaissent avec un temps de retard au moment où l'enfant arrive sur le mot.
    const mots = ILES.find((x) => x.cle === lecon.ile)?.lecons.flatMap((l) => l.mots) ?? lecon.mots;
    for (const m of mots) {
      const img = imageDe(m.en, m.cat);
      if (img.type === "fichier") new Image().src = img.valeur;
    }
  }, [lecon]);

  const carte = `/carte/${enfant}/`;
  const indexLecon = LECONS.findIndex((l) => l.id === leconId);
  const suivante = etapeSuivante(leconId); // dans le même niveau (parcours.ts) : leçon de mots ou activité

  const mot: Mot | null = etape.nom === "decouverte" ? (file[etape.i] ?? null) : null;
  const avecGeste = ["verbes", "emotions", "corps"].includes(mot?.cat ?? ""); // on mime : le geste aide la mémoire
  const direMot = useMemo(() => (m: Mot) => direSuite(direFr ? [morceauTraduit(m), [m.en, "en"]] : [[m.en, "en"]]), [direFr]);
  useEffect(() => {
    if (!mot) return;
    // Premier mot : d'abord la consigne (« Écoute bien et répète le mot »), puis le mot ; au premier mot en
    // mode « fr », on explique aussi la flèche verte.
    const premier = etape.nom === "decouverte" && etape.i === 0;
    const t = setTimeout(() => {
      const motSeul: [string, Langue][] = direFr ? [morceauTraduit(mot), [mot.en, "en"]] : [[mot.en, "en"]];
      if (!premier) return void direSuite([...motSeul, ...(avecGeste ? morceauxConsigne("geste", mode) : [])]);
      const motDit: [string, Langue][] = direFr ? [morceauTraduit(mot), [mot.en, "en"]] : [[mot.en, "en"]];
      void direSuite([...morceauxConsigne("decouverte", mode), ...motDit, ...(avecGeste ? morceauxConsigne("geste", mode) : []), ...(mode === "fr" ? morceauxConsigne("suivant", mode) : [])]);
    }, 400);
    return () => clearTimeout(t);
  }, [mot, direMot, etape, mode, direFr, avecGeste]);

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
            <span className="titre leading-none text-encre text-center" style={{ fontSize: mot.en.length > 20 ? 28 : mot.en.length > 11 ? 36 : 52 }}>{mot.en}</span>
            <span className="text-[20px] text-[#8A4B14] font-bold text-center">{langue === "es" && mot.es ? mot.es : mot.fr}</span>
          </button>
          {avecGeste && mode !== "en" && <p className="text-[15px] font-bold text-[#8A4B14] -my-2">{sousTitre("geste", mode, langue)}</p>}
          <div className="flex items-center gap-3 w-full">
            {/* Précédent (demande de Mario, 25/12/2026 : « il y a Next mais pas précédent ») : grisé sur le premier mot. */}
            <button
              type="button"
              aria-label="Mot précédent"
              disabled={etape.i === 0}
              onClick={() => setEtape({ nom: "decouverte", i: etape.i - 1 })}
              className="titre w-[62px] h-[62px] shrink-0 rounded-full bg-[#F08A3C] shadow-[0_7px_0_#B85F1C] text-white text-[30px] active:translate-y-1 active:shadow-none disabled:opacity-30 disabled:shadow-none"
            >
              ←
            </button>
            <BoutonSon taille={62} onClick={() => direSuite([[mot.en, "en"]], 0.6)} etiquette="Écouter lentement" />
            {/* « Je m'enregistre et je m'écoute » (ADR-033) */}
            <Enregistreur modele={mot.en} taille={62} />
            <button
              type="button"
              onClick={() => (etape.i + 1 < file.length ? setEtape({ nom: "decouverte", i: etape.i + 1 }) : lancerJeu())}
              className="titre flex-1 h-[72px] rounded-full bg-feuille shadow-[0_7px_0_#1C6646] text-white text-[21px] whitespace-nowrap active:translate-y-1 active:shadow-none"
            >
              {etape.i + 1 < file.length ? "Next →" : "Let's play!"}
            </button>
          </div>
          {mode !== "en" && <p className="text-[15px] font-bold text-[#8A4B14] -mt-2">{etape.i + 1 < file.length ? t("Écoute, répète à voix haute, puis touche la flèche verte.", "Escucha, repite en voz alta y toca la flecha verde.", langue) : t("Touche « Let's play! » pour jouer.", "Toca «Let's play!» para jugar.", langue)}</p>}
        </>
      )}

      {etape.nom === "jeu" && (
        <JeuEcoute
          questions={etape.questions}
          ileCle={lecon.ile}
          mode={mode}
          onRetour={() => setEtape({ nom: "decouverte", i: file.length - 1 })}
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
          accessoires={accessoiresPortes(lireProgres(enfant))}
          mode={mode}
          carte={carte}
          suite={suivante ? lienEtape(enfant, suivante) : undefined}
          pause={faitesAujourdhui >= 3}
          message={!suivante ? tr("Bravo ! Tu as fini cette partie. Retourne sur la carte pour la suite.") : faitesAujourdhui >= 3 ? tr("Tu as bien travaillé ! C'est assez pour aujourd'hui. À demain !") : undefined}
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
