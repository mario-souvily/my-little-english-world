/**
 * ImageMot.tsx — Affiche l'image d'un mot (voir src/contenus/images.ts pour les sortes d'images).
 * `taille` = côté du carré en pixels.
 */
import { Compagnon } from "@/composants/Compagnon";
import { Scene } from "@/composants/Scene";
import { imageDe } from "@/contenus/images";
import { ILES } from "@/contenus/vocabulaire";

export function ImageMot({ en, cat, taille = 120, photo }: { en: string; cat?: string; taille?: number; photo?: string }) {
  if (photo)
    // eslint-disable-next-line @next/next/no-img-element -- photo de famille enregistrée sur l'appareil (data URL)
    return <img src={photo} alt="" aria-hidden="true" draggable={false} className="select-none rounded-[22%] object-cover" style={{ width: taille, height: taille }} />;
  const img = imageDe(en, cat);
  if (img.type === "couleur")
    // Tache de peinture (ADR-029, choix « 5B ») à la place du rond ; le blanc et les teintes claires gardent un contour.
    return (
      <svg aria-hidden="true" viewBox="0 0 100 100" width={taille * 0.86} height={taille * 0.86} className="shrink-0">
        <g fill={img.valeur} stroke="#D5DCE5" strokeWidth="2.5" strokeLinejoin="round">
          <path d="M50 12c14-6 30 4 32 18 10 6 12 22 2 30 2 14-12 26-26 22-10 10-28 6-32-8C14 72 8 56 16 46c-6-14 6-30 20-28 4-4 9-6 14-6z" />
          <circle cx="86" cy="82" r="5" />
          <circle cx="13" cy="22" r="3.5" />
        </g>
        <path d="M34 34c8-8 22-8 30-2" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.45" fill="none" />
      </svg>
    );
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
  if (img.type === "fichier" && img.scene) return <Scene image={img.valeur} taille={taille} />;
  if (img.type === "fichier") {
    // Pastille (ADR-029, choix « 2C ») : l'image dans un rond blanc cerclé de la couleur de son île.
    const teinte = ILES.find((i) => i.cle === cat)?.couleur ?? "#5BA8F0";
    return (
      <span aria-hidden="true" className="flex items-center justify-center rounded-full bg-white shrink-0" style={{ width: taille, height: taille, border: `${Math.max(3, Math.round(taille * 0.045))}px solid ${teinte}55`, boxSizing: "border-box" }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- export statique : images déjà à la bonne taille (512 px, webp) */}
        <img src={img.valeur} alt="" draggable={false} className="select-none" style={{ width: "72%", height: "72%", objectFit: "contain" }} />
      </span>
    );
  }
  if (img.type === "animal") return <Compagnon animal={img.valeur} couleur={img.couleur} taille={taille} />;
  return (
    <span aria-hidden="true" className="leading-none select-none" style={{ fontSize: img.valeur.length > 3 ? taille * 0.42 : taille * 0.66 }}>
      {img.valeur}
    </span>
  );
}
