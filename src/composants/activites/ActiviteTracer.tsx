"use client";
/**
 * ActiviteTracer.tsx — Niveau 4 : tracer les lettres (majuscule puis minuscule) et les chiffres avec le doigt.
 *
 * COMMENT C'EST VÉRIFIÉ (sans données de tracé) : la lettre est dessinée en gris, en très grand ; ce dessin sert
 * aussi de MASQUE. Quand l'enfant lève le doigt, on mesure :
 *   - la part de la lettre recouverte par son trait (il en faut COUVERTURE au moins) ;
 *   - la part de son trait tombée hors de la lettre (pas plus de DEHORS).
 * Les seuils sont volontairement larges : un enfant de 6 ans doit réussir en suivant la forme, sans précision.
 * Après deux effacements sur la même lettre, le seuil baisse encore (on ne bloque jamais un enfant).
 * LIMITE CONNUE : l'appli ne vérifie ni le SENS ni l'ORDRE des traits (elle n'a pas ces données) ; le parent montre
 * le geste la première fois. Écrit dans le tutoriel et dans l'ADR-033.
 * POLICE : celle des titres (Baloo 2, arrondie, lettres d'imprimerie). On attend qu'elle soit chargée avant de
 * dessiner (document.fonts.load), sinon le masque serait fait avec une autre police que celle affichée.
 * PIÈGE : `touch-action: none` sur la zone, sinon le navigateur fait défiler la page pendant le tracé.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { BoutonSon } from "@/composants/BoutonSon";
import { morceauxConsigne, sousTitre } from "@/metier/consignes";
import { sonBravo } from "@/metier/sons";
import { dire, direSuite } from "@/metier/voix";
import { pointsAvancement, type PropsActivite } from "./commun";

const COTE = 320; // côté de la zone de tracé, en pixels CSS
const PINCEAU = 30;
const COUVERTURE = 0.62;
const DEHORS = 0.45;
const CHIFFRES: Record<string, string> = { "0": "zero", "1": "one", "2": "two", "3": "three", "4": "four", "5": "five", "6": "six", "7": "seven", "8": "eight", "9": "nine" };
/** Ce que la voix dit pour un caractère : le nom de la lettre (majuscule) ou le chiffre en toutes lettres. */
const nomDe = (c: string) => CHIFFRES[c] ?? c.toUpperCase();

