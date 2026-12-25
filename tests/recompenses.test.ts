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
import { existsSync, readFileSync } from "node:fs";
import { missionsDuJour } from "../src/metier/chasse";
import { joursDeLaSemaine, semaineDe } from "../src/metier/defis";
import { RARES, accessible } from "../src/metier/recompenses";
import { HISTOIRES_PERSO, amiFr, personnaliser } from "../src/contenus/histoires-perso";
import { listeMotsDuJour, motDuJour, numeroDuJour } from "../src/metier/motDuJour";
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

// ---------- ADR-030 : chasse au trésor, défis, histoires personnalisées, mot du jour ----------
// Chasse : 3 missions, stables dans la journée, différentes d'un jour à l'autre, jamais de mot écarté
const pc = { lecons: Object.fromEntries(LECONS.slice(0, 30).map((l) => [l.id, 1])), mots: {}, jours: [] };
const m1 = missionsDuJour(pc, "alessia", "2026-12-25");
ok(m1.length === 3 && new Set(m1.map((x) => x.mot.en)).size === 3);
ok(JSON.stringify(m1) === JSON.stringify(missionsDuJour(pc, "alessia", "2026-12-25")), "mêmes missions toute la journée");
const variantes = new Set(Array.from({ length: 30 }, (_, i) => missionsDuJour(pc, "alessia", `2026-11-${String(i + 1).padStart(2, "0")}`).map((x) => x.mot.en).join()));
ok(variantes.size > 20, "les missions changent d'un jour à l'autre");
ok(missionsDuJour({ lecons: {}, mots: {}, jours: [] }, "enfant1", "2026-12-25").every((x) => x.mot.cat === "couleurs") , "débutant : missions de couleurs");
for (let i = 1; i <= 28; i++) for (const x of missionsDuJour(pc, "eleanor", `2026-02-${String(i).padStart(2, "0")}`)) { ok(!["knife", "key", "breakfast"].includes(x.mot.en)); ok(x.en.includes(x.mot.en) && !/undefined/.test(x.en + x.fr)); }
// Défis : semaine du lundi 21 au dimanche 27 décembre 2026
ok(joursDeLaSemaine(new Date(2026, 11, 25)).join() === "2026-12-21,2026-12-22,2026-12-23,2026-12-24,2026-12-25,2026-12-26,2026-12-27");
ok(joursDeLaSemaine(new Date(2026, 11, 27))[0] === "2026-12-21" && joursDeLaSemaine(new Date(2026, 11, 28))[0] === "2026-12-28", "dimanche et lundi");
const quinze = TOUS_LES_MOTS.slice(0, 15).map((m) => m.en);
const pd = { lecons: {}, mots: {}, jours: ["2026-12-20", "2026-12-21", "2026-12-22", "2026-12-24", "2026-12-25"], journal: { "2026-12-20": { lecons: 9, ok: ["zebra"], ko: [] }, "2026-12-21": { lecons: 2, ok: quinze.slice(0, 8), ko: [] }, "2026-12-25": { lecons: 1, ok: quinze.slice(6), ko: [] } } };
const sd = semaineDe(pd, new Date(2026, 11, 25));
ok(sd.id === "2026-12-21" && sd.defis.map((d) => d.fait).join() === "4,3,15" && sd.reussie && !sd.reclamee && sd.medailles === 0, JSON.stringify(sd.defis.map((d) => d.fait)));
ok(!semaineDe(pd, new Date(2026, 11, 28)).reussie, "le lundi suivant, tout repart à zéro");
ok(semaineDe({ ...pd, trophees: ["2026-12-21", "2026-12-14"] }, new Date(2026, 11, 25)).reclamee);
// Cadeaux rares : débloqués par les médailles, jamais achetables sans
const rare = RARES[1];
ok(!accessible({ lecons: {}, mots: {}, jours: [], bonus: 99, trophees: ["a"] }, rare) && accessible({ lecons: {}, mots: {}, jours: [], trophees: ["a", "b"] }, rare));
ok(solde({ lecons: {}, mots: {}, jours: [], bonus: 7, achats: RARES.map((r) => r.id) }) === 7, "un cadeau rare ne coûte rien");
// Fusion des nouveaux champs
const fa = fusionnerProgres({ lecons: {}, mots: {}, jours: [], chasse: { date: "2026-12-25", faits: ["red"] }, trophees: ["2026-12-14"] }, { lecons: {}, mots: {}, jours: [], chasse: { date: "2026-12-25", faits: ["blue", "red"] }, trophees: ["2026-12-21"] })!;
ok(fa.chasse!.faits.sort().join() === "blue,red" && fa.trophees!.join() === "2026-12-14,2026-12-21");
ok(fusionnerProgres({ lecons: {}, mots: {}, jours: [], chasse: { date: "2026-12-24", faits: ["red", "nose", "book"] } }, { lecons: {}, mots: {}, jours: [], chasse: { date: "2026-12-25", faits: [] } })!.chasse!.date === "2026-12-25", "la chasse du jour le plus récent gagne");
// Histoires personnalisées : plus aucun marqueur, images existantes, français sans genre
for (const animal of ANIMAUX) for (const couleur of ["pink", "purple", "green", "blue", "yellow"] as const)
  for (const h of HISTOIRES_PERSO) {
    const hp = personnaliser(h, "Léa", { animal: animal.cle, couleur });
    const tout = JSON.stringify(hp);
    ok(!/[{}]/.test(hp.titreEn + hp.pages.map((p) => p.affiche + p.morceaux.map((x) => x[0]).join()).join()), "marqueur oublié : " + h.id);
    ok(tout.includes("Léa") && !/content |contente|fatigué|heureux|heureuse/.test(tout), "français sans genre : " + h.id);
  }
