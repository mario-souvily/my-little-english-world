"use client";
/**
 * Bravo.tsx — Fin de partie : étoiles gagnées, message qui ENCOURAGE selon les étoiles, compagnon qui saute,
 * et les boutons pour continuer. Demande de Mario (21/12/2026) :
 *  - 3 étoiles : feu d'artifice + ballons qui éclatent, « Bravo, continue comme ça, c'est super ! » ;
 *  - 2 étoiles : feu d'artifice (plus court), « C'est bien ! Continue, tu progresses ! » ;
 *  - 1 étoile : PAS de feu d'artifice, un message doux (« Ne te décourage pas… ») et des petits cœurs qui montent.
 * RÈGLE : jamais de message qui culpabilise ou déprime, même à 1 étoile. Textes dans MESSAGES juste en dessous.
 * À CÔTÉ DU COMPAGNON (ADR-040) : l'ami qui le suit, et l'œuf en cours avec ses fêlures (« 3 / 5 », puis « Ready! »
 * quand il peut éclore dans la maison). C'est ce qui donne envie de revenir : chaque leçon finie fendille l'œuf.
 * `enfant` : la clé de l'enfant ; sans elle (aperçu), le compagnon est montré sans tenue ni ami.
 */
import { langueFamille } from "@/metier/langue";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Celebration } from "@/composants/Celebration";
import { CompagnonHabille } from "@/composants/CompagnonHabille";
import { Oeuf } from "@/composants/Oeuf";
import { lireProgres, surChangement } from "@/donnees/stockage";
import { LECONS_POUR_ECLORE, allureDe, amiActif, imageMaison, oeufEnCours, type Allure, type Ami } from "@/metier/recompenses";
import { hexDe, type ChoixCompagnon } from "@/metier/compagnons";
import { sonFin } from "@/metier/sons";
import { morceauxConsigne, type ModeConsigne } from "@/metier/consignes";
import { direSuite, type Langue } from "@/metier/voix";

/** Titre anglais, phrase française (pour le parent et l'enfant), et ce que la voix dit, selon les étoiles. */
const MESSAGES: Record<1 | 2 | 3, { titre: string; fr: string; voixFr: string; voixEn: string; es: string }> = {
  3: { titre: "Amazing!", fr: "Bravo, continue comme ça, c'est super !", voixFr: "Bravo ! Continue comme ça, c'est super !", voixEn: "Amazing! Keep it up!", es: "¡Muy bien! ¡Sigue así, es genial!" },
  2: { titre: "Well done!", fr: "C'est bien ! Continue, tu progresses de plus en plus !", voixFr: "C'est bien ! Continue, tu progresses de plus en plus !", voixEn: "Well done! Keep going!", es: "¡Está bien! ¡Sigue, cada vez lo haces mejor!" },
  1: { titre: "Keep going!", fr: "Ne te décourage pas ! À chaque essai, tu apprends. Tu vas y arriver !", voixFr: "Ne te décourage pas ! À chaque essai, tu apprends. Tu vas y arriver !", voixEn: "Don't give up! You can do it!", es: "¡No te desanimes! Con cada intento aprendes. ¡Lo vas a conseguir!" },
};

