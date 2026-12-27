"use client";
/**
 * Duo.tsx — « Play together! » : deux enfants sur le même appareil, chacun son tour, CHACUN À SON NIVEAU (ADR-027).
 *
 * DÉROULEMENT : on choisit deux joueurs (les deux premiers de la famille sont déjà choisis) ; puis TOURS questions
 * chacun, en alternance. À son tour, l'enfant voit son compagnon et son prénom, entend « À toi, <prénom> ! », puis
 * joue une question « écoute et trouve » avec SES mots (ses mots appris, ou les deux premières îles s'il débute)
 * et SON nombre de dessins (2 pour le niveau « petit », 4 pour « grand »).
 * Une étoile par mot trouvé du premier coup. À LA FIN : pas de perdant — les deux sont félicités ensemble,
 * chacun reçoit des étoiles bonus pour sa maison, et ses réponses sont enregistrées dans ses progrès.
 * Il faut au moins deux enfants dans la famille (espace parent).
 */
import { useTr } from "@/donnees/useTr";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BoutonRetour } from "@/composants/BoutonRetour";
import { Celebration } from "@/composants/Celebration";
import { CompagnonHabille } from "@/composants/CompagnonHabille";
import { JeuEcoute } from "@/composants/JeuEcoute";
import type { Profil } from "@/donnees/enfants";
import { ajouterBonus, enregistrerPartie, lireCompagnon, lireProgres, lireReglagesEnfant } from "@/donnees/stockage";
import { useFamille } from "@/donnees/useFamille";
import { hexDe, type ChoixCompagnon } from "@/metier/compagnons";
import { morceauxConsigne } from "@/metier/consignes";
import { melanger, questionPour, type Question } from "@/metier/jeu";
import { distincts, motsPourDuo } from "@/metier/jeux";
import { accessoiresPortes, type Accessoire } from "@/metier/recompenses";
import { sonFin } from "@/metier/sons";
import { direSuite, type Langue } from "@/metier/voix";

export const TOURS = 5; // questions par joueur

interface Joueur {
  profil: Profil;
  compagnon: ChoixCompagnon;
  accessoires: Accessoire[];
  questions: Question[];
  points: number;
  resultats: { mot: string; ok: boolean }[];
}
/** Étoiles bonus données à la fin selon les mots trouvés du premier coup (toujours au moins 1). */
export const bonusDuo = (points: number) => (points >= 4 ? 3 : points >= 2 ? 2 : 1);

function preparer(profil: Profil): Joueur {
  const p = lireProgres(profil.cle);
  const n = lireReglagesEnfant(profil.cle).niveau === "petit" ? 2 : 4;
  return {
    profil,
    compagnon: lireCompagnon(profil.cle),
    accessoires: accessoiresPortes(p),
    questions: distincts(melanger(motsPourDuo(p)), TOURS).map((m) => questionPour(m, n, null)),
    points: 0,
    resultats: [],
  };
}

