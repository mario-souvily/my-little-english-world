"use client";
/**
 * useTr.ts — Traduire un texte de l'appli dans la langue de la famille (ADR-035, complété le 27/12/2026).
 *
 * Usage, dans un composant :
 *   const tr = useTr();
 *   <p>{tr("Qui joue ? Touche les deux joueurs.")}</p>            texte montré
 *   direSuite([[tr("Bravo !"), tr.langue], ["Well done!", "en"]])   texte dit (la langue va avec le texte)
 *   tr("Il te manque {0} étoiles.", n)                            {0}, {1}… : valeurs insérées
 * Le texte FRANÇAIS sert de clé ; sa traduction espagnole est dans src/contenus/traductions-es.ts.
 * Texte absent de la table : il reste en français (jamais d'erreur). tests/parcours.test.ts relève tout texte
 * passé à tr("…") qui n'a pas de traduction.
 * POURQUOI un hook : la langue n'est connue qu'APRÈS le premier affichage (useLangue.ts). Le premier rendu est donc
 * en français, comme la page exportée : pas d'écart, pas d'erreur React n° 418.
 */
import { useMemo } from "react";
import { useLangue } from "@/donnees/useLangue";
import { traduire, type LangueFamille } from "@/metier/langue";

export interface Tr {
  (fr: string, ...valeurs: (string | number)[]): string;
  langue: LangueFamille;
}
export function useTr(): Tr {
  const langue = useLangue();
  return useMemo(() => Object.assign((fr: string, ...valeurs: (string | number)[]) => traduire(fr, langue, ...valeurs), { langue }), [langue]);
}
