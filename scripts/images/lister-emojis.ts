// lister-emojis.ts — Sort « catégorie|mot » → emoji source de chaque mot (voir generer_images.py). npx tsx scripts/images/lister-emojis.ts
import brut from "../../contenus/vocabulaire-decouverte.json";
import { imageDe } from "../../src/contenus/images";
const r: Record<string, string> = {};
for (const c of brut.categories) for (const m of c.mots) { const i = imageDe(m.en, c.cle, false); if (i.type === "emoji" || i.type === "animal") r[`${c.cle}|${m.en}`] = i.type === "emoji" ? i.valeur : "ANIMAL:" + i.valeur; }
console.log(JSON.stringify(r));
