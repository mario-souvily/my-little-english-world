/**
 * ImageMot.tsx — Affiche l'image d'un mot (voir src/contenus/images.ts pour les sortes d'images).
 * `taille` = côté du carré en pixels.
 */
import { Compagnon } from "@/composants/Compagnon";
import { imageDe } from "@/contenus/images";

export function ImageMot({ en, cat, taille = 120, photo }: { en: string; cat?: string; taille?: number; photo?: string }) {
  if (photo)
    // eslint-disable-next-line @next/next/no-img-element -- photo de famille enregistrée sur l'appareil (data URL)
    return <img src={photo} alt="" aria-hidden="true" draggable={false} className="select-none rounded-[22%] object-cover" style={{ width: taille, height: taille }} />;
  const img = imageDe(en, cat);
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
  if (img.type === "fichier")
    // eslint-disable-next-line @next/next/no-img-element -- export statique : images déjà à la bonne taille (256 px, webp)
    return <img src={img.valeur} alt="" aria-hidden="true" width={taille} height={taille} draggable={false} className="select-none" style={{ width: taille, height: taille, objectFit: "contain" }} />;
  if (img.type === "animal") return <Compagnon animal={img.valeur} couleur={img.couleur} taille={taille} />;
  return (
    <span aria-hidden="true" className="leading-none select-none" style={{ fontSize: img.valeur.length > 3 ? taille * 0.42 : taille * 0.66 }}>
      {img.valeur}
    </span>
  );
}
