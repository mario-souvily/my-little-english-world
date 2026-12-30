/**
 * Tests sans navigateur de MY ENGLISH WORLD, l'appli des 9-15 ans (npx tsx tests/grands.test.ts) — ADR-039 :
 * forme du contenu (paliers, sections, espagnol), phrases à trou sans ambiguïté, questions, voix enregistrées,
 * ouverture des paliers et des étapes, points et série de jours, questions du bilan.
 * Affiche « OK n » ou lève une erreur. À lancer après toute modification de src/grands/contenu.ts.
 */
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { aUneImage } from "../src/contenus/images";
import { BADGES, PALIERS, SECTIONS, TOUTES_LES_ETAPES, badgesGagnes, badgesMerites, etapeDe, etapeOuverte, meilleureSerie, palierDe, palierOuvert, points, serie } from "../src/grands/contenu";
import { voixDesGrands } from "../scripts/voix/liste-grands";
import { QUESTIONS_BILAN, QUESTIONS_ENTRAINEMENT, SEUIL_BILAN, etoilesBilan, questionsBilan, questionsEntrainement } from "../src/grands/Activites";
import { ES } from "../src/contenus/traductions-es";
import { fichierVoix } from "../src/metier/voix";
import { parentDe } from "../src/composants/Navigation";
import { readFileSync } from "node:fs";

let n = 0;
const jour = (d: number) => `2026-12-${String(d).padStart(2, "0")}`;
const ok = (c: unknown, m = "") => { assert.ok(c, m); n++; };
const voix = (texte: string, max = false) => { const f = fichierVoix(texte, "en", max ? "m" : undefined); ok(f && existsSync(new URL(`../public/voix/${f}.mp3`, import.meta.url)), `voix manquante : ${texte}`); };
const plein = (...t: (string | undefined)[]) => t.every((x) => typeof x === "string" && x.trim().length > 0);

// --- Forme générale ---
ok(PALIERS.length === 6 && PALIERS.map((p) => p.n).join() === "1,2,3,4,5,6", "six paliers numérotés");
ok(PALIERS.every((p) => p.etapes.length > 20), "les six paliers sont écrits");
const ids = TOUTES_LES_ETAPES.map((e) => e.id);
ok(new Set(ids).size === ids.length, "identifiants d'étape uniques");
for (const p of PALIERS) {
  ok(plein(p.nom, p.cadre, p.fr, p.es), `palier ${p.n} : textes`);
  if (!p.etapes.length) continue;
  ok(p.etapes.at(-1)!.id === `p${p.n}-bilan` && p.etapes.filter((e) => e.section === "bilan").length === 1, `palier ${p.n} : un bilan, en dernier`);
  for (const s of Object.keys(SECTIONS)) ok(p.etapes.some((e) => e.section === s), `palier ${p.n} : section ${s} présente`);
  ok(p.etapes.flatMap((e) => e.mots ?? []).length >= 20 && p.etapes.flatMap((e) => e.trous ?? []).length >= 20, `palier ${p.n} : assez de matière pour le bilan`);
  const q = questionsBilan(p, "fr");
  ok(q.length === QUESTIONS_BILAN && SEUIL_BILAN < QUESTIONS_BILAN, `palier ${p.n} : ${QUESTIONS_BILAN} questions au bilan`);
  ok(QUESTIONS_BILAN === 25 && SEUIL_BILAN === 20 && new Set(q.map((x) => x.cle)).size === 25, `palier ${p.n} : 25 questions différentes, 20 pour réussir (ADR-041, seuil fixé par Mario)`);
  for (const x of q) ok(x.choix.includes(x.bonne) && new Set(x.choix).size === x.choix.length && x.choix.length >= 2, `bilan : choix de « ${x.enonce} »`);
}

