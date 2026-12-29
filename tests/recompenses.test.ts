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
import * as R from "../src/metier/recompenses";
import * as S from "../src/donnees/stockage";
import { imageDe } from "../src/contenus/images";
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

// ---------- ADR-040 (29/12/2026) : images de politesse, pièces, âges, pelages, œuf et amis, maison qui grandit ----------
{
  const vide = (plus: object = {}) => ({ lecons: {}, mots: {}, jours: [], ...plus });
  // Les trois saluts : trois tableaux différents, trois pictogrammes de secours différents
  const saluts = [imageDe("Hello!", "politesse"), imageDe("Bye-bye!", "politesse"), imageDe("Goodbye!", "politesse2")] as { type: string; valeur: string; tableau?: string }[];
  ok(saluts.map((x) => x.tableau).join() === "hello,byebye,goodbye", "un tableau par salut");
  const octets = saluts.map((x) => readFileSync(new URL("../public" + x.valeur, import.meta.url)).toString("base64"));
  ok(new Set(octets).size === 3, "les trois pictogrammes de secours sont des images différentes");
  ok(!(imageDe("Thank you!", "politesse") as { tableau?: string }).tableau, "les autres phrases gardent la bulle");
  // Tout ce qui s'achète : identifiants uniques, un dessin par objet
  const tous = [...R.CADEAUX, ...R.PIECES, ...R.PELAGES, ...R.AMIS, ...R.MAISONS];
  ok(new Set(tous.map((x) => x.id)).size === tous.length, "identifiants uniques (cadeaux, pièces, pelages, amis, maisons)");
  for (const x of [...R.CADEAUX, ...R.PIECES, ...R.AMIS, ...R.MAISONS]) ok(existsSync(new URL(`../public/images/maison/${x.id}.webp`, import.meta.url)), `dessin manquant : ${x.id} (scripts/images/generer_maison.py)`);
  ok(R.MEUBLES_PIECES.length === 24 && R.PIECES.every((x) => R.meublesDe(x.id).length >= 6), "six objets par nouvelle pièce");
  const prixTotal = [...R.CADEAUX, ...R.PIECES, ...R.PELAGES].reduce((n, x) => n + x.prix, 0) + 8 * R.PRIX_OEUF;
  ok(prixTotal === 764, `il y a ${prixTotal} étoiles à dépenser (182 avant le 29/12/2026) : plus que les 522 du parcours, l'enfant doit choisir`);
  for (const m of R.MEUBLES_PIECES) ok(!(m.x > 31 && m.x < 76 && m.y > 35), `${m.id} est au milieu de la pièce : il serait caché par le compagnon`);
  // Âges et maison
  ok(R.AGES.length === 10 && R.ageDe(149).rang === 5 && R.ageDe(150).rang === R.RANG_HERO && R.ageDe(449).rang === 8 && R.ageDe(450).manque === null && R.ageDe(449).manque === 1, "dix âges, le dernier à 450");
  ok(R.AGES[R.AGES.length - 1].seuil < 522, "le dernier âge reste atteignable avec les étoiles du parcours");
  ok(R.maisonDe(0).maison.id === "h-hut" && R.maisonDe(60).maison.id === "h-house" && R.maisonDe(149).manque === 1 && R.maisonDe(150).maison.id === "h-garden" && R.maisonDe(350).maison.id === "h-castle" && R.maisonDe(999).manque === null, "la maison grandit à 60, 150 et 350");
  // Pièces : fermées au départ, un objet ne s'achète pas dans une pièce fermée
  const tulipe = R.CADEAUX.find((c) => c.id === "m-tulip")!;
  ok(R.pieceOuverte(vide(), "salon") && !R.pieceOuverte(vide(), "p-garden") && !R.accessible(vide({ bonus: 50 }), tulipe) && R.accessible(vide({ bonus: 50, achats: ["p-garden"] }), tulipe), "pièce fermée : rien à y acheter");
  ok(R.solde(vide({ bonus: 100, achats: ["p-garden", "c-rainbow", "o-1", "m-tulip", "a-tie"] })) === 100 - 15 - 30 - 25 - 4 - 5, "pièces, pelages et œufs comptent dans les dépenses");
  // Tenue : accessoires, pelage et ami vivent dans la même liste
  const pt = vide({ bonus: 200, achats: ["a-bow", "a-glasses", "c-spots", "c-galaxy", "o-1"], tenue: { liste: ["c-spots", "a-bow", "c-galaxy", "a-glasses", "c-rainbow"], maj: 1 } });
  ok(R.pelagePorte(pt) === "galaxy" && R.accessoiresPortes(pt).map((a) => a.id).join() === "a-bow,a-glasses", "le dernier pelage ACHETÉ est porté ; nœud et lunettes ensemble");
  ok(R.allureDe(pt).rang === R.ageDe(200).rang && R.allureDe(pt).pelage === "galaxy");
  for (const a of ANIMAUX) { ok(["tete", "oreilles", "yeux", "cou", "main", "pieds"].every((e) => (R.REPERES[a.cle] as Record<string, number[]>)[e]?.length >= 3), `repères complets : ${a.cle}`); ok(R.CAPES[a.cle].length === 5); }
  // Les amis : ordre stable par enfant, différent d'un enfant à l'autre, les huit y sont
  const ordres = ["alessia", "eleanor", "enfant1", "enfant2", "enfant3", "enfant4"].map((e) => R.ordreAmis(e).map((x) => x.id).join());
  ok(ordres.every((o) => o.split(",").sort().join() === R.AMIS.map((x) => x.id).sort().join()), "chaque enfant aura les huit amis");
  ok(new Set(ordres).size >= 5 && R.ordreAmis("alessia").map((x) => x.id).join() === ordres[0], "ordre stable, différent selon l'enfant");
  const po = vide({ bonus: 99, achats: ["o-1", "o-2"], oeuf: { id: "o-2", fait: 3 } });
  ok(R.oeufEnCours(po)!.fait === 3 && !R.oeufEnCours(po)!.pret && R.amisNes(po, "alessia").length === 1 && R.amiActif(po, "alessia")!.id === R.ordreAmis("alessia")[0].id && R.prochainOeuf(po) === null, "un œuf en cours, un ami né");
  ok(R.oeufEnCours({ ...po, oeuf: { id: "o-2", fait: 9 } })!.pret && R.oeufEnCours({ ...po, oeuf: { id: "o-2", fait: 5, eclos: true } }) === null && R.prochainOeuf({ ...po, oeuf: { id: "o-2", fait: 5, eclos: true } }) === "o-3");
  ok(R.amisNes(vide({ achats: ["o-1"] }), "alessia").length === 1, "œuf acheté sans suivi (vieille sauvegarde) : compté comme éclos");
  ok(R.prochainOeuf(vide({ achats: [1, 2, 3, 4, 5, 6, 7, 8].map((i) => `o-${i}`) })) === null, "huit œufs au plus");
  // Fusion de l'œuf
  const fo = (x: object, y: object) => fusionnerProgres(vide(x), vide(y))!.oeuf;
  ok(JSON.stringify(fo({ oeuf: { id: "o-1", fait: 2 } }, { oeuf: { id: "o-1", fait: 4 } })) === '{"id":"o-1","fait":4}' && fo({ oeuf: { id: "o-1", fait: 5, eclos: true } }, { oeuf: { id: "o-1", fait: 3 } })!.eclos === true, "même œuf : le plus avancé, éclos s'il l'est d'un côté");
  ok(fo({ oeuf: { id: "o-2", fait: 1 } }, { oeuf: { id: "o-1", fait: 5 } })!.id === "o-2" && fo({}, { oeuf: { id: "o-1", fait: 1 } })!.id === "o-1" && fo({}, {}) === undefined, "œuf au plus grand numéro");

  // Les gestes, avec un stockage simulé (localStorage n'existe pas hors du navigateur)
  const boite = new Map<string, string>();
  Object.assign(globalThis, { localStorage: { getItem: (k: string) => boite.get(k) ?? null, setItem: (k: string, v: string) => void boite.set(k, v), removeItem: (k: string) => void boite.delete(k) }, window: { dispatchEvent: () => true } });
  const E = "enfant1";
  S.ajouterBonus(E, 150);
  ok(!R.acheterCadeau(E, "m-tulip") && R.ouvrirPiece(E, "p-garden") && !R.ouvrirPiece(E, "p-garden") && R.acheterCadeau(E, "m-tulip"), "ouvrir le jardin, puis y poser la tulipe");
  ok(R.basculerPelage(E, "c-spots") === "achete" && R.pelagePorte(S.lireProgres(E)) === "spots" && R.basculerPelage(E, "c-spots") === "enleve" && R.pelagePorte(S.lireProgres(E)) === undefined && R.basculerPelage(E, "c-spots") === "mis", "pelage acheté, enlevé, remis");
  ok(R.acheterCadeau(E, "a-bow") && R.pelagePorte(S.lireProgres(E)) === "spots", "acheter un accessoire ne retire pas le pelage");
  R.basculerAccessoire(E, "a-bow");
  ok(R.pelagePorte(S.lireProgres(E)) === "spots" && R.accessoiresPortes(S.lireProgres(E)).length === 0, "enlever un accessoire ne retire pas le pelage");
  ok(R.acheterOeuf(E) && !R.acheterOeuf(E) && R.eclore(E) === null, "un seul œuf à la fois ; il n'éclot pas avant cinq leçons");
  S.enregistrerPartie(E, [{ mot: "cat", ok: true }]); // un mini-jeu ne compte pas
  ok(S.lireProgres(E).oeuf!.fait === 0, "un mini-jeu ne fait pas avancer l'œuf");
  for (let i = 0; i < 4; i++) S.enregistrerPartie(E, [], { id: "politesse-1", etoiles: 1 });
  ok(S.lireProgres(E).oeuf!.fait === 4 && R.eclore(E) === null, "quatre leçons : pas encore");
  S.enregistrerPartie(E, [], { id: "politesse-1", etoiles: 3 });
  S.enregistrerPartie(E, [], { id: "politesse-2", etoiles: 3 });
  const ne = R.eclore(E)!;
  ok(ne.id === R.ordreAmis(E)[0].id && R.amiActif(S.lireProgres(E), E)!.id === ne.id && R.oeufEnCours(S.lireProgres(E)) === null && R.eclore(E) === null, "cinq leçons (même rejouées) : l'œuf éclot, l'ami suit le compagnon");
  ok(R.pelagePorte(S.lireProgres(E)) === "spots", "l'ami ne retire pas le pelage");
  const avant = R.solde(S.lireProgres(E));
  ok(R.acheterOeuf(E) && R.solde(S.lireProgres(E)) === avant - R.PRIX_OEUF && S.lireProgres(E).oeuf!.id === "o-2" && R.amisNes(S.lireProgres(E), E).length === 1, "deuxième œuf");
  R.choisirAmi(E, "f-inconnu"); R.choisirAmi(E, R.ordreAmis(E)[1].id);
  ok(R.amiActif(S.lireProgres(E), E)!.id === ne.id, "on ne choisit qu'un ami déjà né");
}
console.log("OK", n);
