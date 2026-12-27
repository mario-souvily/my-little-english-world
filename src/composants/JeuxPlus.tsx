"use client";
/**
 * JeuxPlus.tsx — Les quatre jeux ajoutés le 26/12/2026 (ADR-034) : Simon says, Bingo, Puzzle, Coloriage.
 * Même contrat que les autres mini-jeux (EcranJeu.tsx) : chaque jeu appelle `onFin` une fois, avec ses erreurs.
 *
 * SIMON SAYS : la voix donne un ordre à MIMER (le corps aide la mémoire). Bouton vert « je l'ai fait ».
 *   Niveau « grand » : un ordre sur trois est dit SANS « Simon says » → il ne faut pas bouger (bouton rouge).
 *   L'appli ne peut pas voir l'enfant : elle lui fait confiance, c'est un jeu à faire avec un parent ou une sœur.
 * BINGO : une grille de 9 dessins ; la voix appelle les mots un par un ; première ligne complète : « Bingo! ».
 * PUZZLE : le dessin d'un mot coupé en 4 (petit) ou 9 (grand) morceaux mélangés ; on touche deux morceaux pour les
 *   échanger ; dessin refait : le mot est dit.
 * COLORIAGE : la voix dit « Colour the sun yellow. » ; l'enfant choisit la couleur (elle est dite), puis touche la
 *   zone. Quand tout est colorié, il peut continuer librement, puis toucher « Finish ».
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { BoutonSon } from "@/composants/BoutonSon";
import { ImageMot } from "@/composants/ImageMot";
import { COULEURS_MOTS, imageDe } from "@/contenus/images";
import { consigneZone, simonDit, type Coloriage, type Ordre } from "@/contenus/jeux-plus";
import type { Mot } from "@/contenus/vocabulaire";
import { morceauxConsigne, sousTitre, type ModeConsigne } from "@/metier/consignes";
import { melanger } from "@/metier/jeu";
import { langueFamille } from "@/metier/langue";
import { sonBravo, sonEssaieEncore, sonFin } from "@/metier/sons";
import { dire, direSuite } from "@/metier/voix";

type Fin = (r: { erreurs: number; resultats?: { mot: string; ok: boolean }[] }) => void;
const useMinuteries = () => {
  const m = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => m.current.forEach(clearTimeout), []);
  return (f: () => void, ms: number) => void m.current.push(setTimeout(f, ms));
};
const Barre = ({ total, index }: { total: number; index: number }) => (
  <div className="flex gap-1.5 w-full">
    {Array.from({ length: total }, (_, i) => <span key={i} className={`h-3 flex-1 rounded-full ${i < index ? "bg-feuille" : i === index ? "bg-[#F08A3C]" : "bg-white"}`} />)}
  </div>
);

/* ---------- Simon says ---------- */
export interface MancheSimon { ordre: Ordre; simon: boolean }
export function JeuSimon({ manches, mode, onFin }: { manches: MancheSimon[]; mode: ModeConsigne; onFin: Fin }) {
  const [i, setI] = useState(0);
  const [etat, setEtat] = useState<"attend" | "bon" | "faux">("attend");
  const erreurs = useRef(0);
  const plusTard = useMinuteries();
  const m = manches[i];
  const pieges = manches.some((x) => !x.simon);
  const phrase = m ? (m.simon ? simonDit(m.ordre) : m.ordre.en) : "";
  useEffect(() => {
    if (!m) return;
    const t = setTimeout(() => direSuite(i === 0 ? [...morceauxConsigne("simon", mode), ...(pieges ? morceauxConsigne("simonPiege", mode) : []), [phrase, "en"]] : [[phrase, "en"]]), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- un ordre par manche
  }, [i]);
  if (!m) return null;
  function repondre(aBouge: boolean) {
    if (etat !== "attend") return;
    const bon = aBouge === m.simon;
    if (bon) sonBravo(); else { sonEssaieEncore(); erreurs.current += 1; }
    setEtat(bon ? "bon" : "faux");
    plusTard(() => {
      setEtat("attend");
      if (i + 1 < manches.length) setI(i + 1);
      else onFin({ erreurs: erreurs.current });
    }, bon ? 1100 : 2300);
  }
  const langue = langueFamille();
  return (
    <div className="flex flex-col items-center gap-5 w-full" data-simon={m.simon ? "1" : "0"} data-ordre={m.ordre.en}>
      <Barre total={manches.length} index={i} />
      <div className="flex items-center gap-4">
        <h1 className="titre text-[32px] leading-none text-encre">Simon says…</h1>
        <BoutonSon taille={64} onClick={() => dire(phrase)} etiquette="Réécouter l'ordre" />
      </div>
      {mode !== "en" && <p className="text-[15px] font-bold text-[#3D5A78] text-center -mt-3">{sousTitre(pieges ? "simonPiege" : "simon", mode)}</p>}
      <button type="button" onClick={() => dire(phrase)} className={`w-full rounded-[40px] py-8 px-4 flex flex-col items-center gap-3 border-[5px] ${etat === "bon" ? "bg-[#DFF5E8] border-feuille" : etat === "faux" ? "bg-[#FDE7E7] border-[#E53935]" : "bg-white border-transparent shadow-[0_10px_0_#CFE3F5]"}`}>
        <span className="text-[110px] leading-none" aria-hidden="true">{m.ordre.emoji}</span>
        <span className="titre text-[clamp(24px,7.5vw,34px)] leading-tight text-encre text-center">{etat === "attend" ? "🔊 Listen!" : phrase}</span>
        {mode !== "en" && etat !== "attend" && <span className="text-[17px] font-bold text-[#3D5A78] text-center">{m.simon ? "" : langue === "es" ? "Sin «Simon says»: " : "Sans « Simon says » : "}{m.ordre[langue]}</span>}
      </button>
      <div className="flex gap-3 w-full">
        {pieges && (
          <button type="button" data-immobile onClick={() => repondre(false)} disabled={etat !== "attend"} className="titre flex-1 min-h-[84px] rounded-[30px] bg-[#E53935] shadow-[0_7px_0_#9B1C1A] text-white text-[20px] leading-tight px-2 active:translate-y-1 disabled:opacity-50">
            ✋ Don&apos;t move!
          </button>
        )}
        <button type="button" data-fait onClick={() => repondre(true)} disabled={etat !== "attend"} className="titre flex-1 min-h-[84px] rounded-[30px] bg-feuille shadow-[0_7px_0_#1C6646] text-white text-[20px] leading-tight px-2 active:translate-y-1 disabled:opacity-50">
          🙌 I did it!
        </button>
      </div>
    </div>
  );
}

/* ---------- Bingo ---------- */
const LIGNES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
export function JeuBingo({ mots, mode, onFin }: { mots: Mot[]; mode: ModeConsigne; onFin: Fin }) {
  const appels = useMemo(() => melanger(mots.map((_, k) => k)), [mots]);
  const [n, setN] = useState(0);
  const [pris, setPris] = useState<number[]>([]);
  const [secoue, setSecoue] = useState<number | null>(null);
  const [bingo, setBingo] = useState(false);
  const erreurs = useRef(0);
  const rate = useRef(false);
  const resultats = useRef<{ mot: string; ok: boolean }[]>([]);
  const plusTard = useMinuteries();
  const cible = mots[appels[n]];
  useEffect(() => {
    if (!cible) return;
    const t = setTimeout(() => direSuite(n === 0 ? [...morceauxConsigne("bingo", mode), [cible.en, "en"]] : [[cible.en, "en"]]), n === 0 ? 400 : 900);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- un appel par mot
  }, [n]);
  function toucher(k: number) {
    if (!cible || pris.includes(k)) return;
    if (k !== appels[n]) {
      sonEssaieEncore();
      erreurs.current += 1;
      rate.current = true;
      setSecoue(k);
      plusTard(() => setSecoue(null), 450);
      return;
    }
    sonBravo();
    resultats.current.push({ mot: cible.en, ok: !rate.current });
    rate.current = false;
    const suite = [...pris, k];
    setPris(suite);
    const ligne = LIGNES.some((l) => l.every((x) => suite.includes(x)));
    if (ligne && !bingo) {
      setBingo(true);
      plusTard(() => { sonFin(); void dire("Bingo!"); }, 350);
    }
    if (suite.length === mots.length) plusTard(() => onFin({ erreurs: erreurs.current, resultats: resultats.current }), 1600);
    else plusTard(() => setN(n + 1), ligne && !bingo ? 1700 : 300);
  }
  return (
    <div className="flex flex-col items-center gap-4 w-full" data-bingo data-cible={cible?.en ?? ""}>
      <div className="flex items-center gap-4">
        <h1 className="titre text-[32px] leading-none text-encre">{bingo ? "Bingo! 🎉" : "Bingo"}</h1>
        {cible && <BoutonSon taille={64} onClick={() => dire(cible.en)} etiquette="Réécouter le mot" />}
      </div>
      {mode !== "en" && <p className="text-[15px] font-bold text-[#3D5A78] text-center -mt-2">{sousTitre("bingo", mode)}</p>}
      <div className="grid grid-cols-3 gap-2.5 w-full">
        {mots.map((m, k) => {
          const fait = pris.includes(k);
          return (
            <button key={m.en + k} type="button" data-en={m.en} aria-label={m.fr} onClick={() => toucher(k)} className={`relative aspect-square rounded-[24px] flex items-center justify-center border-[4px] ${fait ? "bg-[#FFF6D8] border-[#F5C842]" : "bg-white border-transparent shadow-[0_5px_0_#CFE3F5] active:translate-y-1"} ${secoue === k ? "animate-[secoue_0.4s]" : ""}`}>
              <ImageMot en={m.en} cat={m.cat} photo={m.photo} taille={84} />
              {fait && <span className="absolute inset-0 flex items-center justify-center text-[64px] opacity-90" aria-hidden="true">⭐</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- Puzzle ---------- */
export function JeuPuzzle({ mots, cote, mode, onFin }: { mots: Mot[]; cote: 2 | 3; mode: ModeConsigne; onFin: Fin }) {
  const [i, setI] = useState(0);
  const [ordre, setOrdre] = useState<number[]>([]);
  const [choisi, setChoisi] = useState<number | null>(null);
  const [gagne, setGagne] = useState(false);
  const coups = useRef(0);
  const plusTard = useMinuteries();
  const mot = mots[i];
  const total = cote * cote;
  useEffect(() => {
    // Mélange qui n'est jamais déjà résolu.
    let o = melanger(Array.from({ length: total }, (_, k) => k));
    while (o.every((v, k) => v === k)) o = melanger(o);
    setOrdre(o);
    setChoisi(null);
    setGagne(false);
    const t = setTimeout(() => direSuite(i === 0 ? morceauxConsigne("puzzle", mode) : []), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- un mélange par dessin
  }, [i]);
  if (!mot) return null;
  const img = imageDe(mot.en, mot.cat);
  const source = img.type === "fichier" ? img.valeur : "";
  function toucher(k: number) {
    if (gagne) return;
    if (choisi === null) return setChoisi(k);
    if (choisi === k) return setChoisi(null);
    const o = [...ordre];
    [o[choisi], o[k]] = [o[k], o[choisi]];
    coups.current += 1;
    setOrdre(o);
    setChoisi(null);
    if (o.every((v, x) => v === x)) {
      sonBravo();
      setGagne(true);
      plusTard(() => dire(mot.en), 350);
      plusTard(() => {
        if (i + 1 < mots.length) setI(i + 1);
        else {
          // Étoiles : peu de coups en trop = 3 étoiles (traduit en « erreurs » pour la règle commune).
          const enTrop = coups.current - mots.length * (total - 1);
          onFin({ erreurs: enTrop <= total ? 0 : enTrop <= total * 3 ? 1 : 3 });
        }
      }, 2200);
    }
  }
  return (
    <div className="flex flex-col items-center gap-4 w-full" data-puzzle={mot.en} data-ordre={ordre.join(",")}>
      <Barre total={mots.length} index={i} />
      <h1 className="titre text-[32px] leading-none text-encre">{gagne ? mot.en : "Puzzle"}</h1>
      {mode !== "en" && <p className="text-[15px] font-bold text-[#3D5A78] text-center -mt-2">{sousTitre("puzzle", mode)}</p>}
      <div className={`grid gap-1.5 w-full max-w-[340px] aspect-square p-2 rounded-[30px] ${gagne ? "bg-[#DFF5E8]" : "bg-white shadow-[0_8px_0_#CFE3F5]"}`} style={{ gridTemplateColumns: `repeat(${cote}, 1fr)` }}>
        {ordre.map((piece, k) => (
          <button key={k} type="button" data-piece={piece} aria-label={`Morceau ${k + 1}`} onClick={() => toucher(k)} className={`rounded-[14px] border-[4px] ${choisi === k ? "border-[#F5C842] scale-95" : gagne ? "border-transparent" : "border-[#E3EEF8]"}`} style={{ backgroundColor: "#F7FBFF", backgroundImage: `url("${source}")`, backgroundSize: `${cote * 100}% ${cote * 100}%`, backgroundPosition: `${((piece % cote) / (cote - 1)) * 100}% ${(Math.floor(piece / cote) / (cote - 1)) * 100}%`, backgroundRepeat: "no-repeat" }} />
        ))}
      </div>
    </div>
  );
}

/* ---------- Coloriage ---------- */
/** Le dessin d'un coloriage : zones (blanches ou peintes) et décor fixe. Sert au jeu, au choix du dessin et aux fiches à imprimer. */
export function DessinColoriage({ dessin, peint = {}, active, onZone, className }: { dessin: Coloriage; peint?: Record<string, string>; active?: string; onZone?: (id: string) => void; className?: string }) {
  return (
    <svg viewBox="0 0 300 300" className={className} role="img" aria-label={dessin.titreFr}>
      {dessin.zones.map((zn) => (
        <g key={zn.id}>
          <g data-zone-id={zn.id} onClick={onZone ? () => onZone(zn.id) : undefined} fill={peint[zn.id] ? COULEURS_MOTS[peint[zn.id]] : "#FFFFFF"} stroke="#123A63" strokeWidth={active === zn.id ? 5 : 3} strokeLinejoin="round" strokeDasharray={active === zn.id ? "9 6" : undefined} style={onZone ? { cursor: "pointer" } : undefined}>
            {zn.formes.map((d, k) => <path key={k} d={d} />)}
          </g>
          {/* Décor fixe (yeux, corps du bonhomme de neige…) : dessiné par-dessus, il laisse passer le doigt. */}
          {(dessin.decor ?? []).filter((x) => x.apres === zn.id).map((x, i) => (
            <g key={i} fill={x.couleur} stroke="#123A63" strokeWidth="3" strokeLinejoin="round" pointerEvents="none">{x.formes.map((d, k) => <path key={k} d={d} />)}</g>
          ))}
        </g>
      ))}
    </svg>
  );
}

/** Le jeu de coloriage : l'enfant CHOISIT d'abord son dessin (16 dessins), puis le colorie en suivant les consignes. */
export function JeuColoriages({ dessins, mode, onFin }: { dessins: Coloriage[]; mode: ModeConsigne; onFin: Fin }) {
  const [choisi, setChoisi] = useState<Coloriage | null>(null);
  useEffect(() => {
    const t = setTimeout(() => direSuite(morceauxConsigne("choixColoriage", mode)), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- la consigne est dite une fois, à l'arrivée
  }, []);
  if (choisi) return <JeuColoriage dessin={choisi} mode={mode} onFin={onFin} />;
  return (
    <div className="flex flex-col items-center gap-4 w-full" data-choix-coloriage>
      <h1 className="titre text-[30px] leading-none text-encre">Choose a picture!</h1>
      {mode !== "en" && <p className="text-[15px] font-bold text-[#3D5A78] text-center -mt-2">{sousTitre("choixColoriage", mode)}</p>}
      <div className="grid grid-cols-2 gap-3 w-full">
        {dessins.map((d) => (
          <button key={d.id} type="button" data-dessin={d.id} onClick={() => setChoisi(d)} className="bg-white rounded-[24px] p-2 shadow-[0_5px_0_#CFE3F5] active:translate-y-1 flex flex-col items-center gap-1">
            <DessinColoriage dessin={d} className="w-full rounded-[16px]" />
            <span className="titre text-[17px] leading-tight text-encre">{d.titreEn}</span>
          </button>
        ))}
      </div>
    </div>
  );
}


function JeuColoriage({ dessin, mode, onFin }: { dessin: Coloriage; mode: ModeConsigne; onFin: Fin }) {
  const [etape, setEtape] = useState(0); // numéro de la zone demandée ; = zones.length quand tout est fait (coloriage libre)
  const [couleur, setCouleur] = useState<string | null>(null);
  const [peint, setPeint] = useState<Record<string, string>>({});
  const [secoue, setSecoue] = useState(false);
  const erreurs = useRef(0);
  const plusTard = useMinuteries();
  const zone = dessin.zones[etape];
  const libre = !zone;
  useEffect(() => {
    const t = setTimeout(() => {
      if (zone) void direSuite(etape === 0 ? [...morceauxConsigne("coloriage", mode), [consigneZone(zone), "en"]] : [[consigneZone(zone), "en"]]);
      else { sonFin(); void dire("Well done!"); }
    }, etape === 0 ? 400 : 700);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- une consigne par zone
  }, [etape]);
  function toucher(id: string) {
    if (!couleur) return void direSuite(morceauxConsigne("coloriage", mode));
    if (libre) return setPeint({ ...peint, [id]: couleur });
    if (id === zone.id && couleur === zone.couleur) {
      sonBravo();
      setPeint({ ...peint, [id]: couleur });
      setEtape(etape + 1);
    } else {
      sonEssaieEncore();
      erreurs.current += 1;
      setSecoue(true);
      plusTard(() => setSecoue(false), 450);
      plusTard(() => direSuite([...morceauxConsigne("rate", mode), [consigneZone(zone), "en"]]), 400);
    }
  }
  const langue = langueFamille();
  return (
    <div className="flex flex-col items-center gap-4 w-full" data-coloriage={dessin.id} data-etape={etape} data-zone={zone?.id ?? ""} data-couleur-voulue={zone?.couleur ?? ""}>
      <Barre total={dessin.zones.length} index={etape} />
      <div className="flex items-center gap-3 w-full justify-center">
        <p className="titre text-[clamp(20px,6vw,26px)] leading-tight text-encre text-center">{zone ? consigneZone(zone) : "Well done! 🎨"}</p>
        {zone && <BoutonSon taille={56} onClick={() => dire(consigneZone(zone))} etiquette="Réécouter la consigne" />}
      </div>
      {mode !== "en" && <p className="text-[15px] font-bold text-[#3D5A78] text-center -mt-2">{zone ? `${zone[langue]} → ${zone.couleur}` : langue === "es" ? "Colorea como quieras, luego toca «Finish»." : "Colorie comme tu veux, puis touche « Finish »."}</p>}
      <DessinColoriage dessin={dessin} peint={peint} active={zone?.id} onZone={toucher} className={`w-full max-w-[340px] rounded-[26px] bg-white shadow-[0_8px_0_#CFE3F5] ${secoue ? "animate-[secoue_0.4s]" : ""}`} />
      <div className="grid grid-cols-6 gap-2 w-full" role="radiogroup" aria-label="Couleurs">
        {Object.entries(COULEURS_MOTS).map(([nom, hex]) => (
          <button key={nom} type="button" role="radio" aria-checked={couleur === nom} aria-label={nom} data-couleur={nom} onClick={() => { setCouleur(nom); void dire(nom); }} className={`aspect-square rounded-full border-[4px] ${couleur === nom ? "border-[#123A63] scale-110" : "border-white"} shadow-[0_3px_0_rgba(0,0,0,0.18)]`} style={{ background: hex }} />
        ))}
        {libre && (
          <button type="button" data-finir onClick={() => onFin({ erreurs: erreurs.current })} className="titre col-span-6 h-[64px] rounded-full bg-feuille shadow-[0_7px_0_#1C6646] text-white text-[24px] active:translate-y-1">
            Finish ✓
          </button>
        )}
      </div>
    </div>
  );
}
