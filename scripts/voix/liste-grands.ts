/**
 * liste-grands.ts — Écrit scripts/voix/voix-des-grands.json : les fichiers de voix qui ne servent QU'À
 * My English World (9-15 ans). scripts/alleger-petits.mjs s'en sert pour les retirer de l'appli des petits,
 * qui n'a pas à les embarquer (ADR-039 : sans cela son APK grossit de plusieurs dizaines de Mo pour rien).
 *   npx tsx scripts/voix/liste-grands.ts        → réécrit le fichier
 * À relancer après chaque enregistrement de voix (generer_voix.py). tests/grands.test.ts échoue si la liste
 * n'est plus à jour. Une voix utilisée par les DEUX applis n'est jamais dans la liste (voir textes.ts).
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import table from "../../src/contenus/voix-enregistrees.json";
import { textesAEnregistrer } from "./textes";

export function voixDesGrands(): string[] {
  const t = table as Record<string, string>;
  const fichiers = textesAEnregistrer().filter((e) => e.grands).map((e) => t[(e.voix === "m" ? "m|" : "") + e.texte]).filter(Boolean);
  // Sécurité : un fichier aussi utilisé par un texte des petits ne doit jamais être retiré.
  const gardes = new Set(textesAEnregistrer().filter((e) => !e.grands).map((e) => t[(e.voix === "m" ? "m|" : "") + e.texte]));
  return [...new Set(fichiers)].filter((f) => !gardes.has(f)).sort();
}
if (require.main === module) {
  const liste = voixDesGrands();
  writeFileSync(join(__dirname, "voix-des-grands.json"), JSON.stringify(liste) + "\n");
  console.log(`${liste.length} voix ne servent qu'à My English World`);
}
