/**
 * langue.ts — La langue de la FAMILLE (ADR-035) : français (par défaut) ou espagnol.
 *
 * Elle sert à trois choses : les consignes dites à l'enfant, la traduction de chaque mot (dite et écrite sous le mot
 * anglais) et les écrans du premier lancement. L'anglais à apprendre ne change jamais.
 * RÉGLAGE : espace parent ou écran de bienvenue (stockage.ts, ReglagesCommuns.langue).
 * LIMITE CONNUE : l'espace parent et les pages légales restent en français (voir docs/ADR.md, ADR-035).
 * PIÈGE : pendant l'export statique (pas de navigateur), la langue vaut toujours « fr » : n'utilise `langueFamille`
 * que dans un effet, un gestionnaire d'événement, ou un écran affiché après lecture du stockage.
 */
import type { Mot } from "@/contenus/vocabulaire";
import { lireReglagesCommuns } from "@/donnees/stockage";
import type { Langue } from "@/metier/voix";

export type LangueFamille = "fr" | "es";
export const langueFamille = (): LangueFamille => (typeof window === "undefined" ? "fr" : lireReglagesCommuns().langue);
/** La traduction d'un mot dans la langue de la famille, sans les précisions entre parenthèses. */
export const traduction = (m: Pick<Mot, "fr" | "es">, langue: LangueFamille = langueFamille()): string => ((langue === "es" && m.es) || m.fr).replace(/\s*\(.*\)/, "");
/** Le morceau à dire (voix.ts) pour la traduction d'un mot. */
export const morceauTraduit = (m: Pick<Mot, "fr" | "es">, langue: LangueFamille = langueFamille()): [string, Langue] => [traduction(m, langue), langue];
/** Choisit le texte selon la langue de la famille : t("Bonjour", "Hola"). */
export const t = (fr: string, es: string, langue: LangueFamille = langueFamille()): string => (langue === "es" ? es : fr);
