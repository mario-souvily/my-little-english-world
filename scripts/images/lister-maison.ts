// lister-maison.ts — Liste les dessins de la maison à fabriquer : identifiant → emoji (recompenses.ts).
//   npx tsx scripts/images/lister-maison.ts > /tmp/maison-emoji.json
// puis : python3 scripts/images/generer_maison.py <dossier fluentui-emoji> /tmp/maison-emoji.json
import { ACCESSOIRES, AMIS, MAISONS, MEUBLES_PIECES, PIECES, TOUS_LES_MEUBLES } from "../../src/metier/recompenses";

const liste: Record<string, string> = {};
for (const x of [...ACCESSOIRES, ...TOUS_LES_MEUBLES, ...MEUBLES_PIECES, ...PIECES, ...AMIS, ...MAISONS]) liste[x.id] = x.emoji;
console.log(JSON.stringify(liste));
