"use client";
/**
 * BilanNiveau.tsx — Le BILAN DE FIN DE NIVEAU de l'appli des petits (ADR-041, 30/12/2026, demande de Mario : « un bilan à
 * la fin de chaque niveau, 10 questions pour les petits, pour savoir si tu peux passer au suivant »).
 * Adresse : /bilan/<enfant>/<niveau>/. Règles d'ouverture : parcours.ts (bilanDisponible, niveauOuvert).
 *
 * TROIS ÉCRANS :
 *   1. l'annonce : « Level test », dix questions, il en faut sept ; un bouton « Start » (la voix l'explique) ;
 *   2. les questions : 10 questions tirées AU HASARD dans ce que l'enfant a fait de ce niveau (metier/entrainement.ts),
 *      jouées par les mêmes écrans que les leçons (Manches.tsx). Une réponse compte si elle est bonne DU PREMIER COUP ;
 *      l'enfant peut quand même réessayer pour avancer (on ne le laisse jamais bloqué sur une question) ;
 *   3. la fin : réussi (7 sur 10) → étoiles, coupe du niveau, niveau suivant ouvert ; sinon un message DOUX, sans note
 *      rouge ni « raté » : « Tu y es presque ! », avec deux boutons, s'entraîner ou réessayer tout de suite.
 * RÈGLES : un bilan non réussi n'enregistre AUCUNE étoile (c'est ce qui garde le niveau suivant fermé), mais ses
 * réponses mettent à jour les statistiques par mot : l'entraînement reposera ce qui a été raté. On peut repasser un
 * bilan autant de fois qu'on veut, y compris après l'avoir réussi (pour gagner la troisième étoile).
 * Si l'enfant a vu trop peu de choses pour dix questions, le bilan en pose moins et le seuil suit (7 sur 10 = 70 %).
 */
import { useTr } from "@/donnees/useTr";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BoutonRetour } from "@/composants/BoutonRetour";
import { BoutonSon } from "@/composants/BoutonSon";
import { Bravo } from "@/composants/Bravo";
import { CompagnonHabille } from "@/composants/CompagnonHabille";
import { EnfantInconnu } from "@/composants/EnfantInconnu";
import { Manches, type ResultatManches } from "@/composants/Manches";
import { NIVEAUX, QUESTIONS_BILAN, SEUIL_BILAN, bilanDisponible, bilanQuiOuvre, bilanReussi, etoilesDuBilan, idBilan, resteAvantBilan, seuilPour } from "@/contenus/parcours";
import type { Niveau } from "@/donnees/enfants";
import { enregistrerPartie, lireCompagnon, lireProgres, lireReglagesEnfant, type Progres } from "@/donnees/stockage";
import { useProfil } from "@/donnees/useFamille";
import { hexDe, type ChoixCompagnon } from "@/metier/compagnons";
import { modeConsigne, morceauxConsigne } from "@/metier/consignes";
import { manches, type Manche } from "@/metier/entrainement";
import { allureDe } from "@/metier/recompenses";
import { sonEssaieEncore } from "@/metier/sons";
import { direSuite } from "@/metier/voix";

