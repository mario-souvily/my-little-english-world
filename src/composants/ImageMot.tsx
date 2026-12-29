/**
 * ImageMot.tsx — Affiche l'image d'un mot (voir src/contenus/images.ts pour les sortes d'images).
 * `taille` = côté du carré en pixels.
 */
import { Compagnon } from "@/composants/Compagnon";
import { Scene } from "@/composants/Scene";
import { imageDe, type Image } from "@/contenus/images";
import { ILES } from "@/contenus/vocabulaire";

/** Formes géométriques (île « Shapes ») : tracés dans un carré de 100, une couleur par forme pour les distinguer. */
const FORMES: Record<string, [string, React.ReactNode]> = {
  circle: ["#F25C54", <circle key="f" cx="50" cy="50" r="40" />],
  square: ["#4A90E2", <rect key="f" x="12" y="12" width="76" height="76" rx="4" />],
  triangle: ["#3FAE6E", <path key="f" d="M50 10 92 86H8z" />],
  rectangle: ["#F5892A", <rect key="f" x="6" y="26" width="88" height="48" rx="4" />],
  heart: ["#EC407A", <path key="f" d="M50 88C16 62 6 44 6 30a22 22 0 0 1 44-6 22 22 0 0 1 44 6c0 14-10 32-44 58z" />],
  oval: ["#A77BE0", <ellipse key="f" cx="50" cy="50" rx="44" ry="28" />],
  diamond: ["#26C6DA", <path key="f" d="M50 6 88 50 50 94 12 50z" />],
  cross: ["#F5C842", <path key="f" d="M36 8h28v28h28v28H64v28H36V64H8V36h28z" />],
};
const JOURS_COURTS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const TEINTES_JOURS = ["#F25C54", "#F5892A", "#E0A100", "#3FAE6E", "#4A90E2", "#A77BE0", "#EC407A"];

function Dessin({ img, taille, cat }: { img: Image; taille: number; cat?: string }) {
  if (img.type === "forme") {
    const [teinte, forme] = FORMES[img.valeur] ?? FORMES.circle;
    return (
      <svg aria-hidden="true" viewBox="0 0 100 100" width={taille * 0.86} height={taille * 0.86} className="shrink-0" fill={teinte} stroke="#123A63" strokeWidth="3" strokeLinejoin="round">
        {forme}
      </svg>
    );
  }
  if (img.type === "jour") {
    // Une page de calendrier : l'abréviation du jour, et la semaine en 7 points dont le bon est allumé (lundi = 1er).
    const i = Math.min(7, Math.max(1, img.valeur)) - 1;
    return (
      <span aria-hidden="true" className="flex flex-col items-stretch rounded-[18%] bg-white overflow-hidden shrink-0" style={{ width: taille * 0.9, height: taille * 0.9, border: `${Math.max(2, taille * 0.03)}px solid #123A63`, boxSizing: "border-box" }}>
        <span style={{ background: TEINTES_JOURS[i], height: "24%" }} />
        <span className="titre flex-1 flex items-center justify-center leading-none" style={{ fontSize: taille * 0.3, color: TEINTES_JOURS[i] }}>{JOURS_COURTS[i]}</span>
        <span className="flex justify-center pb-[8%]" style={{ gap: taille * 0.025 }}>
          {JOURS_COURTS.map((j, k) => (
            <span key={j} className="rounded-full" style={{ width: taille * 0.075, height: taille * 0.075, background: k === i ? TEINTES_JOURS[i] : "#D5DCE5" }} />
          ))}
        </span>
      </span>
    );
  }
  if (img.type === "lettre")
    // « A is for apple » : la lettre en grand (majuscule et minuscule) et l'image du mot exemple.
    return (
      <span aria-hidden="true" className="relative block shrink-0" style={{ width: taille, height: taille }}>
        <span className="titre absolute left-0 top-0 leading-none text-[#EF5350]" style={{ fontSize: taille * 0.46 }}>
          {img.valeur}
          <span style={{ fontSize: taille * 0.34 }}>{img.valeur.toLowerCase()}</span>
        </span>
        <span className="absolute right-0 bottom-0">
          <Dessin img={img.exemple} taille={taille * 0.6} cat={cat} />
        </span>
      </span>
    );
  return <DessinSimple img={img} taille={taille} cat={cat} />;
}

export function ImageMot({ en, cat, taille = 120, photo }: { en: string; cat?: string; taille?: number; photo?: string }) {
  if (photo)
    // eslint-disable-next-line @next/next/no-img-element -- photo de famille enregistrée sur l'appareil (data URL)
    return <img src={photo} alt="" aria-hidden="true" draggable={false} className="select-none rounded-[22%] object-cover" style={{ width: taille, height: taille }} />;
  return <Dessin img={imageDe(en, cat)} taille={taille} cat={cat} />;
}

function DessinSimple({ img, taille, cat }: { img: Image; taille: number; cat?: string }) {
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
            <span key={i} className="rounded-full" style={{ width: taille * (img.valeur > 10 ? 0.07 : 0.1), height: taille * (img.valeur > 10 ? 0.07 : 0.1), background: i < 10 ? "#F5892A" : "#4A90E2" }} />
          ))}
        </span>
      </span>
    );
  if (img.type === "fichier" && img.scene) return <Scene image={img.valeur} taille={taille} tableau={img.tableau} />;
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
  if (img.type !== "emoji") return null;
  return (
    <span aria-hidden="true" className="leading-none select-none" style={{ fontSize: img.valeur.length > 3 ? taille * 0.42 : taille * 0.66 }}>
      {img.valeur}
    </span>
  );
}
