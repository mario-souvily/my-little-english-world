"use client";
/** Revision.tsx — « Play again » : un jeu « Listen and find » sur les mots déjà appris (les plus ratés d'abord). */
import { useTr } from "@/donnees/useTr";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BoutonRetour } from "@/composants/BoutonRetour";
import { accessoiresPortes } from "@/metier/recompenses";
import { Bravo } from "@/composants/Bravo";
import { JeuEcoute } from "@/composants/JeuEcoute";
import { LECONS } from "@/contenus/vocabulaire";
import { enregistrerPartie, lireCompagnon, lireProgres, lireReglagesEnfant } from "@/donnees/stockage";
import type { ChoixCompagnon } from "@/metier/compagnons";
import { etoilesPour, questionsRevision, type Question } from "@/metier/jeu";
import { modeConsigne, type ModeConsigne } from "@/metier/consignes";

export function Revision({ enfant }: { enfant: string }) {
  const tr = useTr(); // textes dans la langue de la famille (useTr.ts)
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [fin, setFin] = useState<number | null>(null);
  const [compagnon, setCompagnon] = useState<ChoixCompagnon | null>(null);
  const [partie, setPartie] = useState(0);
  const [mode, setMode] = useState<ModeConsigne>("fr");
  useEffect(() => {
    const p = lireProgres(enfant);
    const appris = LECONS.filter((l) => p.lecons[l.id]).flatMap((l) => l.mots);
    setQuestions(appris.length >= 4 ? questionsRevision(appris, p.mots, lireReglagesEnfant(enfant).niveau) : []);
    setCompagnon(lireCompagnon(enfant));
    setMode(modeConsigne(p));
    setFin(null);
  }, [enfant, partie]);
  const carte = `/carte/${enfant}/`;

  return (
    <main className="min-h-screen bg-[#FFF6D6] flex flex-col items-center px-5 pt-5 pb-8 gap-5 max-w-[520px] mx-auto w-full">
      <div className="self-stretch flex items-center justify-between">
        <BoutonRetour vers={`/jeux/${enfant}/`} />
        <span className="titre text-[22px] text-[#8A6A00]">🔁 Play again</span>
        <span className="w-[52px]" />
      </div>
      {questions && questions.length === 0 && (
        <p className="text-[18px] text-center">
          {tr("Fais d'abord une leçon !")} <Link href={carte} className="underline">{tr("Retour à la carte")}</Link>
        </p>
      )}
      {questions && questions.length > 0 && fin === null && (
        <JeuEcoute
          key={partie}
          questions={questions}
          ileCle={null}
          mode={mode}
          onFin={({ resultats, erreurs }) => {
            enregistrerPartie(enfant, resultats);
            setFin(etoilesPour(erreurs));
          }}
        />
      )}
      {fin !== null && compagnon && <Bravo etoiles={fin} mode={mode} compagnon={compagnon} accessoires={accessoiresPortes(lireProgres(enfant))} carte={`/jeux/${enfant}/`} retour="Games" rejouer={() => setPartie(partie + 1)} />}
    </main>
  );
}