export function BilanNiveau({ enfant, niveau }: { enfant: string; niveau: number }) {
  const tr = useTr(); // textes dans la langue de la famille (useTr.ts)
  const profil = useProfil(enfant);
  const [progres, setProgres] = useState<Progres | null>(null);
  const [compagnon, setCompagnon] = useState<ChoixCompagnon | null>(null);
  const [reglage, setReglage] = useState<{ niveau: Niveau; toutOuvert: boolean }>({ niveau: "petit", toutOuvert: false });
  const [partie, setPartie] = useState<{ manches: Manche[]; n: number } | null>(null);
  const [fin, setFin] = useState<{ bonnes: number; total: number; etoiles: number } | null>(null);
  useEffect(() => {
    setProgres(lireProgres(enfant));
    setCompagnon(lireCompagnon(enfant));
    const r = lireReglagesEnfant(enfant);
    setReglage({ niveau: r.niveau, toutOuvert: !!r.toutOuvert });
  }, [enfant, fin]);
  useEffect(() => {
    const t = setTimeout(() => direSuite(morceauxConsigne("bilan", modeConsigne(lireProgres(enfant)))), 400);
    return () => clearTimeout(t);
  }, [enfant]);
  if (profil === undefined || !progres || !compagnon) return <main className="min-h-screen bg-[#EAF6FF]" />;
  if (profil === null) return <EnfantInconnu />;

  const mode = modeConsigne(progres);
  const carte = `/carte/${enfant}/`;
  const info = NIVEAUX.find((x) => x.n === niveau)!;
  const titreFamille = tr.langue === "es" ? info.titreEs : info.titreFr;
  const disponible = bilanDisponible(niveau, progres.lecons, reglage.toutOuvert);
  const reussi = bilanReussi(niveau, progres.lecons);
  const ouvre = NIVEAUX.filter((x) => bilanQuiOuvre(x.n) === niveau);
  function commencer() {
    const p = lireProgres(enfant);
    setFin(null);
    setPartie({ manches: manches(niveau, p.lecons, p.mots, reglage.niveau, QUESTIONS_BILAN, "hasard"), n: (partie?.n ?? 0) + 1 });
  }
  function terminer({ resultats, bonnes, total }: ResultatManches) {
    const etoiles = etoilesDuBilan(bonnes, total);
    // Réussi : les étoiles du bilan sont notées comme celles d'une leçon. Pas réussi : seulement les statistiques par mot.
    if (etoiles > 0) enregistrerPartie(enfant, resultats, { id: idBilan(niveau), etoiles });
    else {
      if (resultats.length) enregistrerPartie(enfant, resultats);
      sonEssaieEncore();
      setTimeout(() => direSuite(morceauxConsigne("bilanRate", mode)), 600);
    }
    setFin({ bonnes, total, etoiles });
  }

  return (
    <main className="min-h-screen bg-[#EAF6FF] flex flex-col items-center px-5 pt-5 pb-8 gap-5 max-w-[520px] mx-auto w-full" data-bilan-niveau={niveau} data-etat={fin ? (fin.etoiles > 0 ? "reussi" : "presque") : partie ? "jeu" : "annonce"}>
      <div className="self-stretch flex items-center justify-between gap-3">
        <BoutonRetour vers={carte} />
        <span className="titre text-[20px] text-[#1F4E6B] text-center">🏁 Level test · {niveau}</span>
        <span className="w-[52px]" />
      </div>

      {!partie && (
        <div className="w-full bg-white rounded-[30px] shadow-[0_8px_0_#CFE3F5] px-5 py-6 flex flex-col items-center gap-4 text-center">
          <CompagnonHabille animal={compagnon.animal} couleur={hexDe(compagnon.couleur)} taille={130} {...allureDe(progres)} />
          <h1 className="titre text-[32px] leading-none text-encre">{info.emoji} {info.titreEn}</h1>
          {mode !== "en" && <p className="text-[17px] font-bold text-[#3D5A78] -mt-2">{titreFamille}</p>}
          {disponible ? (
            <>
              <p className="titre text-[22px] text-[#8A6A00]">{QUESTIONS_BILAN} questions · {SEUIL_BILAN} ✓</p>
              {mode !== "en" && (
                <p className="text-[15px] font-bold text-[#3D5A78]">
                  {ouvre.length && !reussi ? tr("Dix questions sur ce que tu as appris. Avec sept bonnes réponses, le niveau suivant s'ouvre.") : tr("Dix questions sur ce que tu as appris. Avec sept bonnes réponses, tu gagnes la coupe du niveau.")}
                </p>
              )}
              <div className="flex items-center gap-3 w-full">
                <BoutonSon taille={64} onClick={() => direSuite(morceauxConsigne("bilan", mode))} etiquette="Réécouter la consigne" />
                <button type="button" data-commencer onClick={commencer} className="titre flex-1 h-[72px] rounded-full bg-feuille text-white text-[28px] shadow-[0_7px_0_#1C6646] active:translate-y-1">{reussi ? "Again!" : "Start!"}</button>
              </div>
              {reussi && <p className="titre text-[20px] text-[#8A6A00]" data-coupe>🏆 {"★".repeat(progres.lecons[idBilan(niveau)] ?? 0)}</p>}
            </>
          ) : (
            <>
              <p className="text-[56px] leading-none" aria-hidden="true">🔒</p>
              <p className="text-[17px] font-bold text-[#3D5A78]" data-reste={resteAvantBilan(niveau, progres.lecons)}>{tr("Encore {0} leçons de ce niveau, et tu pourras passer le bilan.", resteAvantBilan(niveau, progres.lecons))}</p>
              <Link href={carte} className="titre h-[64px] px-8 rounded-full bg-[#3B82F6] text-white text-[24px] flex items-center shadow-[0_6px_0_#1E55B3] active:translate-y-1">Map</Link>
            </>
          )}
        </div>
      )}

      {partie && !fin && <Manches key={partie.n} manches={partie.manches} niveau={reglage.niveau} mode={mode} strict onFin={terminer} />}

      {fin && fin.etoiles > 0 && (
        <Bravo fete etoiles={fin.etoiles} mode={mode} compagnon={compagnon} enfant={enfant} carte={carte} rejouer={commencer}
          message={`🏆 ${fin.bonnes} / ${fin.total} · ${ouvre.length ? tr("Bilan réussi ! Tu peux passer au niveau suivant.") : tr("Bilan réussi ! Tu as la coupe de ce niveau.")}`} />
      )}
      {fin && fin.etoiles === 0 && (
        <div className="w-full bg-white rounded-[30px] shadow-[0_8px_0_#CFE3F5] px-5 py-6 flex flex-col items-center gap-4 text-center" data-note={`${fin.bonnes}/${fin.total}`}>
          <CompagnonHabille animal={compagnon.animal} couleur={hexDe(compagnon.couleur)} taille={130} {...allureDe(progres)} />
          <h1 className="titre text-[34px] leading-none text-encre">Almost!</h1>
          <p className="titre text-[24px] text-[#8A6A00]">{fin.bonnes} / {fin.total}</p>
          {mode !== "en" && <p className="text-[16px] font-bold text-[#3D5A78]">{tr("Tu y es presque ! Il faut {0} bonnes réponses. Entraîne-toi encore un peu, puis réessaie.", seuilPour(fin.total))}</p>}
          <div className="flex gap-3 w-full">
            <Link href={`/revision/${enfant}/`} data-vers-entrainement className="titre flex-1 h-[68px] rounded-full bg-[#F08A3C] text-white text-[22px] flex items-center justify-center shadow-[0_6px_0_#B85F1C] active:translate-y-1">💪 Training</Link>
            <button type="button" data-recommencer onClick={commencer} className="titre flex-1 h-[68px] rounded-full bg-feuille text-white text-[22px] shadow-[0_6px_0_#1C6646] active:translate-y-1">↺ Again!</button>
          </div>
        </div>
      )}
    </main>
  );
}
