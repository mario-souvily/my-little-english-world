/** Bouton rond « écouter » (haut-parleur corail). */
export function BoutonSon({ onClick, taille = 52, etiquette = "Écouter" }: { onClick: () => void; taille?: number; etiquette?: string }) {
  return (
    <button type="button" aria-label={etiquette} onClick={onClick} style={{ width: taille, height: taille }} className="shrink-0 rounded-full bg-corail shadow-[0_4px_0_#A93A20] flex items-center justify-center active:translate-y-1 active:shadow-none">
      <svg aria-hidden="true" width={taille / 2} height={taille / 2} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M19 5a10 10 0 0 1 0 14" /></svg>
    </button>
  );
}
