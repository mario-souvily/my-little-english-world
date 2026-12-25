/**
 * compagnon-svg.tsx — Écrit les dessins des compagnons en fichiers SVG (store/sources/) pour fabriquer l'icône,
 * l'écran de démarrage et la bannière de la fiche Google Play (scripts/store/icones.py, captures.mjs).
 * Lancer : `npx tsx scripts/store/compagnon-svg.tsx` après tout changement de Compagnon.tsx.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { Compagnon } from "../../src/composants/Compagnon";
import { hexDe } from "../../src/metier/compagnons";

const sortie = new URL("../../store/sources/", import.meta.url);
mkdirSync(sortie, { recursive: true });
for (const [animal, couleur] of [["unicorn", "pink"], ["cat", "yellow"], ["turtle", "green"], ["rabbit", "purple"], ["dog", "blue"]] as const) {
  const svg = renderToStaticMarkup(<Compagnon animal={animal} couleur={hexDe(couleur)} taille={1024} />).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ');
  writeFileSync(new URL(`${animal}.svg`, sortie), svg);
}
console.log("dessins écrits dans store/sources/");
