"use client";
/**
 * Maison.tsx — « My house » : la maison du compagnon (ADR-027, agrandie par ADR-040 le 29/12/2026).
 * DE HAUT EN BAS :
 * - les PIÈCES (M1) : salon, jardin, chambre, cuisine, salle de bains. Toucher une pièce la montre ; une pièce fermée
 *   se montre voilée avec un bouton « Open » (deux gestes pour dépenser : pas d'achat par mégarde en changeant de pièce) ;
 * - la pièce choisie : son décor (Piece.tsx), les objets déjà offerts, le compagnon avec sa tenue, son pelage et les
 *   signes de son âge (CompagnonHabille.tsx), l'ami qui le suit et l'œuf en cours (M4) ;
 * - une carte : l'ÂGE du compagnon (il grandit avec le total d'étoiles gagnées, recompenses.ts AGES) et la MAISON vue
 *   de dehors (M5, MAISONS), chacun avec sa barre vers l'étape suivante ;
 * - la boutique, quatre rayons : « Clothes » (accessoires), « Home » (objets de la pièce montrée), « Colours »
 *   (couleur gratuite et pelages, M3), « Friends » (l'œuf et les amis nés, M4).
 * GESTES : toucher un cadeau qu'on peut payer l'achète (son joyeux, le mot anglais est dit) ; pas assez d'étoiles :
 * la carte tremble et la voix dit combien il en manque ; déjà acheté : un accessoire ou un pelage se met / s'enlève,
 * un objet dit son mot. L'œuf prêt remue : le toucher le fait éclore.
 * Les étoiles dépensées ne font PAS rapetisser le compagnon. Il n'y a pas de remboursement (voulu : simple).
 */
import { useTr } from "@/donnees/useTr";
import { useCallback, useEffect, useState } from "react";
import { BoutonRetour } from "@/composants/BoutonRetour";
import { Compagnon } from "@/composants/Compagnon";
import { CompagnonHabille } from "@/composants/CompagnonHabille";
import { EnfantInconnu } from "@/composants/EnfantInconnu";
import { Oeuf } from "@/composants/Oeuf";
import { Piece } from "@/composants/Piece";
import { ecrireCompagnon, lireCompagnon, lireProgres, surChangement, type Progres } from "@/donnees/stockage";
import { useProfil } from "@/donnees/useFamille";
import { COULEURS, hexDe, type ChoixCompagnon } from "@/metier/compagnons";
import { modeConsigne, morceauxConsigne } from "@/metier/consignes";
import {
  ACCESSOIRES, AMIS, LECONS_POUR_ECLORE, PELAGES, PIECES, PRIX_OEUF,
  accessible, acheterCadeau, acheterOeuf, ageDe, allureDe, amiActif, amisNes, basculerAccessoire, basculerPelage, choisirAmi, eclore,
  imageMaison, maisonDe, meublesDe, oeufEnCours, ouvrirPiece, pieceOuverte, prochainOeuf, solde, totalEtoiles,
  type Cadeau, type ClePiece,
} from "@/metier/recompenses";
import { sonBravo, sonEssaieEncore } from "@/metier/sons";
import { direSuite, type Morceau } from "@/metier/voix";

type Rayon = "habits" | "meubles" | "couleurs" | "amis";
const RAYONS: [Rayon, string][] = [["habits", "🎀 Clothes"], ["meubles", "🛋️ Home"], ["couleurs", "🎨 Colours"], ["amis", "🥚 Friends"]];
/** Carte de la boutique : même forme pour tous les rayons. `etat` décide des couleurs (porte, achete, payable, cher). */
const carte = (etat: string, tremble: boolean) =>
  `h-[118px] rounded-[24px] flex flex-col items-center justify-center gap-0.5 border-4 active:translate-y-1 ${tremble ? "animate-[secoue_0.4s]" : ""} ${
    etat === "porte" ? "bg-[#DFF5E8] border-feuille" : etat === "achete" ? "bg-white border-[#CFE3F5]" : etat === "payable" ? "bg-white border-[#F5C842] shadow-[0_5px_0_#F1DFA0]" : "bg-white/60 border-transparent"
  }`;
