"use client";
/**
 * useLangue.ts — La langue de la famille (langue.ts), lue APRÈS le premier affichage (le stockage n'existe pas
 * pendant l'export statique) et suivie si le parent la change. Vaut « fr » au tout premier rendu.
 * Usage : const langue = useLangue(); … t("Bonjour", "Hola", langue)
 */
import { useEffect, useState } from "react";
import { surChangement } from "@/donnees/stockage";
import { langueFamille, type LangueFamille } from "@/metier/langue";

export function useLangue(): LangueFamille {
  const [langue, setLangue] = useState<LangueFamille>("fr");
  useEffect(() => {
    const lire = () => setLangue(langueFamille());
    lire();
    return surChangement(lire);
  }, []);
  return langue;
}
