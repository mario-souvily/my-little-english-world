// alleger-petits.mjs — Après le build de MY LITTLE ENGLISH WORLD (npm run build, build:clara), retire du dossier
// `out` les voix qui ne servent qu'à My English World, l'autre appli du dépôt (ADR-039).
// POURQUOI : les deux applis partagent le dossier public/voix ; sans ce ménage, l'appli des petits embarquerait
// plus de 1 800 enregistrements qu'elle ne joue jamais. La liste vient de scripts/voix/voix-des-grands.json
// (fabriquée par scripts/voix/liste-grands.ts, tenue à jour par tests/grands.test.ts).
// Sans risque : si une voix manquait malgré tout, voix.ts la ferait dire par la voix du téléphone.
// Ne fait RIEN pour le build des grands (qui a son propre ménage : scripts/grands/alleger.mjs).
import { existsSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ici = dirname(fileURLToPath(import.meta.url));
const voix = join(ici, "../out/voix");
if (process.env.NEXT_PUBLIC_APPLI === "grands") process.exit(0);
if (!existsSync(voix)) throw new Error("out/voix absent : lance d'abord next build");
const aRetirer = JSON.parse(readFileSync(join(ici, "voix/voix-des-grands.json"), "utf8"));
let n = 0;
for (const nom of aRetirer) { const f = join(voix, `${nom}.mp3`); if (existsSync(f)) { rmSync(f); n++; } }
console.log(`Appli des petits : ${n} voix de My English World retirées, ${readdirSync(voix).length} gardées`);