/** Dessin d'un objet de la maison (public/images/maison). */
function Dessin({ id, taille, pale = false }: { id: string; taille: number | string; pale?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element -- export statique : dessin déjà à la bonne taille (256 px, webp)
  return <img src={imageMaison(id)} alt="" aria-hidden="true" draggable={false} className={`select-none pointer-events-none ${pale ? "opacity-50" : ""}`} style={{ width: taille, height: taille === "100%" ? "auto" : taille, aspectRatio: "1 / 1" }} />;
}

export function Maison({ enfant }: { enfant: string }) {
  const tr = useTr(); // textes dans la langue de la famille (useTr.ts)
  const profil = useProfil(enfant);
  const [progres, setProgres] = useState<Progres | null>(null);
  const [compagnon, setCompagnon] = useState<ChoixCompagnon | null>(null);
  const [rayon, setRayon] = useState<Rayon>("habits");
  const [piece, setPiece] = useState<ClePiece>("salon");
  const [refuse, setRefuse] = useState<string | null>(null);
  const lire = useCallback(() => {
    setProgres(lireProgres(enfant));
    setCompagnon(lireCompagnon(enfant));
  }, [enfant]);
  useEffect(() => {
    lire();
    return surChangement(lire);
  }, [lire]);
  useEffect(() => {
    const t = setTimeout(() => direSuite(morceauxConsigne("maison", modeConsigne(lireProgres(enfant)))), 400);
    return () => clearTimeout(t);
  }, [enfant]);
  if (profil === undefined || !progres || !compagnon) return <main className="min-h-screen bg-[#FFF6D6]" />;
  if (profil === null) return <EnfantInconnu />;

  const mode = modeConsigne(progres);
  const total = totalEtoiles(progres);
  const reste = solde(progres);
  const { age, rang, manque, avancement } = ageDe(total);
  const dehors = maisonDe(total);
  const achats = progres.achats ?? [];
  const allure = allureDe(progres);
  const portes = allure.accessoires;
  const ouverte = pieceOuverte(progres, piece);
  const laPiece = PIECES.find((x) => x.id === piece)!;
  const oeuf = oeufEnCours(progres);
  const nes = amisNes(progres, enfant);
  const ami = amiActif(progres, enfant);
  const aAcheter = prochainOeuf(progres);
  /** Dit un nom : français (ou espagnol) puis anglais, ou l'anglais seul pour les enfants en mode « tout anglais ». */
  const direNom = (x: { en: string; fr: string }) => direSuite(mode === "en" ? [[x.en, "en"]] : [[tr(x.fr), tr.langue], [x.en, "en"]]);
  const direMot = (c: Cadeau) => direNom(c);
  /** Refus : la carte tremble et la voix dit ce qui manque. */
  function refuser(id: string, parole: Morceau[]) {
    sonEssaieEncore();
    setRefuse(id);
    setTimeout(() => setRefuse(null), 450);
    void direSuite(parole);
  }
  const ilManque = (prix: number): Morceau[] => {
    const n = prix - reste;
    return [[tr(n > 1 ? "Il te manque {0} étoiles. Joue pour en gagner !" : "Il te manque {0} étoile. Joue pour en gagner !", n), tr.langue]];
  };

  function toucher(c: Cadeau) {
    if (achats.includes(c.id)) {
      if ("endroit" in c) basculerAccessoire(enfant, c.id);
      return void direMot(c);
    }
    if (acheterCadeau(enfant, c.id)) {
      sonBravo();
      return void direMot(c);
    }
    if ("medailles" in c && c.medailles) return refuser(c.id, [[tr("C'est un cadeau rare. Réussis tes défis de la semaine pour gagner des médailles !"), tr.langue]]);
    refuser(c.id, ilManque(c.prix));
  }
  function ouvrir() {
    if (ouvrirPiece(enfant, piece)) {
      sonBravo();
      setRayon("meubles");
      return void direNom(laPiece);
    }
    refuser(piece, ilManque(laPiece.prix));
  }
  function toucherPelage(id: string) {
    const x = PELAGES.find((y) => y.id === id)!;
    const fait = basculerPelage(enfant, id);
    if (fait === "cher") return refuser(id, ilManque(x.prix));
    if (fait === "achete") sonBravo();
    void direNom(x);
  }
  function toucherOeuf() {
    if (oeuf?.pret) {
      const ne = eclore(enfant);
      if (!ne) return;
      sonBravo();
      return void direNom(ne);
    }
    if (oeuf) {
      const n = LECONS_POUR_ECLORE - oeuf.fait;
      return void direSuite([[tr(n > 1 ? "Encore {0} leçons et l'œuf va éclore !" : "Encore {0} leçon et l'œuf va éclore !", n), tr.langue]]);
    }
    if (acheterOeuf(enfant)) {
      sonBravo();
      return void direNom({ en: "an egg", fr: "un œuf" });
    }
    refuser("oeuf", ilManque(PRIX_OEUF));
  }

  const liste: Cadeau[] = rayon === "habits" ? ACCESSOIRES : rayon === "meubles" && ouverte ? meublesDe(piece) : []; // au salon, les cadeaux rares (médailles des défis) sont à la fin
  const aide =
    rayon === "amis"
      ? tr("Achète un œuf, puis finis cinq leçons : un petit ami en sortira !")
      : rayon === "couleurs"
        ? tr("Change la couleur de ton ami quand tu veux. Les pelages s'achètent avec des étoiles.")
        : tr("Gagne des étoiles dans les leçons et les jeux, puis touche un cadeau pour l'offrir à ton ami.");
  return (
    <main className="min-h-screen bg-[#FFF6D6] flex flex-col items-center px-4 pt-5 pb-8 gap-4 max-w-[520px] mx-auto w-full">
      <div className="self-stretch flex items-center justify-between">
        <BoutonRetour vers={`/carte/${enfant}/`} />
        <h1 className="titre text-[30px] text-encre">My house</h1>
        <span className="titre h-[52px] px-4 rounded-full bg-white shadow-[0_4px_0_#F1DFA0] text-[22px] text-encre flex items-center gap-1" aria-label={`${reste} étoiles à dépenser`} data-solde={reste}>
          ⭐ {reste}
        </span>
      </div>

      {/* Les pièces (M1) : une pastille par pièce ; cadenas et prix tant qu'elle est fermée. */}
      <div className="grid grid-cols-5 gap-2 w-full" role="tablist" aria-label="Pièces de la maison">
        {PIECES.map((x) => {
          const o = pieceOuverte(progres, x.id);
          return (
            <button key={x.id} type="button" role="tab" aria-selected={piece === x.id} aria-label={`${x.fr}${o ? "" : `, fermée : ${x.prix} étoiles`}`} data-piece={x.id} data-ouverte={o} onClick={() => { setPiece(x.id); if (o) void direNom(x); }}
              className={`relative h-[62px] rounded-[20px] flex flex-col items-center justify-center border-4 active:translate-y-1 ${piece === x.id ? "bg-white border-encre" : "bg-white/70 border-transparent shadow-[0_4px_0_#F1DFA0]"}`}>
              <Dessin id={x.id} taille={34} pale={!o} />
              <span className="titre text-[12px] leading-none text-[#8A6A00]">{o ? "" : `🔒 ${x.prix}`}</span>
            </button>
          );
        })}
      </div>

      {/* La pièce : décor ; objets posés à leurs repères ; compagnon au milieu, son ami à droite, l'œuf à gauche. */}
      <div className="relative w-full aspect-[4/3] rounded-[30px] overflow-hidden shadow-[0_8px_0_#F1DFA0] bg-[#D9EEFB]" data-piece-montree={piece}>
        <Piece piece={piece} />
        {ouverte &&
          meublesDe(piece).filter((m) => achats.includes(m.id)).map((m) => (
            <button key={m.id} type="button" aria-label={m.fr} data-pose={m.id} onClick={() => direMot(m)} className="absolute leading-none" style={{ left: `${m.x}%`, top: `${m.y}%`, width: `${m.taille}%`, transform: "translate(-50%, -50%)" }}>
              <Dessin id={m.id} taille="100%" />
            </button>
          ))}
        {/* pointer-events-none : le carré du compagnon recouvre l'œuf, l'ami et des objets ; il ne doit pas prendre leurs touchers */}
        <span className="absolute left-1/2 bottom-[6%] -translate-x-1/2 saute pointer-events-none" data-age={rang}>
          <CompagnonHabille animal={compagnon.animal} couleur={hexDe(compagnon.couleur)} taille={Math.round(150 * age.echelle)} {...allure} etiquette={`Ton ami, ${age.fr}`} />
        </span>
        {oeuf && (
          <button type="button" aria-label={oeuf.pret ? "L'œuf est prêt : touche-le" : "L'œuf"} data-oeuf-pose={oeuf.pret ? "pret" : "couve"} onClick={toucherOeuf} className={`absolute ${oeuf.pret ? "remue" : ""}`} style={{ left: "33%", bottom: "3%", width: "11%" }}>
            <Oeuf fait={oeuf.fait} />
          </button>
        )}
        {ami && (
          <button type="button" aria-label={ami.fr} data-ami-pose={ami.id} onClick={() => direNom(ami)} className="absolute" style={{ left: "62%", bottom: "2%", width: "13%" }}>
            <Dessin id={ami.id} taille="100%" />
          </button>
        )}
        {!ouverte && (
          <div className="absolute inset-0 bg-white/70 flex flex-col items-center justify-center gap-2">
            <span className="titre text-[26px] text-encre first-letter:uppercase">{laPiece.en}</span>
            <button type="button" data-ouvrir={piece} onClick={ouvrir} aria-label={`Ouvrir ${laPiece.fr} : ${laPiece.prix} étoiles`}
              className={`titre h-[64px] px-7 rounded-full text-[24px] text-white active:translate-y-1 ${refuse === piece ? "animate-[secoue_0.4s]" : ""} ${reste >= laPiece.prix ? "bg-feuille shadow-[0_6px_0_#1C6646]" : "bg-[#9AA5B1] shadow-[0_6px_0_#6F7A86]"}`}>
              🔒 Open · ⭐ {laPiece.prix}
            </button>
          </div>
        )}
      </div>

      {/* L'âge du compagnon, puis la maison vue de dehors (M5) : deux barres vers l'étape suivante. */}
      <div className="w-full bg-white rounded-[24px] px-4 py-3 flex flex-col gap-1.5 shadow-[0_5px_0_#F1DFA0]">
        <div className="flex items-baseline justify-between gap-x-3 flex-wrap">
          <button type="button" className="titre text-[22px] text-encre" onClick={() => direNom(age)}>{age.en}</button>
          <span className="text-[14px] font-bold text-[#8A6A00]">
            {manque === null ? tr("Ton ami est une légende !") : tr("{0} · encore {1} ⭐ pour grandir", tr(age.fr), manque)}
          </span>
        </div>
        <div className="h-4 rounded-full bg-[#F6ECC4] overflow-hidden" role="progressbar" aria-valuenow={Math.round(avancement * 100)} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full rounded-full bg-[#F5C842]" style={{ width: `${Math.max(6, avancement * 100)}%` }} />
        </div>
        <div className="flex items-center gap-3 mt-1.5">
          <button type="button" aria-label={dehors.maison.fr} data-maison={dehors.rang} onClick={() => direNom(dehors.maison)} className="shrink-0 active:translate-y-0.5">
            <Dessin id={dehors.maison.id} taille={54} />
          </button>
          <div className="flex-1 flex flex-col gap-1">
            <div className="flex items-baseline justify-between gap-x-3 flex-wrap">
              <span className="titre text-[18px] text-encre first-letter:uppercase">{dehors.maison.en}</span>
              <span className="text-[14px] font-bold text-[#8A6A00]">{dehors.manque === null ? tr("Ta maison est un château !") : tr("encore {0} ⭐ pour l'agrandir", dehors.manque)}</span>
            </div>
            <div className="h-3 rounded-full bg-[#DFF5E8] overflow-hidden" role="progressbar" aria-valuenow={Math.round(dehors.avancement * 100)} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full rounded-full bg-feuille" style={{ width: `${Math.max(6, dehors.avancement * 100)}%` }} />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 w-full">
        {RAYONS.map(([cle, nom]) => (
          <button key={cle} type="button" onClick={() => setRayon(cle)} aria-pressed={rayon === cle} className={`titre h-[54px] rounded-full text-[20px] ${rayon === cle ? "bg-encre text-white" : "bg-white text-encre shadow-[0_4px_0_#F1DFA0]"}`}>
            {nom}
          </button>
        ))}
      </div>

      {rayon === "meubles" && !ouverte && (
        <button type="button" onClick={ouvrir} className="w-full rounded-[24px] bg-white/70 px-4 py-5 flex items-center justify-center gap-3 active:translate-y-1">
          <Dessin id={piece} taille={56} pale />
          <span className="titre text-[20px] text-encre">🔒 Open · ⭐ {laPiece.prix}</span>
        </button>
      )}

      <div className="grid grid-cols-3 gap-3 w-full">
        {liste.map((c) => {
          const achete = achats.includes(c.id);
          const porte = portes.some((a) => a.id === c.id);
          const payable = accessible(progres, c);
          const rare = "medailles" in c && c.medailles ? c.medailles : 0;
          const etat = achete ? (porte ? "porte" : "achete") : payable ? "payable" : "cher";
          return (
            <button key={c.id} type="button" data-cadeau={c.id} data-etat={etat} aria-label={`${c.fr}${achete ? ", déjà à toi" : rare ? `, cadeau rare : ${rare} médailles` : `, ${c.prix} étoiles`}`} onClick={() => toucher(c)} className={carte(etat, refuse === c.id)}>
              <Dessin id={c.id} taille={46} pale={!achete && !payable} />
              <span className="text-[13px] font-extrabold text-encre leading-tight text-center px-1">{c.en}</span>
              <span className="titre text-[16px] leading-none text-[#8A6A00]">{achete ? (porte ? "✓ on" : "✓") : rare ? (payable ? "🎁 free" : `🏅 ${rare}`) : `⭐ ${c.prix}`}</span>
            </button>
          );
        })}

        {rayon === "couleurs" && (
          <>
            {/* La couleur de l'ami : gratuite, on en change quand on veut. */}
            <div className="col-span-3 flex justify-between gap-2" role="radiogroup" aria-label="Couleur de ton ami">
              {COULEURS.map((x) => (
                <button key={x.cle} type="button" role="radio" aria-checked={compagnon.couleur === x.cle} aria-label={x.fr} data-couleur={x.cle} onClick={() => { ecrireCompagnon(enfant, { animal: compagnon.animal, couleur: x.cle }); void direNom(x); }}
                  className={`w-[56px] h-[56px] rounded-full border-4 active:translate-y-1 ${compagnon.couleur === x.cle ? "border-encre" : "border-white shadow-[0_4px_0_#F1DFA0]"}`} style={{ background: x.hex }} />
              ))}
            </div>
            {PELAGES.map((x) => {
              const achete = achats.includes(x.id);
              const porte = allure.pelage === x.cle;
              const etat = achete ? (porte ? "porte" : "achete") : reste >= x.prix ? "payable" : "cher";
              return (
                <button key={x.id} type="button" data-pelage={x.id} data-etat={etat} aria-label={`${x.fr}${achete ? ", déjà à toi" : `, ${x.prix} étoiles`}`} onClick={() => toucherPelage(x.id)} className={carte(etat, refuse === x.id)}>
                  <span className={etat === "cher" ? "opacity-50" : ""}><Compagnon animal={compagnon.animal} couleur={hexDe(compagnon.couleur)} taille={56} pelage={x.cle} /></span>
                  <span className="text-[13px] font-extrabold text-encre leading-tight text-center px-1">{x.en}</span>
                  <span className="titre text-[16px] leading-none text-[#8A6A00]">{achete ? (porte ? "✓ on" : "✓") : `⭐ ${x.prix}`}</span>
                </button>
              );
            })}
          </>
        )}

        {rayon === "amis" && (
          <>
            {(oeuf || aAcheter) && (() => {
              const etat = oeuf ? (oeuf.pret ? "pret" : "couve") : reste >= PRIX_OEUF ? "payable" : "cher";
              return (
                <button type="button" data-oeuf={etat} data-fait={oeuf?.fait ?? 0} aria-label={oeuf ? (oeuf.pret ? "L'œuf est prêt : touche-le" : `L'œuf : ${oeuf.fait} leçons sur ${LECONS_POUR_ECLORE}`) : `un œuf, ${PRIX_OEUF} étoiles`} onClick={toucherOeuf}
                  className={carte(etat === "pret" ? "porte" : etat === "couve" ? "achete" : etat, refuse === "oeuf")}>
                  <span className={`w-[46px] ${etat === "pret" ? "remue" : ""} ${etat === "cher" ? "opacity-50" : ""}`}><Oeuf fait={oeuf?.fait ?? 0} /></span>
                  <span className="text-[13px] font-extrabold text-encre leading-tight text-center px-1">an egg</span>
                  <span className="titre text-[16px] leading-none text-[#8A6A00]">{oeuf ? (oeuf.pret ? "Tap!" : `${oeuf.fait} / ${LECONS_POUR_ECLORE}`) : `⭐ ${PRIX_OEUF}`}</span>
                </button>
              );
            })()}
            {nes.map((x) => {
              const actif = ami?.id === x.id;
              return (
                <button key={x.id} type="button" data-ami={x.id} data-etat={actif ? "porte" : "achete"} aria-label={`${x.fr}${actif ? ", il te suit" : ""}`} onClick={() => { choisirAmi(enfant, x.id); void direNom(x); }} className={carte(actif ? "porte" : "achete", false)}>
                  <Dessin id={x.id} taille={46} />
                  <span className="text-[13px] font-extrabold text-encre leading-tight text-center px-1">{x.en}</span>
                  <span className="titre text-[16px] leading-none text-[#8A6A00]">{actif ? "✓ on" : "✓"}</span>
                </button>
              );
            })}
            {/* Les amis pas encore nés : on ne montre pas qui ils sont (c'est la surprise). */}
            {Array.from({ length: AMIS.length - nes.length - (oeuf ? 1 : 0) - (aAcheter ? 1 : 0) }, (_, i) => (
              <span key={i} aria-hidden="true" data-ami-inconnu className={`${carte("cher", false)} titre text-[44px] text-[#C9B978]`}>?</span>
            ))}
          </>
        )}
      </div>
      {mode !== "en" && <p className="text-[14px] font-bold text-[#8A6A00] text-center">{aide}</p>}
    </main>
  );
}