ok(amiFr({ animal: "unicorn", couleur: "purple" }) === "la licorne violette" && amiFr({ animal: "bee", couleur: "green" }) === "l'abeille verte" && amiFr({ animal: "cat", couleur: "blue" }) === "le chat bleu");
for (const h of HISTOIRES_PERSO) { ok(h.pages.length <= 6 && !!h.pages[h.pages.length - 1].dire); for (const pg of h.pages) for (const [mot, cat] of pg.images) ok(mot === "@ami" || TOUS_LES_MOTS.some((m) => m.en === mot && m.cat === cat), `image inconnue ${mot}|${cat} dans ${h.id}`); }
// Mot du jour : fichier du widget à jour, même mot toute la journée, tous différents d'un jour à l'autre
const liste = listeMotsDuJour();
ok(JSON.stringify(liste.map(({ en, fr, image }) => ({ en, fr, image }))) + "\n" === readFileSync(new URL("../public/mot-du-jour.json", import.meta.url), "utf8"), "public/mot-du-jour.json n'est pas à jour : lance npx tsx scripts/mot-du-jour.ts");
ok(liste.length > 150 && liste.every((m) => existsSync(new URL("../public/" + m.image, import.meta.url))), "images du mot du jour présentes");
ok(numeroDuJour(new Date(2026, 11, 25, 0, 5)) === numeroDuJour(new Date(2026, 11, 25, 23, 55)) && numeroDuJour(new Date(2026, 11, 26)) === numeroDuJour(new Date(2026, 11, 25)) + 1);
ok(numeroDuJour(new Date(1970, 0, 1)) === 0 && numeroDuJour(new Date(2026, 11, 25)) === 20812, "même numéro que LocalDate.toEpochDay() : " + numeroDuJour(new Date(2026, 11, 25)));
ok(motDuJour(new Date(2026, 11, 25)).en !== motDuJour(new Date(2026, 11, 26)).en);
ok(parentDe("/chasse/alessia/") === "/carte/alessia/" && parentDe("/voiture/alessia/") === "/histoires/alessia/" && parentDe("/diplome/alessia/") === "/album/alessia/" && parentDe("/confidentialite/") === "/parents/");
console.log("OK", n);
