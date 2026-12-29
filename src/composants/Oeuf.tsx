/**
 * Oeuf.tsx — L'œuf de la maison (ADR-040, M4), dessiné : il se fendille un peu plus à chaque leçon finie.
 * `fait` = leçons finies depuis l'achat (0 à 5) : une fêlure de plus à chaque fois ; à 5, un morceau de coquille
 * s'écarte en haut (l'œuf est prêt : Maison.tsx le fait remuer). Dessin original ; il prend la largeur de son parent.
 */
const FELURES = ["M22 34l5 5-4 5 6 4", "M43 30l-5 6 5 5-4 6", "M14 52l7-2 4 6 7-3", "M50 54l-6-3-5 6-6-4", "M30 22l3 6-5 4 4 5"];

export function Oeuf({ fait }: { fait: number }) {
  const pret = fait >= FELURES.length;
  return (
    <svg viewBox="0 0 64 80" aria-hidden="true" className="block w-full h-auto" data-felures={Math.min(fait, FELURES.length)}>
      <ellipse cx="32" cy="74" rx="20" ry="4" fill="#123A63" opacity="0.12" />
      <path d="M32 6C18 6 8 28 8 46a24 26 0 0 0 48 0C56 28 46 6 32 6Z" fill="#FFF6E0" stroke="#E7C98A" strokeWidth="2.5" />
      <g fill="#F9D88A" opacity="0.9"><circle cx="20" cy="56" r="4" /><circle cx="44" cy="44" r="5" /><circle cx="30" cy="36" r="3" /><circle cx="40" cy="62" r="3" /></g>
      <path d="M18 30q4-12 12-17" stroke="#fff" strokeWidth="3.5" fill="none" strokeLinecap="round" opacity="0.9" />
      <g stroke="#9A7B3F" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
        {FELURES.slice(0, Math.max(0, fait)).map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      {pret && <path d="M22 14l6 7 6-6 6 6 5-7q-10-12-23 0z" fill="#FFF6E0" stroke="#9A7B3F" strokeWidth="2" strokeLinejoin="round" transform="rotate(-14 32 14) translate(-3 -7)" />}
    </svg>
  );
}
