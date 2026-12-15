/**
 * ImageMot.tsx — Affiche l'image d'un mot (voir src/contenus/images.ts pour les sortes d'images).
 * `taille` = côté du carré en pixels.
 */
import { Compagnon } from "@/composants/Compagnon";
import { imageDe } from "@/contenus/images";

export function ImageMot({ en, taille = 120 }: { en: string; taille?: number }) {
  const img = imageDe(en);
  if (img.type === "couleur")
    return <span aria-hidden="true" className="block rounded-full border-[6px] border-[#E3E8EF]" style={{ width: taille * 0.78, height: taille * 0.78, background: img.valeur }} />;
  if (img.type === "chiffre")
    return (
      <span aria-hidden="true" className="flex flex-col items-center" style={{ width: taille }}>
        <span className="titre leading-none text-encre" style={{ fontSize: taille * 0.52 }}>{img.valeur}</span>
        <span className="flex flex-wrap justify-center gap-1 mt-1" style={{ maxWidth: taille * 0.9 }}>
          {Array.from({ length: img.valeur }, (_, i) => (
            <span key={i} className="rounded-full bg-[#F5892A]" style={{ width: taille * 0.1, height: taille * 0.1 }} />
          ))}
        </span>
      </span>
    );
  if (img.type === "animal") return <Compagnon animal={img.valeur} couleur={img.couleur} taille={taille} />;
  return (
    <span aria-hidden="true" className="leading-none select-none" style={{ fontSize: img.valeur.length > 3 ? taille * 0.42 : taille * 0.66 }}>
      {img.valeur}
    </span>
  );
}
