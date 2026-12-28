"use client";
/**
 * EcranActivite.tsx — Une étape des niveaux 3 et 4 (parcours.ts) : dialogue, premiers sons, tracé, épeler, lire,
 * construire une phrase. Même cadre que les leçons de mots (EcranLecon.tsx) : en-tête, activité, écran « Bravo »,
 * étoiles enregistrées dans Progres.lecons[<id>] et bouton vers l'étape suivante.
 * Les règles de chaque activité sont dans src/composants/activites/.
 */
import { useTr } from "@/donnees/useTr";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ActiviteDialogue } from "@/composants/activites/ActiviteDialogue";
import { ActiviteLecture } from "@/composants/activites/ActivitesLecture";
import { ActiviteGrammaire } from "@/composants/activites/ActiviteGrammaire";
import { ActiviteTracer } from "@/composants/activites/ActiviteTracer";
import type { ResultatActivite } from "@/composants/activites/commun";
import { BoutonRetour } from "@/composants/BoutonRetour";
import { Bravo } from "@/composants/Bravo";
import { Compagnon } from "@/composants/Compagnon";
import { activiteDe, etapeSuivante, groupeDeLEtape, lienEtape } from "@/contenus/parcours";
import type { Niveau } from "@/donnees/enfants";
import { enregistrerPartie, leconsAujourdhui, lireCompagnon, lireProgres, lireReglagesEnfant } from "@/donnees/stockage";
import { hexDe, type ChoixCompagnon } from "@/metier/compagnons";
import { modeConsigne, type ModeConsigne } from "@/metier/consignes";
import { etoilesPour } from "@/metier/jeu";
import { accessoiresPortes } from "@/metier/recompenses";

export function EcranActivite({ enfant, id }: { enfant: string; id: string }) {
  const tr = useTr(); // textes dans la langue de la famille (useTr.ts)
  const activite = activiteDe(id)!;
  const groupe = groupeDeLEtape(id)!;
  const [etoiles, setEtoiles] = useState<number | null>(null);
  const [compagnon, setCompagnon] = useState<ChoixCompagnon | null>(null);
  const [mode, setMode] = useState<ModeConsigne>("fr");
  const [niveau, setNiveau] = useState<Niveau | null>(null);
  const [faitesAujourdhui, setFaitesAujourdhui] = useState(0);
  const [partie, setPartie] = useState(0);
  useEffect(() => {
    setCompagnon(lireCompagnon(enfant));
    setMode(modeConsigne(lireProgres(enfant)));
    setNiveau(lireReglagesEnfant(enfant).niveau);
  }, [enfant, partie]);

  const carte = `/carte/${enfant}/`;
  const suivante = etapeSuivante(id);
  function fin({ resultats, erreurs }: ResultatActivite) {
    const n = etoilesPour(erreurs);
    enregistrerPartie(enfant, resultats, { id, etoiles: n });
    setFaitesAujourdhui(leconsAujourdhui(enfant));
    setEtoiles(n);
  }
  const commun = { niveau: niveau ?? "petit", mode, onFin: fin };

  return (
    <main className="min-h-screen bg-[#EAF6FF] flex flex-col items-center px-5 pt-5 pb-8 gap-5 max-w-[520px] mx-auto w-full" data-ecran-activite={activite.sorte}>
      <div className="self-stretch flex items-center justify-between gap-3">
        <BoutonRetour vers={carte} />
        <span className="titre text-[20px] text-[#1F4E6B] text-center">
          {groupe.emoji} {activite.dialogue?.titreEn ?? groupe.titreEn} {activite.dialogue ? "" : `· ${activite.numero}`}
        </span>
        <span className="w-[52px]">{compagnon && <Compagnon animal={compagnon.animal} couleur={hexDe(compagnon.couleur)} taille={52} />}</span>
      </div>
      {etoiles === null && niveau && (
        <div key={partie} className="w-full flex flex-col items-center">
          {activite.sorte === "dialogue" && activite.dialogue && <ActiviteDialogue dialogue={activite.dialogue} {...commun} />}
          {activite.sorte === "grammaire" && activite.exercices && <ActiviteGrammaire exercices={activite.exercices} {...commun} />}
          {activite.sorte === "tracer" && activite.lettres && <ActiviteTracer lettres={activite.lettres} {...commun} />}
          {(activite.sorte === "sons" || activite.sorte === "epeler" || activite.sorte === "lire" || activite.sorte === "phrase") && activite.mots && <ActiviteLecture sorte={activite.sorte} mots={activite.mots} {...commun} />}
        </div>
      )}
      {etoiles !== null && compagnon && (
        <Bravo
          etoiles={etoiles}
          compagnon={compagnon}
          accessoires={accessoiresPortes(lireProgres(enfant))}
          mode={mode}
          carte={carte}
          suite={suivante ? lienEtape(enfant, suivante) : undefined}
          pause={faitesAujourdhui >= 3}
          message={!suivante ? tr("Bravo ! Tu as fini cette partie. Retourne sur la carte pour la suite.") : faitesAujourdhui >= 3 ? tr("Tu as bien travaillé ! C'est assez pour aujourd'hui. À demain !") : undefined}
          rejouer={() => { setPartie(partie + 1); setEtoiles(null); }}
        />
      )}
      {etoiles !== null && !compagnon && <Link href={carte}>Map</Link>}
    </main>
  );
}