// --- Chaque étape ---
for (const e of TOUTES_LES_ETAPES) {
  ok(new RegExp(`^p[1-6]-(${e.section === "bilan" ? "bilan" : e.section + "-[a-z0-9-]+"})$`).test(e.id), `identifiant ${e.id}`);
  ok(plein(e.titreEn, e.titreFr, e.titreEs, e.emoji), `${e.id} : titres`);
  ok(etapeDe(e.id) === e && palierDe(e.id)!.n === Number(e.id[1]), `${e.id} : retrouvée`);
  if (e.section === "v") {
    ok(e.mots && e.mots.length >= 4 && e.mots.length <= 10, `${e.id} : 4 à 10 mots`);
    ok(new Set(e.mots!.map((m) => m.en)).size === e.mots!.length, `${e.id} : pas de doublon`);
    for (const m of e.mots!) { ok(plein(m.en, m.fr, m.es), `${e.id} : ${m.en}`); voix(m.en); if (m.image) ok(aUneImage(m.image[0], m.image[1]), `${e.id} : image de ${m.en}`); }
  }
  if (e.section === "g") {
    ok(plein(e.regle?.fr, e.regle?.es) && e.regle!.fr.length <= 260, `${e.id} : règle courte, en deux langues`);
    ok(e.trous && e.trous.length >= 6, `${e.id} : au moins 6 phrases`);
    for (const t of e.trous!) {
      const trouves = t.phrase.match(new RegExp(`(^|[^A-Za-z'])${t.trou.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=$|[^A-Za-z'])`, "g")) ?? [];
      ok(trouves.length === 1, `${e.id} : « ${t.trou} » doit apparaître une seule fois dans « ${t.phrase} »`);
      ok(t.faux.length >= 1 && !t.faux.includes(t.trou) && new Set(t.faux).size === t.faux.length, `${e.id} : mauvaises réponses de « ${t.phrase} »`);
      ok(plein(t.fr, t.es), `${e.id} : traduction de « ${t.phrase} »`);
      voix(t.phrase);
    }
  }
  if (e.section === "e") {
    const d = e.dialogue!;
    ok(d.repliques.length >= 4 && d.questions.length >= 2, `${e.id} : dialogue et questions`);
    for (const r of d.repliques) { ok(plein(r.en, r.fr, r.es), `${e.id} : réplique`); voix(r.en, r.qui === "max"); }
    for (const q of d.questions) { ok(q.choix.length >= 2 && new Set(q.choix.map((c) => c.en)).size === q.choix.length, `${e.id} : choix de « ${q.en} »`); voix(q.en, true); for (const c of q.choix) voix(c.en); }
  }
  if (e.section === "l") {
    ok(e.texte!.length >= 5 && e.questions!.length >= 2, `${e.id} : texte et questions`);
    for (const p of e.texte!) { ok(plein(p.en, p.fr, p.es), `${e.id} : phrase « ${p.en} »`); voix(p.en); }
    for (const q of e.questions!) ok(q.choix.length === 3 && new Set(q.choix).size === 3 && plein(q.en, ...q.choix), `${e.id} : question « ${q.en} »`);
  }
  if (e.section === "s") {
    ok(e.phrases!.length >= 4, `${e.id} : au moins 4 phrases à répéter`);
    for (const p of e.phrases!) { ok(plein(p.en, p.fr, p.es), `${e.id} : ${p.en}`); voix(p.en); }
  }
}
// Palier 2 et suivants : aucun mot ne doit avoir deux traductions différentes dans le même palier (quiz ambigu).
for (const p of PALIERS.slice(1)) {
  const vus = new Map<string, string>();
  for (const m of p.etapes.flatMap((e) => e.mots ?? [])) { ok(!vus.has(m.en) || vus.get(m.en) === m.fr, `palier ${p.n} : « ${m.en} » a deux traductions`); vus.set(m.en, m.fr); }
}

// Volume annoncé à Mario : environ 1 000 mots nouveaux, 60 leçons de grammaire, 30 textes (paliers 2 à 6), sans doublon.
{
  const ecrits = PALIERS.slice(1);
  const tous = ecrits.flatMap((p) => p.etapes.flatMap((e) => e.mots ?? []).map((m) => m.en));
  ok(new Set(tous).size === tous.length, `mot en double entre les paliers 2 à 6 : ${tous.filter((m, i) => tous.indexOf(m) !== i).join(", ")}`);
  ok(tous.length >= 1000, `au moins 1 000 mots dans les paliers 2 à 6 (${tous.length})`);
  ok(ecrits.flatMap((p) => p.etapes).filter((e) => e.section === "g").length >= 60, "au moins 60 leçons de grammaire");
  ok(ecrits.flatMap((p) => p.etapes).filter((e) => e.section === "l").length >= 30, "au moins 30 textes");
  // Un mot déjà appris au palier 1 (même mot, article mis à part) ne compte pas comme nouveau : aucun n'est accepté,
  // sauf les faux jumeaux ci-dessous (même forme, autre sens : « to book » réserver, « a square » une place…).
  const nu = (x: string) => x.toLowerCase().replace(/^(a|an|the|to) /, "");
  const palier1 = new Set(PALIERS[0].etapes.flatMap((e) => e.mots ?? []).map((m) => nu(m.en)));
  const FAUX_JUMEAUX = ["to book", "to cook", "a square", "a cold", "to cross", "to train", "a play"];
  const repris = tous.filter((m) => palier1.has(nu(m)) && !FAUX_JUMEAUX.includes(m));
  ok(repris.length === 0, `mots des paliers 2 à 6 déjà vus au palier 1 : ${repris.join(", ")}`);
}

