/**
 * Piece.tsx — Le DÉCOR dessiné de chaque pièce de la maison (ADR-040, M1) : salon, jardin, chambre, cuisine, salle de
 * bains. Dessins originaux, en SVG, étirés sur toute la pièce (repère 160 × 120, rapport 4/3).
 *
 * CE QUI DÉPEND DE CES DESSINS : les repères des objets (recompenses.ts, MEUBLES et MEUBLES_PIECES). Chaque décor a
 * des SUPPORTS où les objets se posent ; si tu en déplaces un, déplace les objets qui vont dessus :
 * - salon : le mur s'arrête à 63 % de la hauteur ;
 * - jardin : l'herbe commence à 52 % ; rien d'autre (les objets sont posés dans l'herbe ou dans le ciel) ;
 * - chambre : une petite table à droite, plateau à 65 % (le réveil se pose dessus) ;
 * - cuisine : une étagère au mur, planche à 25 % (biscuit, pomme, petit gâteau), et un plan de travail, dessus à 54 %
 *   (théière, pizza, gâteau) ;
 * - salle de bains : un petit meuble à droite, dessus à 65 % (savon, brosse à dents).
 * Le milieu du bas reste vide dans tous les décors : le compagnon s'y tient (Maison.tsx).
 */
import type { ClePiece } from "@/metier/recompenses";

const colonnes = (xs: number[], l: number, h: number, couleur: string) => (
  <g fill={couleur}>
    {xs.map((x) => (
      <rect key={x} x={x} width={l} height={h} />
    ))}
  </g>
);
const tapis = (a: string, b: string, c: string) => (
  <>
    <ellipse cx="80" cy="106" rx="34" ry="9" fill={a} />
    <ellipse cx="80" cy="106" rx="26" ry="6.5" fill={b} />
    <ellipse cx="80" cy="106" rx="16" ry="4" fill={c} />
  </>
);

