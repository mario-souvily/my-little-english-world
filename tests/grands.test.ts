/**
 * Tests sans navigateur de MY ENGLISH WORLD, l'appli des 9-15 ans (npx tsx tests/grands.test.ts) — ADR-039 :
 * forme du contenu (paliers, sections, espagnol), phrases à trou sans ambiguïté, questions, voix enregistrées,
 * ouverture des paliers et des étapes, points et série de jours, questions du bilan.
 * Affiche « OK n » ou lève une erreur. À lancer après toute modification de src/grands/contenu.ts.
 */
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { aUneImage } from "../src/contenus/images";
import { PALIERS, SECTIONS, TOUTES_LES_ETAPES, etapeDe, etapeOuverte, palierDe, palierOuvert, points, serie } from "../src/grands/contenu";
import { QUESTIONS_BILAN, SEUIL_BILAN, questionsBilan } from "../src/grands/Activites";
import { ES } from "../src/contenus/traductions-es";
import { fichierVoix } from "../src/metier/voix";
import { parentDe } from "../src/composants/Navigation";
import { readFileSync } from "node:fs";

let n = 0;
const ok = (c: unknown, m = "") => { assert.ok(c, m); n++; };
const voix = (texte: string, max = false) => { const f = fichierVoix(texte, "en", max ? "m" : undefined); ok(f && existsSync(new URL(`../public/voix/${f}.mp3`, import.meta.url)), `voix manquante : ${texte}`); };
const plein = (...t: (string | undefined)[]) => t.every((x) => typeof x === "string" && x.trim().length > 0);

// --- Forme générale ---
ok(PALIERS.length === 6 && PALIERS.map((p) => p.n).join() === "1,2,3,4,5,6", "six paliers numérotés");
ok(PALIERS[0].etapes.length > 0 && PALIERS[1].etapes.length > 0, "les paliers 1 et 2 sont écrits");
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
const jour = (d: number) => `2026-12-${String(d).padStart(2, "0")}`;
const le28 = new Date(2026, 11, 28);
ok(serie([], le28) === 0 && serie([jour(28)], le28) === 1 && serie([jour(26), jour(27), jour(28)], le28) === 3, "série de jours");
ok(serie([jour(26), jour(27)], le28) === 2 && serie([jour(24), jour(25)], le28) === 0 && serie([jour(24), jour(26), jour(27)], le28) === 2, "la série tient jusqu'au lendemain, puis retombe à zéro");

// --- Espagnol : tous les textes d'interface de l'appli des grands sont traduits ---
for (const f of ["Ecrans.tsx", "Activites.tsx"]) {
  const s = readFileSync(new URL("../src/grands/" + f, import.meta.url), "utf8");
  for (const m of s.matchAll(/\btr\("((?:[^"\\]|\\.)+)"/g)) ok(typeof ES[m[1]] === "string", `traduction espagnole manquante : ${m[1]}`);
}
// --- Bouton retour d'Android ---
ok(parentDe("/g/enfant1/") === "/" && parentDe("/g/reglages/") === "/" && parentDe("/g/enfant1/p2-g-negation/") === "/g/enfant1/", "retour : étape → tableau du joueur → accueil");
console.log("OK", n);
