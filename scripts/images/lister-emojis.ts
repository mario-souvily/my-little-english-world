// lister-emojis.ts — Sort « catégorie|mot » → emoji source de chaque mot (voir generer_images.py). npx tsx scripts/images/lister-emojis.ts
// Parcourt TOUTES les îles de mots (niveau 1, niveau 2, îles de saison). Une lettre (« Q is for queen ») donne l'emoji de son exemple.
import { aUneImage, imageDe, specDe } from "../../src/contenus/images";
import { ILES } from "../../src/contenus/vocabulaire";
const r: Record<string, string> = {};
for (const ile of ILES)
  for (const l of ile.lecons)
    for (const m of l.mots) {
      let i = imageDe(m.en, ile.cle, false);
      if (i.type === "lettre") {
        if ((specDe(ile.cle, m.en) ?? "").split("|").length !== 2) continue; // exemple = un mot existant : son image existe déjà
        i = i.exemple;
      }
      if (i.type === "emoji" && aUneImage(m.en, ile.cle)) r[`${ile.cle}|${m.en}`] = i.valeur;
      else if (i.type === "animal" && !(ile.cle === "alphabet")) r[`${ile.cle}|${m.en}`] = `ANIMAL:${i.valeur}`;
    }
console.log(JSON.stringify(r));
