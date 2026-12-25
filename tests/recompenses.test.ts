/**
 * Tests sans navigateur (npx tsx tests/recompenses.test.ts) : récompenses, fusion des nouveaux champs,
 * parties des mini-jeux, bilan. Affiche « OK n » ou lève une erreur.
 */
import assert from "node:assert/strict";
import { fusionnerProgres } from "../src/donnees/fusion";
import { ageDe, solde, totalEtoiles, accessoiresPortes, CADEAUX, REPERES } from "../src/metier/recompenses";
import { partieVraiFaux, partieMemory, partieGlisser, partieIntrus, motsAppris, motsPourDuo, distincts } from "../src/metier/jeux";
import { bilanSemaine, phrasePour } from "../src/metier/bilan";
import { TOUS_LES_MOTS, LECONS, ILES } from "../src/contenus/vocabulaire";
import { signature } from "../src/metier/jeu";
import { ANIMAUX } from "../src/metier/compagnons";
import { parentDe } from "../src/composants/Navigation";
let n = 0;
const ok = (c: unknown, m?: string) => { assert.ok(c, m); n++; };

// Récompenses
const p = { lecons: { "politesse-1": 3, "politesse-2": 2 }, mots: {}, jours: [], bonus: 4, achats: ["a-bow", "m-ball", "inconnu"], tenue: { liste: ["a-bow", "a-crown"], maj: 1 } };
ok(totalEtoiles(p) === 9); ok(solde(p) === 2); ok(ageDe(9).rang === 1 && ageDe(9).manque === 6); ok(ageDe(0).rang === 0); ok(ageDe(500).manque === null);
ok(accessoiresPortes(p).map((a) => a.id).join() === "a-bow", "la couronne non achetée n'est pas portée");
ok(new Set(CADEAUX.map((c) => c.id)).size === CADEAUX.length, "identifiants uniques");
ok(ANIMAUX.every((a) => REPERES[a.cle]), "repères pour chaque animal");
ok(solde({ lecons: {}, mots: {}, jours: [], achats: ["a-crown"] }) === 0, "solde jamais négatif");

// Fusion
const a = { lecons: { x: 1 }, mots: {}, jours: ["2026-12-24"], bonus: 5, achats: ["a-bow"], tenue: { liste: ["a-bow"], maj: 5 }, journal: { "2026-12-24": { lecons: 1, ok: ["cat"], ko: ["dog"] } }, jourLecons: { date: "2026-12-24", n: 2 } };
const b = { lecons: { x: 3 }, mots: {}, jours: ["2026-12-25"], bonus: 2, achats: ["m-ball"], tenue: { liste: [], maj: 9 }, journal: { "2026-12-24": { lecons: 2, ok: ["dog"], ko: ["cat", "fish"] }, "2026-12-25": { lecons: 1, ok: [], ko: [] } }, jourLecons: { date: "2026-12-25", n: 1 } };
const f = fusionnerProgres(a, b)!;
ok(f.bonus === 5); ok(f.achats!.sort().join() === "a-bow,m-ball"); ok(f.tenue!.maj === 9 && f.tenue!.liste.length === 0);
ok(f.journal!["2026-12-24"].lecons === 2 && f.journal!["2026-12-24"].ok.sort().join() === "cat,dog" && f.journal!["2026-12-24"].ko.join() === "fish");
ok(f.jourLecons!.date === "2026-12-25" && f.jourLecons!.n === 1);
ok(JSON.stringify(fusionnerProgres(a, b)) === JSON.stringify(fusionnerProgres(fusionnerProgres(a, b), b)), "fusion stable");
const sansRien = fusionnerProgres({ lecons: {}, mots: {}, jours: [] }, { lecons: {}, mots: {}, jours: [] })!;
ok(!("bonus" in sansRien) && !("achats" in sansRien) && !("journal" in sansRien));
ok(fusionnerProgres({ ...a, remiseAZero: 9 }, b)!.bonus === 5 && fusionnerProgres(a, { ...b, remiseAZero: 9 })!.bonus === 2, "remise à zéro : un seul côté");

