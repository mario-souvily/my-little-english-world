/**
 * mot-du-jour.ts — Écrit public/mot-du-jour.json (liste lue par le widget Android, voir src/metier/motDuJour.ts).
 * Lancer : `npx tsx scripts/mot-du-jour.ts` après tout changement du vocabulaire ou des images.
 */
import { writeFileSync } from "node:fs";
import { listeMotsDuJour } from "../src/metier/motDuJour";

const liste = listeMotsDuJour().map(({ en, fr, image }) => ({ en, fr, image }));
writeFileSync(new URL("../public/mot-du-jour.json", import.meta.url), JSON.stringify(liste) + "\n");
console.log(liste.length, "mots du jour");
