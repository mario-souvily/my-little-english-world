"use client";
/**
 * Scene.tsx — Image d'une « petite phrase » (Hello!, Thank you!…) : le compagnon de l'enfant, avec une bulle qui
 * contient le pictogramme de la phrase (ADR-029, choix « 5B »).
 * POURQUOI un pictogramme et pas le texte dans la bulle : dans les jeux, l'enfant doit distinguer deux phrases
 * SANS savoir lire ; deux bulles de texte seraient deux images identiques pour lui.
 * QUEL COMPAGNON : celui de l'enfant dont la clé est dans l'adresse (/lecon/<enfant>/…) ; ailleurs (jeu à deux,
 * espace parent) ou avant le chargement : le chat rose. Lu après l'affichage (le stockage n'existe pas à l'export).
 */
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Compagnon } from "@/composants/Compagnon";
import { estEmplacement } from "@/donnees/enfants";
import { lireCompagnon, surChangement } from "@/donnees/stockage";
import { hexDe, type ChoixCompagnon } from "@/metier/compagnons";

const NEUTRE: ChoixCompagnon = { animal: "cat", couleur: "pink" };

export function Scene({ image, taille = 120 }: { image: string; taille?: number }) {
  const enfant = usePathname().split("/").filter(Boolean)[1];
  const [choix, setChoix] = useState<ChoixCompagnon>(NEUTRE);
  useEffect(() => {
    if (!enfant || !estEmplacement(enfant)) return;
    const lire = () => setChoix(lireCompagnon(enfant));
    lire();
    return surChangement(lire);
  }, [enfant]);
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
