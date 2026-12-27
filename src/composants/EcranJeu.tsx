"use client";
/**
 * EcranJeu.tsx — Un mini-jeu de A à Z (ADR-027) : prépare la partie avec les mots appris de l'enfant, affiche le
 * jeu (memory, glisser, intrus, vrai ou faux), puis l'écran Bravo.
 * À LA FIN : les réponses mot par mot sont enregistrées (vrai ou faux, glisser), et les étoiles de la partie
 * (1 à 3) sont AJOUTÉES aux étoiles bonus de l'enfant : elles servent à la maison du compagnon.
 * Moins de MIN_MOTS mots appris : le jeu ne s'ouvre pas, on renvoie vers la carte (on ne teste pas l'inconnu).
 * MenuJeux (même fichier) : la liste des jeux.
 */
import { useTr } from "@/donnees/useTr";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BoutonRetour } from "@/composants/BoutonRetour";
import { Bravo } from "@/composants/Bravo";
import { EnfantInconnu } from "@/composants/EnfantInconnu";
import { JeuGlisser } from "@/composants/JeuGlisser";
import { JeuIntrus } from "@/composants/JeuIntrus";
import { JeuMemory } from "@/composants/JeuMemory";
import { JeuVraiFaux } from "@/composants/JeuVraiFaux";
import type { Mot } from "@/contenus/vocabulaire";
import type { Niveau } from "@/donnees/enfants";
import { ajouterBonus, enregistrerPartie, lireCompagnon, lireMesMots, lireProgres, lireReglagesEnfant } from "@/donnees/stockage";
import { useProfil } from "@/donnees/useFamille";
import type { ChoixCompagnon } from "@/metier/compagnons";
import { modeConsigne, morceauxConsigne, type ModeConsigne } from "@/metier/consignes";
import { etoilesPour } from "@/metier/jeu";
import { FICHES, JEUX, MIN_MOTS, etoilesMemory, motsAppris, partieGlisser, partieIntrus, partieMemory, partieVraiFaux, type CleJeu, type QuestionIntrus, type QuestionVraiFaux, JEUX_LIBRES, partieBingo, partiePuzzle, partieSimon } from "@/metier/jeux";
import { accessoiresPortes, solde, type Accessoire } from "@/metier/recompenses";
import { direSuite } from "@/metier/voix";
import { JeuBingo, JeuColoriages, JeuPuzzle, JeuSimon, type MancheSimon } from "@/composants/JeuxPlus";
import { COLORIAGES, ORDRES, type Coloriage } from "@/contenus/jeux-plus";

type Partie =
  | { jeu: "memory"; mots: Mot[] }
  | { jeu: "glisser"; manches: Mot[][] }
  | { jeu: "intrus"; questions: QuestionIntrus[] }
  | { jeu: "vraifaux"; questions: QuestionVraiFaux[] }
  | { jeu: "simon"; manches: MancheSimon[] }
  | { jeu: "bingo"; mots: Mot[] }
  | { jeu: "puzzle"; mots: Mot[]; cote: 2 | 3 }
  | { jeu: "coloriage"; dessins: Coloriage[] };

function preparer(jeu: CleJeu, pool: Mot[], niveau: Niveau): Partie {
  if (jeu === "memory") return { jeu, mots: partieMemory(pool, niveau) };
  if (jeu === "glisser") return { jeu, manches: partieGlisser(pool, niveau) };
  if (jeu === "intrus") return { jeu, questions: partieIntrus(pool) };
  if (jeu === "simon") return { jeu, manches: partieSimon(ORDRES, niveau) };
  if (jeu === "bingo") return { jeu, mots: partieBingo(pool) };
  if (jeu === "puzzle") return { jeu, mots: partiePuzzle(pool), cote: niveau === "petit" ? 2 : 3 };
  if (jeu === "coloriage") return { jeu, dessins: COLORIAGES }; // l'enfant choisit son dessin
  return { jeu, questions: partieVraiFaux(pool, niveau === "petit" ? 6 : 8) };
}

