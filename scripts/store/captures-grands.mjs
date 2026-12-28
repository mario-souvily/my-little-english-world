/**
 * captures-grands.mjs — Fabrique les captures d'écran de la fiche Google Play de MY ENGLISH WORLD (1080 × 1920)
 * dans store/my-english-world/captures/ (ADR-039).
 * Lancer : `npm run build:grands && npx serve@14 out -l 4173 &` puis `node scripts/store/captures-grands.mjs`
 * (PLAYWRIGHT = chemin de playwright-core si besoin). À REFAIRE après chaque changement visible de l'appli.
 * Les prénoms et les progrès sont inventés (« Tom », « Lina ») : jamais ceux d'une vraie famille.
 */
import { mkdirSync } from "node:fs";
const { chromium } = await import(process.env.PLAYWRIGHT ?? "playwright-core");
const BASE = process.env.BASE ?? "http://localhost:4173";
const SORTIE = new URL("../../store/my-english-world/captures/", import.meta.url).pathname;
mkdirSync(SORTIE, { recursive: true });
const jour = (n) => { const d = new Date(Date.now() - n * 86400000); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const faites = ["p1-bilan", "p2-v-matieres", "p2-v-sports", "p2-v-loisirs", "p2-v-ville", "p2-g-present", "p2-g-negation", "p2-g-questions", "p2-e-college", "p2-e-sport", "p2-l-journee", "p2-s-moi"];
const graine = {
  "mlew.famille": { liste: [{ cle: "enfant1", prenom: "Tom" }, { cle: "enfant2", prenom: "Lina" }], maj: 1 },
  "mlew.reglages": { tutorielVu: true },
  "mlew.reglages.enfant1": { niveau: "grand", tranche: "12-15", maj: 1 },
  "mlew.reglages.enfant2": { niveau: "grand", tranche: "9-11", maj: 1 },
  "mlew.progres.enfant1": { lecons: { ...Object.fromEntries(faites.map((l, i) => [l, i % 3 === 1 ? 2 : 3])), "badge-premier-pas": 1, "badge-serie-3": 1, "badge-serie-7": 1, "badge-palier-1": 1, "badge-sans-faute": 1 }, mots: {}, jours: [0, 1, 2, 3, 4, 5, 6, 7].map(jour) },
  "mlew.progres.enfant2": { lecons: { "p1-v-politesse-1": 3, "p1-v-couleurs-1": 3, "badge-premier-pas": 1 }, mots: {}, jours: [0, 1].map(jour) },
};
const b = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const p = await (await b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true })).newPage();
await p.addInitScript((g) => {
  window.speechSynthesis.speak = () => {}; window.speechSynthesis.cancel = () => {};
  window.Audio = function () { return { play: () => Promise.resolve(), pause() {}, addEventListener() {}, removeEventListener() {} }; };
  if (!localStorage.getItem("mlew.famille")) for (const [k, v] of Object.entries(g)) localStorage.setItem(k, JSON.stringify(v));
}, graine);
const suite = async (n) => { for (let i = 0; i < n; i++) { await p.locator("[data-suite]").click(); await p.waitForTimeout(250); } };
// Google Play accepte 8 captures par type d'appareil.
const ecrans = [
  ["1-accueil", "/", null],
  ["2-paliers", "/g/enfant1/", null],
  ["3-vocabulaire", "/g/enfant1/p3-v-voyage/", null],
  ["4-grammaire", "/g/enfant1/p2-g-continu/", null],
  ["5-phrase-a-trou", "/g/enfant1/p4-g-comparatif/", async () => { await suite(1); }],
  ["6-ecoute", "/g/enfant1/p3-e-vacances/", async () => { await p.locator("[data-texte]").click(); await suite(3); }],
  ["7-lecture", "/g/enfant1/p3-l-ecosse/", null],
  ["8-badges", "/g/enfant1/", async () => { await p.locator("[data-badges] summary").click(); }],
];
// Les paliers 3 et 4 sont fermés pour « Tom » : on les ouvre le temps des captures (réglage du parent).
await p.goto(`${BASE}/`);
await p.evaluate(() => localStorage.setItem("mlew.reglages.enfant1", JSON.stringify({ niveau: "grand", tranche: "12-15", toutOuvert: true, maj: 2 })));
for (const [nom, adresse, avant] of ecrans) {
  if (nom === "8-badges" || nom === "2-paliers") await p.evaluate((ouvert) => localStorage.setItem("mlew.reglages.enfant1", JSON.stringify({ niveau: "grand", tranche: "12-15", toutOuvert: ouvert, maj: 3 })), false);
  else await p.evaluate(() => localStorage.setItem("mlew.reglages.enfant1", JSON.stringify({ niveau: "grand", tranche: "12-15", toutOuvert: true, maj: 4 })));
  await p.goto(`${BASE}${adresse}`);
  await p.waitForSelector("main");
  await p.waitForTimeout(900);
  if (avant) await avant();
  await p.waitForTimeout(400);
  await p.screenshot({ path: `${SORTIE}${nom}.png` });
  console.log(nom);
}
await b.close();
