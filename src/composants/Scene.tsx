"use client";
/**
 * Scene.tsx — Image d'une « petite phrase » (Hello!, Thank you!…) : le compagnon de l'enfant, avec une bulle qui
 * contient le pictogramme de la phrase (ADR-029, choix « 5B »).
 * POURQUOI un pictogramme et pas le texte dans la bulle : dans les jeux, l'enfant doit distinguer deux phrases
 * SANS savoir lire ; deux bulles de texte seraient deux images identiques pour lui.
 * QUEL COMPAGNON : celui de l'enfant dont la clé est dans l'adresse (/lecon/<enfant>/…) ; ailleurs (jeu à deux,
 * espace parent) ou avant le chargement : le chat rose. Lu après l'affichage (le stockage n'existe pas à l'export).
 *
 * TABLEAUX (ADR-040, choix « 1B, 2B, 3B » de Mario du 29/12/2026) : Hello!, Bye-bye! et Goodbye! avaient presque la même
 * image (la même main qui salue ; Bye-bye et Goodbye : la même porte). Ces trois phrases sont maintenant de vraies
 * petites scènes dessinées, jouées par le compagnon de l'enfant et un ami :
 *   - "hello"   : deux amis se retrouvent dehors, le soleil brille, ils se font signe ;
 *   - "byebye"  : l'ami part en bus et fait coucou par la vitre ;
 *   - "goodbye" : le soir, le compagnon passe la porte, son sac sur le dos, la lune est levée.
 * RÈGLE pour garder ces trois images DISTINCTES : le soleil et la rencontre ne sont que dans Hello, le bus que dans
 * Bye-bye, la porte et la nuit que dans Goodbye. N'ajoute pas de porte à Bye-bye ni de main seule dans une bulle.
 * Chaque tableau = un fond SVG, le ou les compagnons posés dessus (HTML, en %), puis un premier plan SVG (repère 300).
 */
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Compagnon } from "@/composants/Compagnon";
import { estEmplacement } from "@/donnees/enfants";
import { lireCompagnon, surChangement } from "@/donnees/stockage";
import { hexDe, type ChoixCompagnon, type CleAnimal } from "@/metier/compagnons";

const NEUTRE: ChoixCompagnon = { animal: "cat", couleur: "pink" };
export type CleTableau = "hello" | "byebye" | "goodbye";
/** L'ami des tableaux : Max le chien (dialogues) ; si le compagnon de l'enfant est déjà un chien, un chat roux. */
const amiDe = (animal: CleAnimal): { animal: CleAnimal; couleur: string } => (animal === "dog" ? { animal: "cat", couleur: "#F5A65B" } : { animal: "dog", couleur: "#D9A066" });
/** Une patte levée qui fait signe : la patte et deux petits arcs (repère 300). `sens` = -1 : vers la gauche. */
const salut = (x: number, y: number, c: string, sens = 1) => (
  <>
    <ellipse cx={x} cy={y} rx="11" ry="13" fill={c} transform={`rotate(${-25 * sens} ${x} ${y})`} />
    <path d={`M${x + 14 * sens} ${y - 16}q${9 * sens} 7 ${7 * sens} 18M${x + 24 * sens} ${y - 22}q${12 * sens} 10 ${9 * sens} 26`} stroke="#4F8CFF" strokeWidth="4" fill="none" strokeLinecap="round" />
  </>
);
/** Pose un compagnon dans le tableau : coin haut gauche x, y et côté, dans le repère 300. */
const pose = (x: number, y: number, cote: number): React.CSSProperties => ({ position: "absolute", left: `${x / 3}%`, top: `${y / 3}%`, width: `${cote / 3}%`, height: `${cote / 3}%` });
const calque = (contenu: React.ReactNode) => (
  <svg viewBox="0 0 300 300" className="absolute inset-0 w-full h-full" aria-hidden="true">
    {contenu}
  </svg>
);