// --- Ouverture ---
ok(palierOuvert(1, {}) && !palierOuvert(2, {}) && palierOuvert(2, { "p1-bilan": 1 }) && palierOuvert(3, {}, true), "un palier s'ouvre avec le bilan du précédent");
const v1 = PALIERS[0].etapes.filter((e) => e.section === "v");
ok(etapeOuverte(v1[0].id, {}) && !etapeOuverte(v1[1].id, {}) && etapeOuverte(v1[1].id, { [v1[0].id]: 1 }), "dans une section, une étape ouvre la suivante");
ok(etapeOuverte(v1[5].id, { [v1[5].id]: 2 }) && etapeOuverte(v1[5].id, {}, true), "une étape déjà faite reste ouverte ; le parent peut tout ouvrir");
for (const s of Object.keys(SECTIONS)) ok(etapeOuverte(PALIERS[0].etapes.find((e) => e.section === s)!.id, {}), `palier 1 : la section ${s} commence ouverte`);
ok(etapeOuverte("p1-bilan", {}) && !etapeOuverte("p2-bilan", {}) && !etapeOuverte("p2-v-matieres", {}) && etapeOuverte("p2-v-matieres", { "p1-bilan": 1 }), "le bilan du palier 1 est libre ; le palier 2 est fermé avant");
ok(!etapeOuverte("inconnue", {}), "étape inconnue : fermée");

// --- Points et série ---
ok(points({}) === 0 && points({ [v1[0].id]: 3, "p1-bilan": 2, "animaux-1": 3 }) === 50, "10 points par étoile, sans compter les leçons de l'autre appli");
const le28 = new Date(2026, 11, 28);
ok(serie([], le28) === 0 && serie([jour(28)], le28) === 1 && serie([jour(26), jour(27), jour(28)], le28) === 3, "série de jours");
ok(serie([jour(26), jour(27)], le28) === 2 && serie([jour(24), jour(25)], le28) === 0 && serie([jour(24), jour(26), jour(27)], le28) === 2, "la série tient jusqu'au lendemain, puis retombe à zéro");

// --- Espagnol : tous les textes d'interface de l'appli des grands sont traduits ---
for (const f of ["Ecrans.tsx", "Activites.tsx"]) {
  const s = readFileSync(new URL("../src/grands/" + f, import.meta.url), "utf8");
  for (const m of s.matchAll(/\btr\("((?:[^"\\]|\\.)+)"/g)) ok(typeof ES[m[1]] === "string", `traduction espagnole manquante : ${m[1]}`);
}
// --- Badges ---
{
  ok(new Set(BADGES.map((b) => b.id)).size === BADGES.length && BADGES.every((b) => plein(b.id, b.emoji, b.fr, b.es)), "badges : identifiants uniques, deux langues");
  ok(badgesMerites({}, []).length === 0, "aucun badge au départ");
  ok(meilleureSerie([]) === 0 && meilleureSerie([jour(1), jour(2), jour(3), jour(10), jour(11)]) === 3 && meilleureSerie(["2026-12-31", "2027-01-01"]) === 2, "plus longue série, même à cheval sur deux années");
  const dixVocab = Object.fromEntries(PALIERS[1].etapes.filter((e) => e.section === "v").slice(0, 10).map((e) => [e.id, 1]));
  const m = badgesMerites({ ...dixVocab, "p1-bilan": 3 }, [jour(5), jour(6), jour(7)]);
  ok(["premier-pas", "serie-3", "mots-100", "sans-faute", "palier-1"].every((b) => m.includes(b)) && !m.includes("serie-7") && !m.includes("mots-500") && !m.includes("palier-2"), "badges mérités : " + m.join(", "));
  const tout = Object.fromEntries(TOUTES_LES_ETAPES.map((e) => [e.id, 3]));
  ok(badgesMerites(tout, Array.from({ length: 30 }, (_, i) => jour(i + 1))).length === BADGES.length, "tous les badges peuvent être gagnés");
  ok(badgesGagnes({ "badge-serie-7": 1, "badge-inconnu": 1 }).join() === "serie-7" && points({ "badge-serie-7": 1 }) === 0, "un badge noté est retrouvé et ne donne pas de points");
}
// --- La liste des voix à retirer de l'appli des petits est à jour, et ne contient aucune voix des petits ---
{
  const liste = JSON.parse(readFileSync(new URL("../scripts/voix/voix-des-grands.json", import.meta.url), "utf8")) as string[];
  ok(JSON.stringify(liste) === JSON.stringify(voixDesGrands()), "scripts/voix/voix-des-grands.json n'est plus à jour : npx tsx scripts/voix/liste-grands.ts");
  for (const texte of ["cat", "Hello!", "red", "The cat is black."]) ok(!liste.includes(fichierVoix(texte, "en") ?? "?"), `la voix de « ${texte} » doit rester dans l'appli des petits`);
  ok(liste.length > 1500, "plus de 1 500 voix ne servent qu'aux grands");
}