function decor(piece: ClePiece) {
  switch (piece) {
    case "salon":
      // Pièce illustrée (ADR-029, choix « 4B ») : papier peint rayé, plinthe, parquet, tapis.
      return (
        <>
          <rect width="160" height="76" fill="#D9EEFB" />
          {colonnes([8, 32, 56, 80, 104, 128, 152], 8, 76, "#C7E4F6")}
          <rect y="72" width="160" height="5" fill="#fff" />
          <rect y="77" width="160" height="43" fill="#E6C08A" />
          <g stroke="#D3A96E" strokeWidth="1.2">
            <path d="M0 88h160M0 100h160M0 111h160" />
            <path d="M30 77v11M90 77v11M130 77v11M60 88v12M110 88v12M20 100v11M80 100v11M140 100v11M50 111v9M120 111v9" />
          </g>
          {tapis("#A77BE0", "#C9A7F5", "#F4EEFF")}
        </>
      );
    case "p-garden":
      return (
        <>
          <rect width="160" height="64" fill="#BFE6F5" />
          <circle cx="136" cy="16" r="9" fill="#FFD23F" />
          <g fill="#fff" opacity="0.9">
            <ellipse cx="34" cy="14" rx="13" ry="4.5" /><ellipse cx="42" cy="11" rx="8" ry="4.5" />
            <ellipse cx="98" cy="24" rx="11" ry="4" /><ellipse cx="104" cy="21" rx="7" ry="4" />
          </g>
          {/* la clôture, au fond */}
          <g fill="#fff" stroke="#DCE8EF" strokeWidth="0.6">
            {Array.from({ length: 16 }, (_, i) => (
              <path key={i} d={`M${i * 10.4 + 1} 64v-13l3.200-3.500l3.200 3.500v13z`} />
            ))}
            <rect x="0" y="54" width="160" height="2.4" /><rect x="0" y="59.5" width="160" height="2.4" />
          </g>
          <rect y="62" width="160" height="58" fill="#8FD98F" />
          <path d="M0 62q40-5 80 0t80 0v6H0z" fill="#A6E3A1" />
          {/* le chemin de dalles */}
          <g fill="#E9DFC8">
            <ellipse cx="80" cy="110" rx="20" ry="6" /><ellipse cx="80" cy="96" rx="14" ry="4.2" /><ellipse cx="80" cy="85" rx="10" ry="3" /><ellipse cx="80" cy="76.500" rx="7" ry="2.2" />
          </g>
          <g stroke="#6FC27A" strokeWidth="1.2" strokeLinecap="round">
            <path d="M22 100l-2-5M24 100l1-5M118 112l-2-5M120 112l1-5M134 78l-2-4M136 78l1-4M40 74l-2-4M42 74l1-4" />
          </g>
        </>
      );
    case "p-bedroom":
      return (
        <>
          <rect width="160" height="76" fill="#EADFFB" />
          <g fill="#D7C5F5">
            {[[12, 12], [40, 34], [64, 10], [104, 16], [142, 12], [128, 44], [18, 54], [58, 52], [150, 58]].map(([x, y]) => (
              <path key={`${x}-${y}`} d={`M${x} ${y - 4}l1.200 2.700 2.900.300-2.200 2 .600 2.900-2.500-1.500-2.500 1.500.600-2.900-2.200-2 2.900-.300z`} />
            ))}
          </g>
          {/* la fenêtre : le ciel du soir */}
          <rect x="66" y="12" width="28" height="30" rx="3" fill="#33407A" stroke="#fff" strokeWidth="2.4" />
          <path d="M80 12v30M66 27h28" stroke="#fff" strokeWidth="1.6" />
          <circle cx="87" cy="20" r="3.200" fill="#FFE08A" /><circle cx="88.500" cy="19" r="2.700" fill="#33407A" />
          <rect y="72" width="160" height="5" fill="#fff" />
          <rect y="77" width="160" height="43" fill="#E9C9A0" />
          <g stroke="#D6B182" strokeWidth="1.2">
            <path d="M0 88h160M0 100h160M0 111h160" />
            <path d="M26 77v11M86 77v11M134 77v11M56 88v12M114 88v12M22 100v11M78 100v11M144 100v11M48 111v9M124 111v9" />
          </g>
          {/* la petite table : plateau à 65 % */}
          <rect x="124" y="78" width="28" height="4" rx="1.500" fill="#B98A5A" />
          <rect x="127" y="82" width="3" height="20" fill="#A37748" /><rect x="146" y="82" width="3" height="20" fill="#A37748" />
          <rect x="127" y="88" width="22" height="7" rx="1.500" fill="#C99B6B" /><circle cx="138" cy="91.500" r="1.200" fill="#8A6238" />
          {tapis("#F58FB5", "#FAB9D1", "#FFF0F5")}
        </>
      );
    case "p-kitchen":
      return (
        <>
          <rect width="160" height="76" fill="#FFF3C9" />
          <g stroke="#F6E3A1" strokeWidth="1">
            <path d="M0 12h160M0 24h160M0 36h160M0 48h160M0 60h160" />
            {Array.from({ length: 13 }, (_, i) => (
              <path key={i} d={`M${i * 13 + 6} 0v76`} />
            ))}
          </g>
          {/* l'étagère : planche à 25 % */}
          <rect x="14" y="30" width="132" height="3.200" rx="1.200" fill="#B98A5A" />
          <path d="M22 33.200l3 5h-3zM138 33.200l-3 5h3z" fill="#A37748" />
          {/* le plan de travail : dessus à 54 %, placards en dessous */}
          <rect x="0" y="64" width="160" height="5" fill="#8FA9B8" />
          <rect x="0" y="69" width="160" height="19" fill="#5BA8F0" />
          <g stroke="#3F86CE" strokeWidth="1">
            <path d="M32 69v19M64 69v19M96 69v19M128 69v19" />
          </g>
          <g fill="#fff">
            {[16, 48, 80, 112, 144].map((x) => (
              <rect key={x} x={x - 4} y="72" width="8" height="2.200" rx="1.100" />
            ))}
          </g>
          {/* le carrelage en damier */}
          <rect y="88" width="160" height="32" fill="#FBFBFB" />
          <g fill="#F4C7A1">
            {Array.from({ length: 3 }, (_, l) => Array.from({ length: 10 }, (_, c) => ((l + c) % 2 === 0 ? <rect key={`${l}-${c}`} x={c * 16} y={88 + l * 10.670} width="16" height="10.670" /> : null)))}
          </g>
        </>
      );
    case "p-bathroom":
      return (
        <>
          <rect width="160" height="76" fill="#D5F0F2" />
          <g stroke="#BFE4E8" strokeWidth="1">
            <path d="M0 12.500h160M0 25h160M0 37.500h160M0 50h160M0 62.500h160" />
            {Array.from({ length: 13 }, (_, i) => (
              <path key={i} d={`M${i * 13 + 6} 0v76`} />
            ))}
          </g>
          <rect y="42" width="160" height="4" fill="#7FCBD3" />
          <rect y="74" width="160" height="4" fill="#fff" />
          <rect y="78" width="160" height="42" fill="#F3F6F8" />
          <g stroke="#DCE5EA" strokeWidth="1">
            <path d="M0 92h160M0 106h160" />
            {Array.from({ length: 8 }, (_, i) => (
              <path key={i} d={`M${i * 20 + 10} 78v42`} />
            ))}
          </g>
          {/* le petit meuble : dessus à 65 % */}
          <rect x="104" y="78" width="46" height="4" rx="1.500" fill="#fff" stroke="#C8D6DE" strokeWidth="0.800" />
          <rect x="107" y="82" width="40" height="22" fill="#7FCBD3" />
          <path d="M127 82v22" stroke="#5FB3BC" strokeWidth="1" />
          <circle cx="123.500" cy="93" r="1.300" fill="#fff" /><circle cx="130.500" cy="93" r="1.300" fill="#fff" />
          {/* le tapis de bain */}
          <rect x="56" y="100" width="48" height="13" rx="6" fill="#5BA8F0" />
          <rect x="60" y="103" width="40" height="7" rx="3.500" fill="#9CCBF7" />
        </>
      );
  }
}

export function Piece({ piece }: { piece: ClePiece }) {
  return (
    <svg viewBox="0 0 160 120" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 w-full h-full" data-decor={piece}>
      {decor(piece)}
    </svg>
  );
}
