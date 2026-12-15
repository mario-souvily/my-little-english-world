/**
 * Compagnon.tsx — Dessin d'un compagnon (animal) dans une couleur, en SVG.
 *
 * Dessins ORIGINAUX faits pour l'appli (ADR-005) : n'y ajoute jamais l'apparence d'un personnage existant
 * (dessin animé, marque). La couleur choisie remplit le corps ; les détails (yeux, nez) restent fixes.
 * `taille` en pixels ; `etiquette` sert aux lecteurs d'écran.
 */
import type { CleAnimal } from "@/metier/compagnons";

const NOIR = "#2D2A26";

export function Compagnon({ animal, couleur, taille = 82, etiquette }: { animal: CleAnimal; couleur: string; taille?: number; etiquette?: string }) {
  const c = couleur;
  const svg = (contenu: React.ReactNode) => (
    <svg width={taille} height={taille} viewBox="0 0 100 100" role={etiquette ? "img" : undefined} aria-label={etiquette} aria-hidden={etiquette ? undefined : true}>
      {contenu}
    </svg>
  );
  switch (animal) {
    case "cat":
      return svg(<>
        <path d="M22 18 L42 40 L20 48 Z" fill={c} /><path d="M78 18 L58 40 L80 48 Z" fill={c} />
        <ellipse cx="50" cy="58" rx="32" ry="28" fill={c} />
        <circle cx="39" cy="54" r="4.5" fill={NOIR} /><circle cx="61" cy="54" r="4.5" fill={NOIR} />
        <path d="M46 64h8l-4 5z" fill={NOIR} />
        <g stroke={NOIR} strokeWidth="2" strokeLinecap="round"><path d="M30 64H14M30 69l-14 4M70 64h16M70 69l14 4" /></g>
      </>);
    case "dog":
      return svg(<>
        <ellipse cx="50" cy="54" rx="30" ry="30" fill={c} />
        <ellipse cx="20" cy="50" rx="10" ry="22" fill="#6B4A2E" /><ellipse cx="80" cy="50" rx="10" ry="22" fill="#6B4A2E" />
        <ellipse cx="50" cy="68" rx="15" ry="11" fill="#FFFFFF" />
        <circle cx="40" cy="50" r="4.5" fill={NOIR} /><circle cx="60" cy="50" r="4.5" fill={NOIR} />
        <ellipse cx="50" cy="64" rx="6" ry="4.5" fill={NOIR} />
      </>);
    case "rabbit":
      return svg(<>
        <ellipse cx="38" cy="24" rx="8" ry="22" fill={c} /><ellipse cx="62" cy="24" rx="8" ry="22" fill={c} />
        <ellipse cx="38" cy="24" rx="3.5" ry="15" fill="#FFFFFF" opacity="0.7" /><ellipse cx="62" cy="24" rx="3.5" ry="15" fill="#FFFFFF" opacity="0.7" />
        <ellipse cx="50" cy="64" rx="28" ry="25" fill={c} />
        <circle cx="41" cy="60" r="4.5" fill={NOIR} /><circle cx="59" cy="60" r="4.5" fill={NOIR} />
        <ellipse cx="50" cy="70" rx="4" ry="3" fill="#FF6F91" />
      </>);
    case "unicorn":
      return svg(<>
        <path d="M50 4 L57 32 L43 32 Z" fill="#FFD66B" />
        <path d="M24 30 C 14 50, 20 70, 30 80" stroke="#FF8FC8" strokeWidth="9" fill="none" strokeLinecap="round" />
        <path d="M32 26 C 22 44, 26 62, 34 72" stroke="#8FD3FF" strokeWidth="7" fill="none" strokeLinecap="round" />
        <ellipse cx="54" cy="58" rx="26" ry="30" fill={c} />
        <ellipse cx="56" cy="78" rx="16" ry="11" fill="#FFFFFF" opacity="0.75" />
        <circle cx="47" cy="52" r="4.5" fill={NOIR} /><circle cx="64" cy="52" r="4.5" fill={NOIR} />
        <circle cx="51" cy="78" r="2.5" fill={NOIR} /><circle cx="61" cy="78" r="2.5" fill={NOIR} />
      </>);
    case "wolf":
      return svg(<>
        <path d="M18 10 L40 34 L20 44 Z" fill={c} /><path d="M82 10 L60 34 L80 44 Z" fill={c} />
        <path d="M16 40 Q50 18 84 40 L64 88 Q50 96 36 88 Z" fill={c} />
        <path d="M34 62 Q50 56 66 62 L58 88 Q50 92 42 88 Z" fill="#FFFFFF" opacity="0.8" />
        <circle cx="38" cy="50" r="4.5" fill={NOIR} /><circle cx="62" cy="50" r="4.5" fill={NOIR} />
        <ellipse cx="50" cy="70" rx="6" ry="4.5" fill={NOIR} />
      </>);
    case "fish":
      return svg(<>
        <path d="M70 50 L94 30 L94 70 Z" fill={c} />
        <ellipse cx="44" cy="50" rx="34" ry="24" fill={c} />
        <path d="M40 30 q10 20 0 40" stroke="#FFFFFF" strokeWidth="4" fill="none" opacity="0.7" />
        <circle cx="24" cy="46" r="5" fill={NOIR} />
        <path d="M12 58 q6 4 10 0" stroke={NOIR} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </>);
    case "bee":
      return svg(<>
        <ellipse cx="38" cy="30" rx="14" ry="18" fill="#DDF1FF" stroke="#9CC9EC" strokeWidth="2" />
        <ellipse cx="62" cy="30" rx="14" ry="18" fill="#DDF1FF" stroke="#9CC9EC" strokeWidth="2" />
        <ellipse cx="50" cy="62" rx="30" ry="24" fill={c} />
        <g fill={NOIR}><rect x="40" y="40" width="8" height="44" rx="4" /><rect x="56" y="40" width="8" height="44" rx="4" /></g>
        <circle cx="28" cy="58" r="4" fill={NOIR} />
      </>);
    case "butterfly":
      return svg(<>
        <ellipse cx="30" cy="36" rx="22" ry="20" fill={c} /><ellipse cx="70" cy="36" rx="22" ry="20" fill={c} />
        <ellipse cx="34" cy="68" rx="15" ry="14" fill={c} /><ellipse cx="66" cy="68" rx="15" ry="14" fill={c} />
        <circle cx="30" cy="36" r="7" fill="#FFFFFF" opacity="0.7" /><circle cx="70" cy="36" r="7" fill="#FFFFFF" opacity="0.7" />
        <rect x="46" y="24" width="8" height="58" rx="4" fill={NOIR} />
        <path d="M48 24 q-6 -12 -12 -14 M52 24 q6 -12 12 -14" stroke={NOIR} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </>);
    case "turtle":
      return svg(<>
        <circle cx="86" cy="58" r="10" fill="#9BCB8A" /><circle cx="89" cy="55" r="2.5" fill={NOIR} />
        <ellipse cx="26" cy="76" rx="8" ry="6" fill="#9BCB8A" /><ellipse cx="66" cy="76" rx="8" ry="6" fill="#9BCB8A" />
        <path d="M12 68 Q14 30 46 28 Q78 30 80 68 Z" fill={c} />
        <path d="M30 62 L36 42 L56 42 L62 62 Z" fill="#FFFFFF" opacity="0.45" />
      </>);
  }
}