// --- Bouton retour d'Android ---
ok(parentDe("/g/enfant1/") === "/" && parentDe("/g/reglages/") === "/" && parentDe("/g/enfant1/p2-g-negation/") === "/g/enfant1/", "retour : étape → tableau du joueur → accueil");
// --- ADR-041 : entraînement libre (questions prises dans les étapes faites) et étoiles du bilan à 25 questions ---
{
  ok([18, 19, 20, 21, 22, 24, 25].map((x) => etoilesBilan(x)).join() === "0,0,1,1,2,2,3", "bilan : 20 pour réussir, 22 pour deux étoiles, 25 pour trois");
  const faites = TOUTES_LES_ETAPES.filter((e) => ["p1-v-couleurs-1", "p1-v-animaux-1", "p1-g-etre", "p2-g-present"].includes(e.id));
  ok(faites.length === 4, "étapes de l'essai trouvées");
  const motsFaits = new Set(faites.flatMap((e) => (e.mots ?? []).map((m) => m.en)));
  const phrasesFaites = new Set(faites.flatMap((e) => (e.trous ?? []).map((t) => t.phrase)));
  for (const langue of ["fr", "es"] as const) {
    const v = questionsEntrainement("v", faites, {}, langue, "9-11");
    ok(v.length === QUESTIONS_ENTRAINEMENT && v.every((q) => motsFaits.has(q.cle) && q.choix.length === 3 && q.choix.includes(q.bonne) && new Set(q.choix).size === 3), `entraînement vocabulaire (${langue}) : 10 mots déjà vus, 3 réponses pour les 9-11 ans`);
    ok(v.some((q) => q.bonne === q.cle) && v.some((q) => q.bonne !== q.cle), "vocabulaire dans les deux sens");
    const g = questionsEntrainement("g", faites, {}, langue, "12-15");
    ok(g.length === QUESTIONS_ENTRAINEMENT && g.every((q) => phrasesFaites.has(q.cle) && q.choix.includes(q.bonne)), "entraînement grammaire : des phrases de leçons faites");
    const m = questionsEntrainement("mix", faites, {}, langue, "12-15");
    ok(m.length === QUESTIONS_ENTRAINEMENT && m.some((q) => motsFaits.has(q.cle)) && m.some((q) => phrasesFaites.has(q.cle)) && m.filter((q) => motsFaits.has(q.cle)).every((q) => q.choix.length === 4), "mix : des mots et des phrases, 4 réponses pour les 12-15 ans");
  }
  const rate = [...phrasesFaites][7];
  for (let i = 0; i < 5; i++) ok(questionsEntrainement("g", faites, { [rate]: { ok: 0, ko: 3 } }, "fr", "9-11").some((q) => q.cle === rate), "la phrase la plus ratée revient toujours");
  ok(questionsEntrainement("mix", [], {}, "fr", "9-11").length === 0, "rien de fait : aucune question");
}
console.log("OK", n);