export function Bravo({ etoiles, compagnon, suite, carte, rejouer, message, mode = "fr", pause = false, retour = "Map", enfant, fete = false }: { /** réussite à fêter quelle que soit la note (bilan de niveau réussi, ADR-041) : titre, message, voix et feu d'artifice des 3 étoiles, mais les étoiles affichées restent les vraies */ fete?: boolean; pause?: boolean; /** texte du bouton bleu (« Map » par défaut, « Games » depuis un mini-jeu) */ retour?: string; /** clé de l'enfant : pour montrer sa tenue, son ami et son œuf (recompenses.ts) */ enfant?: string; etoiles: number; compagnon: ChoixCompagnon; suite?: string; carte: string; rejouer: () => void; message?: string; mode?: ModeConsigne }) {
  const niveau = (fete || etoiles >= 3 ? 3 : etoiles === 2 ? 2 : 1) as 1 | 2 | 3;
  const m = MESSAGES[niveau];
  // Lu APRÈS l'affichage et l'enregistrement de la partie : l'œuf compte déjà la leçon qui vient de finir.
  const [autour, setAutour] = useState<{ allure: Allure; ami?: Ami; oeuf: ReturnType<typeof oeufEnCours> } | null>(null);
  useEffect(() => {
    if (!enfant) return;
    const lire = () => {
      const p = lireProgres(enfant);
      setAutour({ allure: allureDe(p), ami: amiActif(p, enfant), oeuf: oeufEnCours(p) });
    };
    lire();
    return surChangement(lire);
  }, [enfant]);
  useEffect(() => {
    sonFin();
    const langue = langueFamille();
    const parole: [string, Langue][] = mode === "en" ? [[m.voixEn, "en"]] : [langue === "es" ? [m.es, "es"] : [m.voixFr, "fr"], [m.voixEn, "en"]];
    const t = setTimeout(() => direSuite([...parole, ...(pause ? morceauxConsigne("pause", mode) : [])]), 700);
    return () => clearTimeout(t);
  }, [mode, pause, m]);
  return (
    <div className="flex flex-col items-center gap-5 w-full pt-6">
      {niveau !== 1 && <Celebration niveau={niveau} />}
      <h1 className="titre text-[48px] leading-none text-encre">{m.titre}</h1>
      {mode !== "en" && <p className="text-[18px] font-bold text-[#3D5A78] -mt-3 text-center">{langueFamille() === "es" ? m.es : m.fr}</p>}
      <div className="flex gap-2" aria-label={`${etoiles} étoile${etoiles > 1 ? "s" : ""} sur 3`}>
        {[1, 2, 3].map((i) => (
          <svg key={i} aria-hidden="true" width="64" height="64" viewBox="0 0 24 24" className={i === 2 ? "-mt-3" : ""}>
            <path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 20.9l1.6-7L2 9.2l7.1-.6z" fill={i <= etoiles ? "#F5C842" : "#DCE3EC"} stroke={i <= etoiles ? "#D9A400" : "#C5CED9"} strokeWidth="1" />
          </svg>
        ))}
      </div>
      <div className="saute relative">
        <CompagnonHabille animal={compagnon.animal} couleur={hexDe(compagnon.couleur)} taille={170} {...autour?.allure} />
        {autour?.ami && (
          // eslint-disable-next-line @next/next/no-img-element -- export statique : dessin déjà à la bonne taille
          <img src={imageMaison(autour.ami.id)} alt="" draggable={false} data-ami-bravo={autour.ami.id} className="absolute -right-[58px] bottom-0 w-[62px] h-[62px] select-none" />
        )}
        {autour?.oeuf && (
          <span className="absolute -left-[58px] bottom-0 w-[50px] flex flex-col items-center" data-oeuf-bravo={autour.oeuf.fait}>
            <span className={`block w-full ${autour.oeuf.pret ? "remue" : ""}`}><Oeuf fait={autour.oeuf.fait} /></span>
            <span className="titre text-[14px] leading-none text-[#8A6A00] whitespace-nowrap">{autour.oeuf.pret ? "Ready!" : `${autour.oeuf.fait} / ${LECONS_POUR_ECLORE}`}</span>
          </span>
        )}
        {niveau === 1 &&
          [0, 1, 2, 3].map((i) => (
            <span key={i} aria-hidden="true" className="coeur-flotte absolute text-[26px]" style={{ left: `${15 + i * 22}%`, top: "40%", animationDelay: `${i * 0.7}s` }}>
              💛
            </span>
          ))}
      </div>
      {message && <p className="text-[16px] text-[#3D5A78] text-center">{message}</p>}
      {suite && (
        <Link href={suite} className="titre w-full h-[72px] rounded-full bg-feuille shadow-[0_7px_0_#1C6646] text-white text-[28px] flex items-center justify-center">
          Next!
        </Link>
      )}
      <div className="flex gap-3 w-full">
        <button type="button" onClick={rejouer} className="titre flex-1 h-[60px] rounded-full bg-[#F08A3C] shadow-[0_6px_0_#B85F1C] text-white text-[22px]">
          Again!
        </button>
        <Link href={carte} className="titre flex-1 h-[60px] rounded-full bg-[#3B82F6] shadow-[0_6px_0_#2563C7] text-white text-[22px] flex items-center justify-center">
          {retour}
        </Link>
      </div>
    </div>
  );
}
