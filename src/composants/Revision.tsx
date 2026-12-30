"use client";
/**
 * Revision.tsx — « Training » : l'ENTRAÎNEMENT LIBRE (ADR-041, 30/12/2026, demande de Mario : « l'entraînement sans avoir
 * à refaire les leçons »). Adresse inchangée : /revision/<enfant>/ (c'était « Play again », un seul jeu sur les mots).
 *
 * L'enfant choisit ce qu'il veut travailler parmi les cinq matières du parcours (mots, petites phrases, parler, lire,
 * grammaire) ; une matière est grisée tant qu'il n'a rien fait dans ce niveau. Une partie = 8 questions prises dans ce
 * qu'il a DÉJÀ VU, en commençant par ce qu'il a le plus raté (metier/entrainement.ts). Rien à débloquer, rien à perdre.
 * À la fin : 1 à 3 étoiles bonus pour la maison du compagnon, comme un mini-jeu ; les réussites et les ratés mettent
 * à jour les statistiques par mot (c'est ce qui fait revenir les mots difficiles). Aucune leçon n'est notée.
 */
import { useTr } from "@/donnees/useTr";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BoutonRetour } from "@/composants/BoutonRetour";
import { Bravo } from "@/composants/Bravo";
import { EnfantInconnu } from "@/composants/EnfantInconnu";
import { Manches } from "@/composants/Manches";
import type { Niveau } from "@/donnees/enfants";
import { ajouterBonus, enregistrerPartie, lireCompagnon, lireProgres, lireReglagesEnfant, type Progres } from "@/donnees/stockage";
import { useProfil } from "@/donnees/useFamille";
import type { ChoixCompagnon } from "@/metier/compagnons";
import { modeConsigne, morceauxConsigne, sousTitre } from "@/metier/consignes";
import { MATIERES, assezDeMatiere, manches, type Manche } from "@/metier/entrainement";
import { etoilesPour } from "@/metier/jeu";
import { direSuite } from "@/metier/voix";

/** Questions d'une partie d'entraînement. */
export const QUESTIONS_ENTRAINEMENT = 8;
const COULEURS = ["#26875C", "#7E57C2", "#EC407A", "#F08A3C", "#3B82F6"];
const OMBRES = ["#1C6646", "#4E3496", "#B02A59", "#B85F1C", "#1E55B3"];

export function Revision({ enfant }: { enfant: string }) {
  const tr = useTr(); // textes dans la langue de la famille (useTr.ts)
  const profil = useProfil(enfant);
  const [progres, setProgres] = useState<Progres | null>(null);
  const [compagnon, setCompagnon] = useState<ChoixCompagnon | null>(null);
  const [reglage, setReglage] = useState<Niveau>("petit");
  const [partie, setPartie] = useState<{ niveau: number; manches: Manche[]; n: number } | null>(null);
  const [fin, setFin] = useState<number | null>(null);
  useEffect(() => {
    setProgres(lireProgres(enfant));
    setCompagnon(lireCompagnon(enfant));
    setReglage(lireReglagesEnfant(enfant).niveau);
  }, [enfant, fin]);
  useEffect(() => {
    const t = setTimeout(() => direSuite(morceauxConsigne("entrainement", modeConsigne(lireProgres(enfant)))), 400);
    return () => clearTimeout(t);
  }, [enfant]);
  if (profil === undefined || !progres) return <main className="min-h-screen bg-[#FFF6D6]" />;
  if (profil === null) return <EnfantInconnu />;
  const mode = modeConsigne(progres);
  const carte = `/carte/${enfant}/`;
  const lancer = (niveau: number) => {
    const p = lireProgres(enfant);
    setFin(null);
    setPartie({ niveau, manches: manches(niveau, p.lecons, p.mots, reglage, QUESTIONS_ENTRAINEMENT, "rates"), n: (partie?.n ?? 0) + 1 });
  };
  const rien = MATIERES.every((m) => !assezDeMatiere(m.niveau, progres.lecons));
  const matiere = partie ? MATIERES[partie.niveau - 1] : null;

  return (
    <main className="min-h-screen bg-[#FFF6D6] flex flex-col items-center px-5 pt-5 pb-8 gap-5 max-w-[520px] mx-auto w-full" data-entrainement={partie ? partie.niveau : "menu"}>
      <div className="self-stretch flex items-center justify-between">
        {partie ? (
          <button type="button" aria-label="Retour" onClick={() => { setPartie(null); setFin(null); }} className="w-[52px] h-[52px] rounded-full bg-white text-encre text-[26px] titre shadow-[0_4px_0_#F1DFA0] active:translate-y-1">‹</button>
        ) : (
          <BoutonRetour vers={carte} />
        )}
        <span className="titre text-[24px] text-[#8A6A00]">💪 {matiere ? matiere.en : "Training"}</span>
        <span className="w-[52px]" />
      </div>

      {!partie && (
        <>
          {mode !== "en" && <p className="text-[16px] font-bold text-[#8A6A00] text-center -mt-2">{sousTitre("entrainement", mode)}</p>}
          {rien && (
            <p className="text-[18px] text-center">
              {tr("Fais d'abord une leçon !")} <Link href={carte} className="underline">{tr("Retour à la carte")}</Link>
            </p>
          )}
          <div className="grid grid-cols-2 gap-3 w-full">
            {MATIERES.map((m, i) => {
              const pret = assezDeMatiere(m.niveau, progres.lecons);
              return (
                <button key={m.niveau} type="button" disabled={!pret} data-matiere={m.niveau} data-pret={pret} onClick={() => lancer(m.niveau)} aria-label={`${tr.langue === "es" ? m.es : m.fr}${pret ? "" : ", pas encore ouvert"}`}
                  className={`titre h-[112px] rounded-[26px] text-white flex flex-col items-center justify-center gap-1 active:translate-y-1 ${pret ? "" : "opacity-40"} ${i === 4 ? "col-span-2" : ""}`} style={{ background: COULEURS[i], boxShadow: `0 7px 0 ${OMBRES[i]}` }}>
                  <span className="text-[34px] leading-none">{pret ? m.emoji : "🔒"}</span>
                  <span className="text-[21px] leading-none">{m.en}</span>
                  {mode !== "en" && <span className="text-[13px] font-bold leading-tight opacity-90 px-2 text-center">{tr.langue === "es" ? m.es : m.fr}</span>}
                </button>
              );
            })}
          </div>
          {mode !== "en" && !rien && <p className="text-[14px] font-bold text-[#8A6A00] text-center">{tr("Les questions viennent des leçons que tu as déjà faites. Ce que tu as raté revient en premier.")}</p>}
        </>
      )}

      {partie && fin === null && (
        <Manches
          key={partie.n}
          manches={partie.manches}
          niveau={reglage}
          mode={mode}
          onFin={({ resultats, erreurs }) => {
            const etoiles = etoilesPour(erreurs);
            if (resultats.length) enregistrerPartie(enfant, resultats);
            ajouterBonus(enfant, etoiles);
            setFin(etoiles);
          }}
        />
      )}
      {partie && fin !== null && compagnon && <Bravo etoiles={fin} mode={mode} compagnon={compagnon} enfant={enfant} carte={carte} retour="Map" message={tr("+ {0} ⭐ pour la maison de ton ami !", fin)} rejouer={() => lancer(partie.niveau)} />}
    </main>
  );
}