export function Duo() {
  const tr = useTr(); // textes dans la langue de la famille (useTr.ts)
  const famille = useFamille();
  const [choisis, setChoisis] = useState<string[] | null>(null);
  const [joueurs, setJoueurs] = useState<Joueur[] | null>(null);
  const [tour, setTour] = useState(0); // 0, 1, 2… : joueur = tour % 2, question = tour / 2
  const fini = useRef(false);
  useEffect(() => {
    if (famille && choisis === null) setChoisis(famille.slice(0, 2).map((p) => p.cle));
  }, [famille, choisis]);
  const total = joueurs ? Math.min(...joueurs.map((j) => j.questions.length)) * 2 : 0;
  const termine = !!joueurs && tour >= total;
  useEffect(() => {
    if (!termine || !joueurs || fini.current) return;
    fini.current = true; // une seule fois : enregistre les réponses et donne les étoiles à chacun
    for (const j of joueurs) {
      enregistrerPartie(j.profil.cle, j.resultats);
      ajouterBonus(j.profil.cle, bonusDuo(j.points));
    }
    sonFin();
    const t = setTimeout(() => direSuite([[tr("Bravo {0} et {1} ! Vous formez une super équipe !", joueurs[0].profil.prenom, joueurs[1].profil.prenom), tr.langue], ["Great team!", "en"]]), 700);
    return () => clearTimeout(t);
  }, [termine, joueurs]);
  if (!famille || choisis === null) return <main className="min-h-screen bg-ciel" />;

  const entete = (
    <div className="self-stretch flex items-center justify-between">
      <BoutonRetour vers="/" />
      <h1 className="titre text-[28px] text-encre">Play together!</h1>
      <span className="w-[52px]" />
    </div>
  );
  const cadre = "min-h-screen bg-ciel flex flex-col items-center px-5 pt-5 pb-8 gap-5 max-w-[520px] mx-auto w-full";

  // 1. Choix des deux joueurs
  if (!joueurs) {
    const basculer = (cle: string) => setChoisis(choisis.includes(cle) ? choisis.filter((c) => c !== cle) : choisis.length < 2 ? [...choisis, cle] : [choisis[1], cle]);
    return (
      <main className={cadre}>
        {entete}
        {famille.length < 2 ? (
          <p className="text-[18px] font-bold text-center mt-8">{tr("Il faut deux enfants pour jouer ensemble. Ajoute un enfant dans l'espace parent.")}</p>
        ) : (
          <>
            <p className="text-[18px] font-bold text-[#3D5A78] text-center">{tr("Qui joue ? Touche les deux joueurs.")}</p>
            <div className="flex gap-4 flex-wrap justify-center">
              {famille.map((e) => {
                const c = lireCompagnon(e.cle);
                const pris = choisis.includes(e.cle);
                return (
                  <button key={e.cle} type="button" aria-pressed={pris} data-joueur={e.cle} onClick={() => basculer(e.cle)} className={`w-[140px] flex flex-col items-center gap-2 bg-white rounded-[30px] px-3 py-4 border-[5px] ${pris ? "border-feuille shadow-[0_7px_0_#1C6646]" : "border-transparent shadow-[0_7px_0_#CFE3F5] opacity-70"}`}>
                    <CompagnonHabille animal={c.animal} couleur={hexDe(c.couleur)} taille={90} accessoires={accessoiresPortes(lireProgres(e.cle))} />
                    <span className="titre text-[22px] text-encre">{e.prenom}</span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              disabled={choisis.length !== 2}
              onClick={() => {
                // La famille a pu changer entre-temps (partage) : on ne garde que les joueurs qui existent encore.
                const profils = choisis.map((cle) => famille.find((p) => p.cle === cle)).filter((p): p is Profil => !!p);
                if (profils.length !== 2) return setChoisis(famille.slice(0, 2).map((p) => p.cle));
                fini.current = false;
                setTour(0);
                setJoueurs(profils.map(preparer));
              }}
              className="titre w-full h-[76px] rounded-full bg-feuille shadow-[0_7px_0_#1C6646] text-white text-[30px] disabled:opacity-40 active:translate-y-1"
            >
              Let&apos;s play!
            </button>
          </>
        )}
      </main>
    );
  }

  // 3. Fin : les deux sont félicités
  if (termine) {
    return (
      <main className={cadre}>
        {entete}
        <Celebration niveau={3} />
        <h2 className="titre text-[44px] leading-none text-encre text-center">Great team!</h2>
        <p className="text-[18px] font-bold text-[#3D5A78] text-center -mt-2">{tr("Bravo à vous deux, vous formez une super équipe !")}</p>
        <div className="flex gap-4 w-full justify-center">
          {joueurs.map((j) => (
            <div key={j.profil.cle} data-points={j.points} className="flex-1 max-w-[220px] bg-white rounded-[30px] py-4 px-2 flex flex-col items-center gap-2 shadow-[0_7px_0_#CFE3F5]">
              <span className="saute">
                <CompagnonHabille animal={j.compagnon.animal} couleur={hexDe(j.compagnon.couleur)} taille={110} accessoires={j.accessoires} />
              </span>
              <span className="titre text-[22px] text-encre">{j.profil.prenom}</span>
              <span className="text-[20px] leading-none" aria-label={`${j.points} mots trouvés du premier coup`}>
                {"⭐".repeat(j.points) || "💛"}
              </span>
              <span className="text-[14px] font-bold text-[#8A6A00]">+ {bonusDuo(j.points)} ⭐ {tr("pour la maison")}</span>
            </div>
          ))}
        </div>
        <button type="button" onClick={() => setJoueurs(null)} className="titre w-full h-[68px] rounded-full bg-[#F08A3C] shadow-[0_6px_0_#B85F1C] text-white text-[26px]">
          Again!
        </button>
        <Link href="/" className="titre w-full h-[60px] rounded-full bg-[#3B82F6] shadow-[0_6px_0_#2563C7] text-white text-[22px] flex items-center justify-center">
          Home
        </Link>
      </main>
    );
  }

  // 2. Un tour de jeu
  const qui = tour % 2;
  const j = joueurs[qui];
  const q = j.questions[Math.floor(tour / 2)];
  const annonce: [string, Langue][] = [[tr("À toi, {0} !", j.profil.prenom), tr.langue], ...(tour < 2 ? morceauxConsigne("jeu", "fr") : [])];
  return (
    <main className={cadre}>
      {entete}
      <div className="flex gap-3 w-full">
        {joueurs.map((x, i) => (
          <div key={x.profil.cle} data-actif={i === qui} className={`flex-1 rounded-[26px] py-2 px-3 flex items-center gap-2 border-4 ${i === qui ? "bg-white border-[#F5C842] shadow-[0_6px_0_#F1DFA0]" : "bg-white/50 border-transparent opacity-60"}`}>
            <CompagnonHabille animal={x.compagnon.animal} couleur={hexDe(x.compagnon.couleur)} taille={i === qui ? 62 : 46} accessoires={x.accessoires} />
            <span className="flex flex-col min-w-0">
              <span className="titre text-[19px] leading-tight text-encre truncate">{x.profil.prenom}</span>
              <span className="text-[14px] leading-none">{"⭐".repeat(x.points) || " "}</span>
            </span>
          </div>
        ))}
      </div>
      <p className="titre text-[24px] text-[#B85F1C] -my-1" data-tour={tour}>
        {j.profil.prenom}, your turn!
      </p>
      <JeuEcoute
        key={tour}
        questions={[q]}
        ileCle={null}
        mode="fr"
        annonce={annonce}
        sansRattrapage
        onFin={({ erreurs }) => {
          setJoueurs(joueurs.map((x, i) => (i === qui ? { ...x, points: x.points + (erreurs === 0 ? 1 : 0), resultats: [...x.resultats, { mot: q.mot.en, ok: erreurs === 0 }] } : x)));
          setTour(tour + 1);
        }}
      />
    </main>
  );
}