export function EcranJeu({ enfant, jeu }: { enfant: string; jeu: CleJeu }) {
  const tr = useTr(); // textes dans la langue de la famille (useTr.ts)
  const profil = useProfil(enfant);
  const [partie, setPartie] = useState<Partie | null | "ferme">(null);
  const [numero, setNumero] = useState(0); // change à chaque « Again! »
  const [fin, setFin] = useState<number | null>(null);
  const [compagnon, setCompagnon] = useState<ChoixCompagnon | null>(null);
  const [accessoires, setAccessoires] = useState<Accessoire[]>([]);
  const [mode, setMode] = useState<ModeConsigne>("fr");
  useEffect(() => {
    const p = lireProgres(enfant);
    const pool = motsAppris(p);
    setPartie(pool.length >= MIN_MOTS || JEUX_LIBRES.includes(jeu) ? preparer(jeu, pool, lireReglagesEnfant(enfant).niveau) : "ferme");
    setCompagnon(lireCompagnon(enfant));
    setAccessoires(accessoiresPortes(p));
    setMode(modeConsigne(p));
    setFin(null);
  }, [enfant, jeu, numero]);
  if (profil === undefined) return <main className="min-h-screen bg-[#EAF6FF]" />;
  if (profil === null) return <EnfantInconnu />;
  const menu = `/jeux/${enfant}/`;
  const fiche = FICHES[jeu];

  function terminer(etoiles: number, resultats: { mot: string; ok: boolean }[]) {
    if (resultats.length) enregistrerPartie(enfant, resultats);
    ajouterBonus(enfant, etoiles);
    setFin(etoiles);
  }

  return (
    <main className="min-h-screen bg-[#EAF6FF] flex flex-col items-center px-5 pt-5 pb-8 gap-5 max-w-[520px] mx-auto w-full">
      <div className="self-stretch flex items-center justify-between gap-3">
        <BoutonRetour vers={menu} />
        <span className="titre text-[20px] text-encre text-center">
          {fiche.emoji} {fiche.titre}
        </span>
        <span className="w-[52px]" />
      </div>
      {partie === "ferme" && (
        <p className="text-[18px] font-bold text-center mt-10">
          {tr("Fais d'abord une leçon pour ouvrir les jeux !")}{" "}
          <Link href={`/carte/${enfant}/`} className="underline">
            {tr("Aller à la carte")}
          </Link>
        </p>
      )}
      {partie && partie !== "ferme" && fin === null && (
        <>
          {partie.jeu === "memory" && <JeuMemory key={numero} mots={partie.mots} mode={mode} onFin={({ rates }) => terminer(etoilesMemory(rates, partie.mots.length), [])} />}
          {partie.jeu === "glisser" && <JeuGlisser key={numero} manches={partie.manches} mode={mode} onFin={({ resultats, erreurs }) => terminer(etoilesPour(erreurs), resultats)} />}
          {partie.jeu === "intrus" && <JeuIntrus key={numero} questions={partie.questions} mode={mode} onFin={({ erreurs }) => terminer(etoilesPour(erreurs), [])} />}
          {partie.jeu === "simon" && <JeuSimon key={numero} manches={partie.manches} mode={mode} onFin={({ erreurs }) => terminer(etoilesPour(erreurs), [])} />}
          {partie.jeu === "bingo" && <JeuBingo key={numero} mots={partie.mots} mode={mode} onFin={({ erreurs, resultats }) => terminer(etoilesPour(erreurs), resultats ?? [])} />}
          {partie.jeu === "puzzle" && <JeuPuzzle key={numero} mots={partie.mots} cote={partie.cote} mode={mode} onFin={({ erreurs }) => terminer(etoilesPour(erreurs), [])} />}
          {partie.jeu === "coloriage" && <JeuColoriages key={numero} dessins={partie.dessins} mode={mode} onFin={({ erreurs }) => terminer(etoilesPour(erreurs), [])} />}
          {partie.jeu === "vraifaux" && <JeuVraiFaux key={numero} questions={partie.questions} mode={mode} onFin={({ resultats, erreurs }) => terminer(etoilesPour(erreurs), resultats)} />}
        </>
      )}
      {fin !== null && compagnon && (
        <Bravo
          etoiles={fin}
          mode={mode}
          compagnon={compagnon}
          accessoires={accessoires}
          carte={menu}
          retour="Games"
          message={tr("+ {0} ⭐ pour la maison de ton ami !", fin)}
          rejouer={() => setNumero(numero + 1)}
        />
      )}
    </main>
  );
}

