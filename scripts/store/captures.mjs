/**
 * captures.mjs — Fabrique les captures d'écran de la fiche Google Play (1080 × 1920) dans store/captures/.
 * Lancer : `NEXT_PUBLIC_EDITION=play npx next build && npx serve@14 out -l 4173 &` puis `node scripts/store/captures.mjs`
 * (PLAYWRIGHT = chemin de playwright-core si besoin). À REFAIRE après chaque changement visible de l'appli.
 * Les prénoms et progrès sont inventés (« Léa », « Tom ») : jamais ceux d'une vraie famille.
 */
import { mkdirSync } from "node:fs";
const { chromium } = await import(process.env.PLAYWRIGHT ?? "playwright-core");
const BASE = process.env.BASE ?? "http://localhost:4173";
const SORTIE = new URL("../../store/captures/", import.meta.url).pathname;
mkdirSync(SORTIE, { recursive: true });
const LECONS = ["politesse-1", "politesse-2", "couleurs-1", "couleurs-2", "couleurs-3", "chiffres-1", "chiffres-2", "chiffres-3", "animaux-1", "animaux-2", "animaux-3", "fruits-1", "fruits-2"];
const graine = {
  "mlew.famille": { liste: [{ cle: "enfant1", prenom: "Léa" }, { cle: "enfant2", prenom: "Tom" }], maj: 1 },
  "mlew.compagnon.enfant1": { animal: "unicorn", couleur: "pink", maj: 1 },
  "mlew.compagnon.enfant2": { animal: "turtle", couleur: "green", maj: 1 },
  "mlew.reglages.enfant2": { niveau: "grand", maj: 1 },
  "mlew.progres.enfant1": { lecons: Object.fromEntries(LECONS.map((l) => [l, 3])), mots: { red: { ok: 4, ko: 0 }, cat: { ok: 3, ko: 0 } }, jours: [], bonus: 14, achats: ["a-bow", "m-window", "m-plant", "m-teddy", "m-sofa"], tenue: { liste: ["a-bow"], maj: 1 } },
};
const b = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const p = await (await b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true })).newPage();
await p.addInitScript((g) => { window.speechSynthesis.speak = () => {}; window.speechSynthesis.cancel = () => {}; for (const [k, v] of Object.entries(g)) if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify(v)); }, graine);
const ecrans = [
  ["1-accueil", "/", null],
  ["2-carte", "/carte/enfant1/", null],
  ["3-lecon", "/lecon/enfant1/fruits-3/", null],
  ["4-jeux", "/jeux/enfant1/", null],
  ["5-memory", "/jeux/enfant1/memory/", async () => { const c = p.locator('[data-jeu="memory"] button'); await c.nth(0).click(); await c.nth(3).click(); }],
  ["6-maison", "/maison/enfant1/", null],
  ["7-album", "/album/enfant1/", null],
  ["8-histoires", "/histoires/enfant1/", null],
];
for (const [nom, chemin, action] of ecrans) {
  await p.goto(BASE + chemin);
  await p.waitForTimeout(1400);
  if (action) { await action(); await p.waitForTimeout(500); }
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.screenshot({ path: `${SORTIE}${nom}.png` });
  console.log(nom);
}
await b.close();
