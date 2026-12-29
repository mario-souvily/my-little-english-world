/**
 * Compagnon.tsx — Dessin d'un compagnon (animal) dans une couleur, en SVG.
 *
 * Dessins ORIGINAUX faits pour l'appli (ADR-005) : n'y ajoute jamais l'apparence d'un personnage existant
 * (dessin animé, marque). La couleur choisie remplit le corps ; les détails (yeux, nez) restent fixes.
 * `taille` en pixels ; `etiquette` sert aux lecteurs d'écran.
 *
 * VERSION 2 (ADR-029, choix « 3B » de Mario du 25/12/2026) : chaque animal a un CORPS entier, des yeux brillants,
 * des joues roses et un sourire (avant : une simple tête). Repère 0..100, sujet centré, pieds vers y = 96.
 * Si tu déplaces une tête, un cou ou une patte, revois REPERES dans recompenses.ts (place des accessoires)
 * et regarde la planche de contrôle ENTIÈRE (tous les animaux × tous les accessoires).
 *
 * PELAGE (ADR-040, 29/12/2026) : `pelage` pose un motif (pois, rayures, arc-en-ciel, galaxie) à la place de la couleur
 * unie. COMMENT : le dessin remplit tout avec `c` ; avec un pelage, `c` devient « url(#motif) », un motif SVG défini
 * dans CE dessin (identifiant unique par exemplaire, useId). Le motif est en repère du dessin (userSpaceOnUse) :
 * il continue d'une forme à l'autre (tête, corps, queue) au lieu de recommencer dans chacune.
 * PIÈGE : ne calcule jamais une teinte à partir de `c` (éclaircir, assombrir) : ce n'est plus forcément une couleur.
 */
import { useId } from "react";
import type { CleAnimal } from "@/metier/compagnons";
import type { ClePelage } from "@/metier/recompenses";

const NOIR = "#2D2A26";
const ROSE = "#FF6F91";

/** Œil brillant : pupille ovale + deux reflets. */
const oeil = (x: number, y: number, r = 4.6) => (
  <>
    <ellipse cx={x} cy={y} rx={r} ry={r * 1.18} fill={NOIR} />
    <circle cx={x + r * 0.34} cy={y - r * 0.42} r={r * 0.4} fill="#fff" />
    <circle cx={x - r * 0.32} cy={y + r * 0.45} r={r * 0.18} fill="#fff" />
  </>
);
const joue = (x: number, y: number, r = 4.2) => <circle cx={x} cy={y} r={r} fill={ROSE} opacity="0.5" />;
const sourire = (x: number, y: number, l = 5) => <path d={`M${x - l} ${y}q${l} ${l * 1.1} ${l * 2} 0`} stroke={NOIR} strokeWidth="2.2" fill="none" strokeLinecap="round" />;
const ombre = <ellipse cx="50" cy="96" rx="27" ry="3.5" fill="#123A63" opacity="0.12" />;

/** Le motif d'un pelage, à mettre dans les <defs> du dessin. Pois et rayures gardent la couleur choisie par l'enfant. */
function Motif({ id, pelage, couleur }: { id: string; pelage: ClePelage; couleur: string }) {
  switch (pelage) {
    case "spots":
      return (
        <pattern id={id} width="15" height="15" patternUnits="userSpaceOnUse">
          <rect width="15" height="15" fill={couleur} />
          <circle cx="4" cy="4" r="2.7" fill="#fff" opacity="0.85" /><circle cx="11.5" cy="11.5" r="2.1" fill="#fff" opacity="0.85" />
        </pattern>
      );
    case "stripes":
      return (
        <pattern id={id} width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <rect width="13" height="13" fill={couleur} />
          <rect width="5.5" height="13" fill="#fff" opacity="0.55" />
        </pattern>
      );
    case "rainbow":
      return (
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="10" y1="5" x2="95" y2="105">
          <stop offset="0" stopColor="#FF8FA3" /><stop offset="0.25" stopColor="#FFC56B" /><stop offset="0.5" stopColor="#F7E26B" /><stop offset="0.75" stopColor="#8FD98F" /><stop offset="1" stopColor="#7FB8F5" />
        </linearGradient>
      );
    case "galaxy":
      return (
        <pattern id={id} width="18" height="18" patternUnits="userSpaceOnUse">
          <rect width="18" height="18" fill="#4A3A9A" />
          <circle cx="4" cy="5" r="1.2" fill="#FFF3B0" /><circle cx="13" cy="12" r="1.6" fill="#fff" /><circle cx="9" cy="2" r="0.8" fill="#fff" />
        </pattern>
      );
  }
}