function Tableau({ quoi, choix, taille }: { quoi: CleTableau; choix: ChoixCompagnon; taille: number }) {
  const c = hexDe(choix.couleur);
  const ami = amiDe(choix.animal);
  const moi = (x: number, y: number, cote: number) => (
    <span style={pose(x, y, cote)}>
      <Compagnon animal={choix.animal} couleur={c} taille={(taille * cote) / 300} />
    </span>
  );
  const lui = (x: number, y: number, cote: number) => (
    <span style={pose(x, y, cote)}>
      <Compagnon animal={ami.animal} couleur={ami.couleur} taille={(taille * cote) / 300} />
    </span>
  );
  const cadre = (fond: string, contenu: React.ReactNode) => (
    <span aria-hidden="true" className="relative block shrink-0 overflow-hidden" style={{ width: taille, height: taille, borderRadius: "11%", background: fond }} data-scene={quoi}>
      {contenu}
    </span>
  );
  if (quoi === "hello")
    return cadre("#DFF1FF", <>
      {calque(<>
        <rect y="232" width="300" height="68" fill="#BFE8B0" />
        <g stroke="#FFB300" strokeWidth="5" strokeLinecap="round">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <line key={a} x1="58" y1="25" x2="58" y2="14" transform={`rotate(${a} 58 58)`} />
          ))}
        </g>
        <circle cx="58" cy="58" r="26" fill="#FFD23F" />
      </>)}
      {moi(4, 96, 150)}
      {lui(158, 112, 132)}
      {calque(<>{salut(150, 150, c)}{salut(160, 205, ami.couleur, -1)}</>)}
    </>);
  if (quoi === "byebye")
    return cadre("#DFF1FF", <>
      {calque(<>
        <rect y="226" width="300" height="74" fill="#9AA5B1" />
        <path d="M10 262h40M80 262h40M150 262h40M220 262h40" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
        <g stroke="#9FB4E8" strokeWidth="5" strokeLinecap="round"><path d="M128 130h18M122 160h24M130 190h16" /></g>
        <rect x="152" y="92" width="150" height="136" rx="22" fill="#FFC531" /><rect x="152" y="186" width="150" height="14" fill="#F29D1D" />
        <rect x="166" y="110" width="64" height="62" rx="10" fill="#EAF6FF" /><rect x="240" y="110" width="50" height="62" rx="10" fill="#EAF6FF" />
      </>)}
      {/* l'ami derrière la vitre : coupé au bord de la fenêtre */}
      <span className="overflow-hidden" style={{ ...pose(166, 110, 64), height: `${62 / 3}%`, borderRadius: "16%" }}>
        <span className="absolute" style={{ left: "-5%", top: "-6%" }}>
          <Compagnon animal={ami.animal} couleur={ami.couleur} taille={(taille * 70) / 300} />
        </span>
      </span>
      {calque(<>
        <rect x="166" y="110" width="64" height="62" rx="10" fill="none" stroke="#123A63" strokeWidth="3" /><rect x="240" y="110" width="50" height="62" rx="10" fill="none" stroke="#123A63" strokeWidth="3" />
        {salut(222, 152, ami.couleur)}
        <circle cx="186" cy="230" r="19" fill="#2D2A26" /><circle cx="186" cy="230" r="8" fill="#C9D3DF" /><circle cx="268" cy="230" r="19" fill="#2D2A26" /><circle cx="268" cy="230" r="8" fill="#C9D3DF" />
      </>)}
      {moi(0, 118, 128)}
      {calque(salut(112, 150, c))}
    </>);
  return cadre("#FFE9C7", <>
    {calque(<>
      <rect y="240" width="300" height="60" fill="#E8C9A0" />
      <rect x="82" y="38" width="126" height="204" fill="#1B2A5C" />
      <g fill="#FFF3B0">
        {[[126, 70, 2.5], [150, 110, 2], [176, 58, 2], [206, 120, 2.5], [132, 150, 2], [198, 170, 2]].map(([x, y, r]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />
        ))}
      </g>
      <circle cx="178" cy="84" r="17" fill="#FFE08A" /><circle cx="186" cy="78" r="15" fill="#1B2A5C" />
      <rect x="82" y="38" width="126" height="204" fill="none" stroke="#8B5A2B" strokeWidth="8" />
      <path d="M208 38 L260 54 L260 258 L208 242 Z" fill="#C98B4A" stroke="#8B5A2B" strokeWidth="4" strokeLinejoin="round" /><circle cx="248" cy="152" r="6" fill="#FFD66B" />
      <rect x="74" y="176" width="46" height="56" rx="14" fill="#4F8CFF" /><rect x="82" y="200" width="30" height="22" rx="7" fill="#8FB8FF" /><path d="M84 178q13-16 26 0" stroke="#2F6BE0" strokeWidth="5" fill="none" strokeLinecap="round" />
    </>)}
    {moi(78, 112, 134)}
    {calque(<><path d="M118 196q22 12 20 38" stroke="#2F6BE0" strokeWidth="6" fill="none" strokeLinecap="round" />{salut(216, 168, c)}</>)}
  </>);
}

export function Scene({ image, taille = 120, tableau }: { image: string; taille?: number; /** scène dessinée à la place de la bulle (Hello!, Bye-bye!, Goodbye!) */ tableau?: CleTableau }) {
  const enfant = usePathname().split("/").filter(Boolean)[1];
  const [choix, setChoix] = useState<ChoixCompagnon>(NEUTRE);
  useEffect(() => {
    if (!enfant || !estEmplacement(enfant)) return;
    const lire = () => setChoix(lireCompagnon(enfant));
    lire();
    return surChangement(lire);
  }, [enfant]);
  if (tableau) return <Tableau quoi={tableau} choix={choix} taille={taille} />;
  const bulle = taille * 0.56;
  return (
    <span aria-hidden="true" className="relative block shrink-0" style={{ width: taille, height: taille }} data-scene>
      <span className="absolute left-0 bottom-0">
        <Compagnon animal={choix.animal} couleur={hexDe(choix.couleur)} taille={taille * 0.66} />
      </span>
      <span className="absolute right-0 top-0 bg-white flex items-center justify-center" style={{ width: bulle, height: bulle, borderRadius: "46% 46% 46% 12%", border: `${Math.max(2, taille * 0.025)}px solid #123A63`, boxSizing: "border-box" }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- export statique : image déjà à la bonne taille */}
        <img src={image} alt="" draggable={false} className="select-none" style={{ width: "78%", height: "78%", objectFit: "contain" }} />
      </span>
    </span>
  );
}