/** Liste des jeux de l'enfant : les quatre mini-jeux, la révision « Listen and find » et les mots de la famille. */
export function MenuJeux({ enfant }: { enfant: string }) {
  const tr = useTr(); // textes dans la langue de la famille (useTr.ts)
  const profil = useProfil(enfant);
  const [etat, setEtat] = useState<{ ouvert: boolean; etoiles: number; mesMots: number; mode: ModeConsigne } | null>(null);
  useEffect(() => {
    const p = lireProgres(enfant);
    const e = { ouvert: motsAppris(p).length >= MIN_MOTS, etoiles: solde(p), mesMots: lireMesMots().length, mode: modeConsigne(p) };
    setEtat(e);
    const t = setTimeout(() => direSuite(e.ouvert ? morceauxConsigne("jeux", e.mode) : [[tr("Fais d'abord une leçon pour ouvrir les jeux."), tr.langue]]), 400);
    return () => clearTimeout(t);
  }, [enfant]);
  if (profil === undefined || !etat) return <main className="min-h-screen bg-[#EAF6FF]" />;
  if (profil === null) return <EnfantInconnu />;
  const tuile = "titre h-[124px] rounded-[30px] text-white flex flex-col items-center justify-center gap-1 text-center px-2 active:translate-y-1";
  return (
    <main className="min-h-screen bg-[#EAF6FF] flex flex-col items-center px-5 pt-5 pb-8 gap-4 max-w-[520px] mx-auto w-full">
      <div className="self-stretch flex items-center justify-between">
        <BoutonRetour vers={`/carte/${enfant}/`} />
        <h1 className="titre text-[30px] text-encre">Games</h1>
        <Link href={`/maison/${enfant}/`} aria-label="Mes étoiles : aller à la maison" className="titre h-[52px] px-4 rounded-full bg-white shadow-[0_4px_0_#CFE3F5] text-[20px] text-encre flex items-center gap-1">
          ⭐ {etat.etoiles}
        </Link>
      </div>
      {!etat.ouvert && (
        <p className="text-[17px] font-bold text-center text-[#3D5A78]">
          {tr("Fais d'abord une leçon pour ouvrir les jeux !")}{" "}
          <Link href={`/carte/${enfant}/`} className="underline">
            {tr("Aller à la carte")}
          </Link>
        </p>
      )}
      {etat.ouvert && etat.mode !== "en" && <p className="text-[16px] font-bold text-[#3D5A78] -mt-2">{tr("Choisis un jeu ! Chaque partie donne des étoiles.")}</p>}
      <div className={`grid grid-cols-2 gap-4 w-full ${etat.ouvert ? "" : "opacity-40 pointer-events-none"}`} aria-hidden={!etat.ouvert}>
        {JEUX.map((j) => (
          <Link key={j} href={`/jeux/${enfant}/${j}/`} tabIndex={etat.ouvert ? 0 : -1} className={tuile} style={{ background: FICHES[j].couleur, boxShadow: `0 7px 0 ${FICHES[j].ombre}` }}>
            <span className="text-[40px] leading-none">{FICHES[j].emoji}</span>
            <span className="text-[21px] leading-tight">{FICHES[j].titre}</span>
            {etat.mode !== "en" && <span className="text-[13px] font-bold opacity-90 leading-tight" style={{ fontFamily: "var(--font-texte)" }}>{tr(FICHES[j].fr)}</span>}
          </Link>
        ))}
        <Link href={`/revision/${enfant}/`} tabIndex={etat.ouvert ? 0 : -1} className={tuile} style={{ background: "#F08A3C", boxShadow: "0 7px 0 #B85F1C" }}>
          <span className="text-[40px] leading-none">👂</span>
          <span className="text-[21px] leading-tight">Listen and find</span>
          {etat.mode !== "en" && <span className="text-[13px] font-bold opacity-90 leading-tight" style={{ fontFamily: "var(--font-texte)" }}>{tr("Écoute et trouve")}</span>}
        </Link>
      </div>
      {etat.mesMots > 0 && (
        <Link href={`/mesmots/${enfant}/`} className="titre self-stretch h-[72px] rounded-full bg-[#E07A5F] shadow-[0_6px_0_#A9503A] text-white text-[22px] flex items-center justify-center gap-2">
          📸 My family words <span className="text-[15px] font-bold opacity-90">({etat.mesMots})</span>
        </Link>
      )}
    </main>
  );
}