export function Compagnon({ animal, couleur, taille = 82, etiquette, pelage }: { animal: CleAnimal; couleur: string; taille?: number; etiquette?: string; /** motif posé à la place de la couleur unie (M3) */ pelage?: ClePelage }) {
  // Identifiant du motif : unique par exemplaire (plusieurs compagnons sur le même écran), sans caractère spécial.
  const idMotif = `pelage${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const c = pelage ? `url(#${idMotif})` : couleur;
  const svg = (contenu: React.ReactNode) => (
    <svg width={taille} height={taille} viewBox="0 0 100 100" role={etiquette ? "img" : undefined} aria-label={etiquette} aria-hidden={etiquette ? undefined : true}>
      {pelage && <defs><Motif id={idMotif} pelage={pelage} couleur={couleur} /></defs>}
      {contenu}
    </svg>
  );
  switch (animal) {
    case "cat":
      return svg(<>
        {ombre}
        <path d="M70 84c14 2 20-8 14-18" stroke={c} strokeWidth="7" fill="none" strokeLinecap="round" />
        <ellipse cx="50" cy="78" rx="20" ry="17" fill={c} />
        <ellipse cx="50" cy="82" rx="11" ry="10" fill="#fff" opacity="0.55" />
        <ellipse cx="40" cy="93" rx="7" ry="4.5" fill={c} /><ellipse cx="60" cy="93" rx="7" ry="4.5" fill={c} />
        <path d="M24 14 L45 30 L24 42 Z" fill={c} /><path d="M76 14 L55 30 L76 42 Z" fill={c} />
        <path d="M29 22 L39 30 L29 36 Z" fill="#FFD0E2" /><path d="M71 22 L61 30 L71 36 Z" fill="#FFD0E2" />
        <ellipse cx="50" cy="42" rx="29" ry="24" fill={c} />
        {oeil(39, 40)}{oeil(61, 40)}
        {joue(30, 49)}{joue(70, 49)}
        <path d="M47 47h6l-3 3.500z" fill={ROSE} />
        <path d="M50 50.500v2.500m0 0q-4 4-7 0m7 0q4 4 7 0" stroke={NOIR} strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <g stroke={NOIR} strokeWidth="1.5" strokeLinecap="round" opacity="0.7"><path d="M27 54l-11-2M27 57l-10 3M73 54l11-2M73 57l10 3" /></g>
      </>);
    case "dog":
      return svg(<>
        {ombre}
        <path d="M70 80c12-2 16-10 12-18" stroke={c} strokeWidth="7" fill="none" strokeLinecap="round" />
        <ellipse cx="50" cy="78" rx="20" ry="17" fill={c} />
        <ellipse cx="50" cy="82" rx="11" ry="10" fill="#fff" opacity="0.55" />
        <ellipse cx="40" cy="93" rx="7" ry="4.5" fill={c} /><ellipse cx="60" cy="93" rx="7" ry="4.5" fill={c} />
        <ellipse cx="50" cy="40" rx="27" ry="25" fill={c} />
        <ellipse cx="22" cy="42" rx="9" ry="20" fill="#6B4A2E" transform="rotate(12 22 42)" /><ellipse cx="78" cy="42" rx="9" ry="20" fill="#6B4A2E" transform="rotate(-12 78 42)" />
        <ellipse cx="50" cy="52" rx="14" ry="10.5" fill="#fff" />
        {oeil(40, 37)}{oeil(60, 37)}
        {joue(31, 48)}{joue(69, 48)}
        <ellipse cx="50" cy="47.5" rx="5" ry="3.6" fill={NOIR} />
        <path d="M44 54q6 5 12 0" stroke={NOIR} strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M47.5 56.500q2.5 6 5 0z" fill={ROSE} />
      </>);
    case "rabbit":
      return svg(<>
        {ombre}
        <circle cx="72" cy="84" r="6" fill="#fff" />
        <ellipse cx="50" cy="80" rx="19" ry="16" fill={c} />
        <ellipse cx="50" cy="84" rx="10.5" ry="9.5" fill="#fff" opacity="0.55" />
        <ellipse cx="40" cy="94" rx="7.5" ry="4" fill={c} /><ellipse cx="60" cy="94" rx="7.5" ry="4" fill={c} />
        <ellipse cx="39" cy="18" rx="7.5" ry="18" fill={c} transform="rotate(-8 39 18)" /><ellipse cx="61" cy="18" rx="7.5" ry="18" fill={c} transform="rotate(8 61 18)" />
        <ellipse cx="39" cy="19" rx="3.3" ry="12.5" fill="#FFD0E2" transform="rotate(-8 39 19)" /><ellipse cx="61" cy="19" rx="3.3" ry="12.5" fill="#FFD0E2" transform="rotate(8 61 19)" />
        <ellipse cx="50" cy="50" rx="25" ry="22" fill={c} />
        {oeil(40.5, 47)}{oeil(59.5, 47)}
        {joue(31, 56)}{joue(69, 56)}
        <ellipse cx="50" cy="54.5" rx="3.2" ry="2.3" fill={ROSE} />
        <path d="M50 57v2m0 0q-3.5 3.5-6 0m6 0q3.5 3.5 6 0" stroke={NOIR} strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <rect x="48" y="60.5" width="4" height="4" rx="1" fill="#fff" stroke={NOIR} strokeWidth="0.8" />
      </>);
    case "unicorn":
      return svg(<g transform="translate(0 2) scale(0.8333)">
        <ellipse cx="60" cy="112" rx="32" ry="4.5" fill="#123A63" opacity="0.12" />
        <path d="M92 84c14-2 18 10 10 20-2-8-8-10-14-8z" fill="#8FD3FF" /><path d="M90 80c16-8 24 6 16 16-2-8-10-10-18-6z" fill="#FF8FC8" />
        <ellipse cx="62" cy="88" rx="28" ry="22" fill={c} />
        <ellipse cx="62" cy="94" rx="15" ry="12" fill="#fff" opacity="0.55" />
        <rect x="40" y="98" width="11" height="14" rx="5.5" fill={c} /><rect x="72" y="98" width="11" height="14" rx="5.5" fill={c} />
        <rect x="40" y="107" width="11" height="6" rx="3" fill="#FFD66B" /><rect x="72" y="107" width="11" height="6" rx="3" fill="#FFD66B" />
        <path d="M30 30c-14 6-18 26-10 42 2-12 8-18 16-22z" fill="#FF8FC8" /><path d="M36 24c-12 8-12 24-6 36 2-10 8-16 14-20z" fill="#8FD3FF" /><path d="M44 20c-8 6-8 18-4 26 2-8 6-12 12-14z" fill="#C9A7F5" />
        <path d="M58 6l8 26H50z" fill="#FFD66B" /><path d="M54.5 20l8 3M52.5 26l11 4" stroke="#E8A93A" strokeWidth="2" strokeLinecap="round" />
        <path d="M38 34l4-14 10 10z" fill={c} /><path d="M41 31l2-7 5 5z" fill="#FFD0E2" />
        <path d="M82 34l-4-14-10 10z" fill={c} /><path d="M79 31l-2-7-5 5z" fill="#FFD0E2" />
        <ellipse cx="60" cy="52" rx="27" ry="25" fill={c} />
        <ellipse cx="60" cy="65" rx="15" ry="10" fill="#FFD0E2" />
        {oeil(48, 50, 5.5)}{oeil(72, 50, 5.5)}
        {joue(40, 60, 4.5)}{joue(80, 60, 4.5)}
        <path d="M54 66q6 6 12 0" stroke={NOIR} strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <circle cx="55" cy="62" r="1.3" fill="#C2577B" /><circle cx="65" cy="62" r="1.3" fill="#C2577B" />
      </g>);
    case "wolf":
      return svg(<>
        {ombre}
        <path d="M68 84c10 6 22 0 20-14-4 6-10 6-16 2z" fill={c} /><path d="M82 82c4-2 6-6 6-12-3 4-6 5-9 4z" fill="#fff" opacity="0.8" />
        <ellipse cx="50" cy="78" rx="20" ry="17" fill={c} />
        <ellipse cx="50" cy="83" rx="11" ry="10" fill="#fff" opacity="0.6" />
        <ellipse cx="40" cy="93" rx="7" ry="4.5" fill={c} /><ellipse cx="60" cy="93" rx="7" ry="4.5" fill={c} />
        <path d="M22 8 L44 28 L24 40 Z" fill={c} /><path d="M78 8 L56 28 L76 40 Z" fill={c} />
        <path d="M27 17 L38 28 L28 34 Z" fill="#FFD0E2" /><path d="M73 17 L62 28 L72 34 Z" fill="#FFD0E2" />
        <path d="M18 40 Q50 14 82 40 Q84 52 70 60 Q50 72 30 60 Q16 52 18 40 Z" fill={c} />
        <path d="M34 50 Q50 42 66 50 Q62 64 50 66 Q38 64 34 50 Z" fill="#fff" opacity="0.85" />
        {oeil(38, 39)}{oeil(62, 39)}
        {joue(27, 48)}{joue(73, 48)}
        <ellipse cx="50" cy="51" rx="5" ry="3.6" fill={NOIR} />
        {sourire(50, 57, 5)}
      </>);
    case "fish":
      return svg(<>
        <circle cx="12" cy="22" r="3.5" fill="none" stroke="#9CC9EC" strokeWidth="1.8" /><circle cx="20" cy="12" r="2.2" fill="none" stroke="#9CC9EC" strokeWidth="1.5" />
        <path d="M68 52 L94 30 Q88 52 94 74 Z" fill={c} />
        <path d="M40 28 Q52 12 62 30 Z" fill={c} /><path d="M40 74 Q50 88 60 74 Z" fill={c} />
        <ellipse cx="44" cy="52" rx="34" ry="25" fill={c} />
        <ellipse cx="42" cy="60" rx="22" ry="12" fill="#fff" opacity="0.35" />
        <path d="M56 40q7 12 0 24M66 44q5 8 0 16" stroke="#fff" strokeWidth="2.5" fill="none" opacity="0.6" strokeLinecap="round" />
        <path d="M46 56q10 2 12 12-10 0-12-12z" fill="#fff" opacity="0.5" />
        {oeil(26, 46, 5.5)}
        {joue(32, 58, 4.5)}
        <path d="M13 58q6 6 12 1" stroke={NOIR} strokeWidth="2.2" fill="none" strokeLinecap="round" />
      </>);
    case "bee":
      return svg(<>
        {ombre}
        <ellipse cx="34" cy="40" rx="13" ry="19" fill="#DDF1FF" stroke="#9CC9EC" strokeWidth="2" transform="rotate(-24 34 40)" />
        <ellipse cx="66" cy="40" rx="13" ry="19" fill="#DDF1FF" stroke="#9CC9EC" strokeWidth="2" transform="rotate(24 66 40)" />
        <path d="M50 92l-3 5h6z" fill={NOIR} />
        <ellipse cx="50" cy="72" rx="22" ry="21" fill={c} />
        <path d="M30 64q20 8 40 0v7q-20 8-40 0zM31 78q19 8 38 0l-2 7q-17 7-34 0z" fill={NOIR} />
        <path d="M42 12q-4-8-10-8M58 12q4-8 10-8" stroke={NOIR} strokeWidth="2.2" fill="none" strokeLinecap="round" /><circle cx="31" cy="4" r="2.5" fill={NOIR} /><circle cx="69" cy="4" r="2.5" fill={NOIR} />
        <circle cx="50" cy="34" r="22" fill={c} />
        {oeil(41, 32)}{oeil(59, 32)}
        {joue(33, 41)}{joue(67, 41)}
        {sourire(50, 41, 5)}
      </>);
    case "butterfly":
      return svg(<>
        <ellipse cx="27" cy="40" rx="22" ry="21" fill={c} /><ellipse cx="73" cy="40" rx="22" ry="21" fill={c} />
        <ellipse cx="31" cy="74" rx="16" ry="15" fill={c} /><ellipse cx="69" cy="74" rx="16" ry="15" fill={c} />
        <circle cx="25" cy="38" r="8" fill="#fff" opacity="0.6" /><circle cx="75" cy="38" r="8" fill="#fff" opacity="0.6" />
        <circle cx="30" cy="76" r="5" fill="#fff" opacity="0.6" /><circle cx="70" cy="76" r="5" fill="#fff" opacity="0.6" />
        <circle cx="14" cy="48" r="3" fill="#FFD66B" /><circle cx="86" cy="48" r="3" fill="#FFD66B" />
        <rect x="44" y="40" width="12" height="50" rx="6" fill="#6B4A2E" />
        <path d="M45 16q-5-10-12-11M55 16q5-10 12-11" stroke="#6B4A2E" strokeWidth="2.2" fill="none" strokeLinecap="round" /><circle cx="32" cy="5" r="2.5" fill="#6B4A2E" /><circle cx="68" cy="5" r="2.5" fill="#6B4A2E" />
        <circle cx="50" cy="30" r="15" fill="#FFE2C4" />
        {oeil(44.5, 28, 3.6)}{oeil(55.5, 28, 3.6)}
        {joue(39, 34, 3)}{joue(61, 34, 3)}
        {sourire(50, 34, 3.5)}
      </>);
    case "turtle":
      return svg(<>
        {ombre}
        <path d="M14 78q-8 2-10 8 8 0 12-4z" fill="#9BCB8A" />
        <ellipse cx="26" cy="88" rx="9" ry="6.5" fill="#9BCB8A" /><ellipse cx="60" cy="88" rx="9" ry="6.5" fill="#9BCB8A" />
        <path d="M68 70 Q72 52 82 50 L88 64 Q80 78 70 80 Z" fill="#9BCB8A" />
        <circle cx="82" cy="46" r="15" fill="#9BCB8A" />
        <path d="M8 82 Q10 40 42 38 Q74 40 76 82 Z" fill={c} />
        <path d="M8 82h68v3q-34 6-68 0z" fill="#fff" opacity="0.5" />
        <g fill="#fff" opacity="0.4"><path d="M34 46h16l5 12-13 8-13-8z" /><path d="M18 64l9-4 12 8-2 12H18z" /><path d="M66 64l-9-4-12 8 2 12h19z" /></g>
        {oeil(78, 44, 3.8)}{oeil(89, 44, 3.8)}
        {joue(73, 51, 3)}{joue(93, 51, 2.6)}
        {sourire(83.5, 51, 3.5)}
      </>);
  }
}
