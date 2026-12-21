"use client";
/**
 * useFamille.ts — Lit la liste des enfants sur l'appareil (ADR-010) et suit ses changements.
 * Renvoie null tant qu'on n'a pas lu le stockage : la page est exportée en HTML statique, donc le premier
 * affichage n'a pas accès à l'appareil (même principe que les autres écrans : lecture après le montage).
 */
import { useEffect, useState } from "react";
import type { Profil } from "@/donnees/enfants";
import { lireFamille, surChangement } from "@/donnees/stockage";

export function useFamille(): Profil[] | null {
  const [famille, setFamille] = useState<Profil[] | null>(null);
  useEffect(() => {
    const lire = () => setFamille(lireFamille());
    lire();
    return surChangement(lire);
  }, []);
  return famille;
}

/** Profil d'un enfant : undefined = pas encore lu ; null = cet enfant n'existe pas dans la famille. */
export function useProfil(cle: string): Profil | null | undefined {
  const famille = useFamille();
  return famille === null ? undefined : (famille.find((p) => p.cle === cle) ?? null);
}