// Mini-jeux : sur des progrès de tailles variées, 200 tirages chacun
for (const nbLecons of [2, 5, 20, LECONS.length]) {
  const prog = { lecons: Object.fromEntries(LECONS.slice(0, nbLecons).map((l) => [l.id, 1])), mots: {}, jours: [] };
  const pool = motsAppris(prog);
  ok(pool.length >= 4);
  for (let i = 0; i < 200; i++) {
    for (const niveau of ["petit", "grand"] as const) {
      const vf = partieVraiFaux(pool);
      ok(vf.length >= 4 && vf[0].vrai && vf.every((q) => q.vrai === (q.dit.en === q.image.en) && (q.vrai || signature(q.dit) !== signature(q.image))), "vrai/faux cohérent");
      const mem = partieMemory(pool, niveau);
      ok(mem.length >= 3 && new Set(mem.map(signature)).size === mem.length, "memory : images distinctes");
      const gl = partieGlisser(pool, niveau);
      ok(gl.length >= 1 && gl.every((lot) => lot.length >= 2 && new Set(lot.map(signature)).size === lot.length && new Set(lot.map((m) => m.en.toLowerCase())).size === lot.length), "glisser : lots distincts");
      const it = partieIntrus(pool);
      ok(it.length === 6, `intrus : 6 questions (${it.length}, ${nbLecons} leçons)`);
      for (const q of it) {
        ok(q.choix.length === 4 && q.choix.includes(q.intrus) && new Set(q.choix.map(signature)).size === 4);
        const autres = q.choix.filter((m) => m !== q.intrus);
        ok(new Set(autres.map((m) => m.cat)).size === 1 && autres[0].cat !== q.intrus.cat, "intrus d'une autre catégorie");
      }
    }
  }
}
ok(motsPourDuo({ lecons: {}, mots: {}, jours: [] }).length >= 4);
ok(distincts([...TOUS_LES_MOTS, ...TOUS_LES_MOTS], 9999).length <= TOUS_LES_MOTS.length);

// Bilan
const jour = (d: number) => `2026-12-${d}`;
const pb = { lecons: {}, mots: { cat: { ok: 3, ko: 0 } }, jours: [jour(20), jour(24), jour(25), jour(10)], journal: { [jour(10)]: { lecons: 5, ok: ["lion"], ko: [] }, [jour(20)]: { lecons: 1, ok: ["cat", "red"], ko: ["dog"] }, [jour(25)]: { lecons: 2, ok: ["dog", "apple"], ko: ["one", "red"] } } };
const bl = bilanSemaine(pb, new Date(2026, 11, 25), () => 0.3);
ok(bl.jours === 3 && bl.lecons === 3, `jours ${bl.jours} leçons ${bl.lecons}`);
ok(bl.acquis.map((m) => m.en).sort().join() === "apple,cat,dog", bl.acquis.map((m) => m.en).join());
ok(bl.bloquent.map((m) => m.en).sort().join() === "one,red");
ok(bl.phrases.length === 3 && new Set(bl.phrases.map((x) => x.en)).size === 3);
const vide = bilanSemaine({ lecons: {}, mots: {}, jours: [] }, new Date(2026, 11, 25));
ok(vide.jours === 0 && vide.phrases.length === 0 && vide.acquis.length === 0);
ok(bilanSemaine({ lecons: {}, mots: { cat: { ok: 2, ko: 0 } }, jours: [] }).phrases.length === 1, "phrases de secours avec les mots connus");
for (const m of TOUS_LES_MOTS) { const ph = phrasePour(m); ok(ph.en.includes(m.en.replace(/\bmy\b/g, "your")) || ph.en.toLowerCase().includes(m.en.toLowerCase()), m.en); ok(!/undefined/.test(ph.en + ph.fr) && !ph.en.includes("("), ph.fr); }
ok(ILES.length > 0);

// Navigation
ok(parentDe("/") === null); ok(parentDe("/parents/") === "/"); ok(parentDe("/duo/") === "/"); ok(parentDe("/enfant/alessia/") === "/");
ok(parentDe("/carte/alessia/") === "/enfant/alessia/"); ok(parentDe("/lecon/alessia/animaux-1/") === "/carte/alessia/");
ok(parentDe("/jeux/alessia/") === "/carte/alessia/"); ok(parentDe("/jeux/alessia/memory/") === "/jeux/alessia/"); ok(parentDe("/histoires/eleanor/jingle-bells/") === "/histoires/eleanor/");
ok(parentDe("/maison/alessia/") === "/carte/alessia/"); ok(parentDe("/album/alessia/") === "/carte/alessia/"); ok(parentDe("/mesmots/alessia/") === "/jeux/alessia/"); ok(parentDe("/revision/alessia/") === "/jeux/alessia/");
console.log("OK", n);