export function ActiviteTracer({ lettres, mode, onFin }: PropsActivite & { lettres: string[] }) {
  const [index, setIndex] = useState(0);
  const [gagne, setGagne] = useState(false);
  const [pret, setPret] = useState(false);
  const toile = useRef<HTMLCanvasElement | null>(null);
  const fond = useRef<HTMLCanvasElement | null>(null);
  const masque = useRef<Uint8ClampedArray | null>(null);
  const trace = useRef(false);
  const dernier = useRef<{ x: number; y: number } | null>(null);
  const effacements = useRef(0);
  const erreurs = useRef(0);
  const minuterie = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (minuterie.current) clearTimeout(minuterie.current); }, []);
  const lettre = lettres[index];

  /** Dessine le modèle gris et prépare le masque (alpha du dessin, à l'échelle 1). */
  const preparer = useCallback(async () => {
    const c = toile.current;
    if (!c || !lettre) return;
    const famille = getComputedStyle(document.body).getPropertyValue("--font-titre").trim() || "system-ui";
    const police = `800 ${Math.round(COTE * 0.78)}px ${famille}, system-ui, sans-serif`;
    try { await document.fonts.load(police, lettre); } catch { /* police absente : celle du système fera l'affaire */ }
    const dessiner = (ctx: CanvasRenderingContext2D, couleur: string) => {
      ctx.clearRect(0, 0, COTE, COTE);
      ctx.font = police;
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = couleur;
      ctx.fillText(lettre, COTE / 2, COTE * 0.76);
    };
    const hors = document.createElement("canvas");
    hors.width = COTE;
    hors.height = COTE;
    const h = hors.getContext("2d", { willReadFrequently: true });
    if (!h) return;
    dessiner(h, "#000");
    masque.current = h.getImageData(0, 0, COTE, COTE).data;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    c.width = COTE * ratio;
    c.height = COTE * ratio;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, COTE, COTE);
    const f = fond.current;
    const fctx = f?.getContext("2d");
    if (f && fctx) {
      f.width = COTE * ratio;
      f.height = COTE * ratio;
      fctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      dessiner(fctx, "#D5DEE8");
    }
    setPret(true);
  }, [lettre]);

  useEffect(() => {
    setPret(false);
    effacements.current = 0;
    void preparer();
    const t = setTimeout(() => direSuite(index === 0 ? [...morceauxConsigne("tracer", mode), [nomDe(lettre), "en"]] : [[nomDe(lettre), "en"]]), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- une préparation par lettre
  }, [index]);
  if (!lettre) return null;

  const point = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * COTE, y: ((e.clientY - r.top) / r.height) * COTE };
  };
  function trait(a: { x: number; y: number }, b: { x: number; y: number }) {
    const ctx = toile.current?.getContext("2d");
    if (!ctx) return;
    ctx.strokeStyle = "#7E57C2";
    ctx.lineWidth = PINCEAU;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  /** Mesure le tracé : [part de la lettre couverte, part du trait hors de la lettre]. */
  function mesurer(): [number, number] {
    const c = toile.current;
    const m = masque.current;
    const ctx = c?.getContext("2d", { willReadFrequently: true });
    if (!c || !m || !ctx) return [0, 1];
    const ratio = c.width / COTE;
    const peint = ctx.getImageData(0, 0, c.width, c.height).data;
    let lettrePx = 0, couvert = 0, peintPx = 0, dehors = 0;
    for (let y = 0; y < COTE; y += 3)
      for (let x = 0; x < COTE; x += 3) {
        const dansLettre = m[(y * COTE + x) * 4 + 3] > 80;
        const px = Math.min(c.width - 1, Math.round(x * ratio));
        const py = Math.min(c.height - 1, Math.round(y * ratio));
        const estPeint = peint[(py * c.width + px) * 4 + 3] > 80;
        if (dansLettre) lettrePx++;
        if (estPeint) peintPx++;
        if (dansLettre && estPeint) couvert++;
        if (!dansLettre && estPeint) dehors++;
      }
    return [lettrePx ? couvert / lettrePx : 0, peintPx ? dehors / peintPx : 1];
  }
  function verifier() {
    if (gagne) return;
    const [couverture, dehors] = mesurer();
    const facile = effacements.current >= 2;
    toile.current?.setAttribute("data-couverture", couverture.toFixed(2));
    if (couverture >= (facile ? 0.4 : COUVERTURE) && dehors <= (facile ? 0.7 : DEHORS)) {
      sonBravo();
      setGagne(true);
      void dire(nomDe(lettre));
      minuterie.current = setTimeout(() => {
        setGagne(false);
        if (index + 1 < lettres.length) setIndex(index + 1);
        else onFin({ resultats: [], erreurs: erreurs.current });
      }, 1500);
    }
  }
  function effacer() {
    const c = toile.current;
    c?.getContext("2d")?.clearRect(0, 0, COTE, COTE);
    effacements.current += 1;
    erreurs.current += 1;
  }

  return (
    <div className="flex flex-col items-center gap-4 w-full" data-activite="tracer" data-lettre={lettre} data-pret={pret ? "1" : "0"}>
      <div className="flex gap-1.5 w-full">{pointsAvancement(lettres.length, index).map((c, k) => <span key={k} className={`h-3 flex-1 rounded-full ${c}`} />)}</div>
      <div className="flex items-center gap-4">
        <h1 className="titre text-[30px] leading-none text-encre">Trace it!</h1>
        <BoutonSon taille={60} onClick={() => dire(nomDe(lettre))} etiquette="Écouter le nom de la lettre" />
      </div>
      {mode !== "en" && <p className="text-[15px] font-bold text-[#3D5A78] text-center -mt-2">{sousTitre("tracer", mode)}</p>}
      <div className={`relative rounded-[34px] bg-white shadow-[0_8px_0_#CFE3F5] border-[5px] ${gagne ? "border-feuille" : "border-transparent"}`} style={{ width: "min(100%, 340px)", aspectRatio: "1 / 1" }}>
        {/* Le modèle : la lettre en gris clair, sous la toile, dessinée par la MÊME fonction que le masque (alignement exact). */}
        <canvas ref={fond} aria-hidden="true" className="absolute inset-0 w-full h-full rounded-[28px]" />
        <canvas
          ref={toile}
          aria-label={`Trace ${lettre}`}
          className="absolute inset-0 w-full h-full rounded-[28px]"
          style={{ touchAction: "none" }}
          onPointerDown={(e) => { if (gagne) return; e.currentTarget.setPointerCapture(e.pointerId); trace.current = true; dernier.current = point(e); trait(dernier.current, dernier.current); }}
          onPointerMove={(e) => { if (!trace.current || !dernier.current) return; const p = point(e); trait(dernier.current, p); dernier.current = p; }}
          onPointerUp={() => { trace.current = false; dernier.current = null; verifier(); }}
          onPointerCancel={() => { trace.current = false; dernier.current = null; }}
        />
      </div>
      <div className="flex items-center gap-3 w-full">
        <button type="button" data-effacer onClick={effacer} className="titre flex-1 h-[64px] rounded-full bg-white shadow-[0_6px_0_#CFE3F5] text-encre text-[22px] active:translate-y-1">↺ Again</button>
        <button type="button" data-passer onClick={() => { erreurs.current += 1; if (index + 1 < lettres.length) setIndex(index + 1); else onFin({ resultats: [], erreurs: erreurs.current }); }} className="titre h-[64px] px-6 rounded-full bg-white/70 text-[#3D5A78] text-[18px] active:translate-y-1">Skip →</button>
      </div>
    </div>
  );
}
