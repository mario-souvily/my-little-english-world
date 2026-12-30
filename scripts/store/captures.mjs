/**
 * captures.mjs — Fabrique les captures d'écran de la fiche Google Play (1080 × 1920) dans store/captures/.
 * Lancer : `NEXT_PUBLIC_EDITION=play npx next build && npx serve@14 out -l 4173 &` puis `node scripts/store/captures.mjs`
 * (PLAYWRIGHT = chemin de playwright-core si besoin). À REFAIRE après chaque changement visible de l'appli.
 * Les prénoms et progrès sont inventés (« Léa », « Tom ») : jamais ceux d'une vraie famille.
 */
import { mkdirSync, readFileSync } from "node:fs";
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
  "mlew.reglages": { tutorielVu: true }, // sinon le tutoriel du parent couvre l'accueil
  "mlew.reglages.enfant1": { niveau: "petit", toutOuvert: true, maj: 1 }, // tous les niveaux ouverts, pour montrer les dialogues et l'écriture
  "mlew.progres.enfant1": { lecons: Object.fromEntries(LECONS.map((l) => [l, 3])), mots: { red: { ok: 4, ko: 0 }, cat: { ok: 3, ko: 0 } }, jours: [], bonus: 150, achats: ["a-bow", "a-glasses", "m-window", "m-plant", "m-teddy", "m-sofa", "p-garden", "m-tulip", "m-sunflower", "m-bird", "m-tree", "m-slide", "m-fountain", "o-1", "o-2"], tenue: { liste: ["a-bow", "a-glasses"], maj: 1 }, oeuf: { id: "o-2", fait: 3 } }, // maison agrandie (ADR-040) : âge « Hero », jardin meublé, un ami né, un œuf en cours
};
const b = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const p = await (await b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true })).newPage();
await p.addInitScript((g) => { window.speechSynthesis.speak = () => {}; window.speechSynthesis.cancel = () => {}; window.Audio = function () { return { play: () => Promise.resolve(), pause() {} }; }; for (const [k, v] of Object.entries(g)) if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify(v)); }, graine);
// Google Play accepte 8 captures par type d'appareil : on en fabrique 10, à toi de choisir.
const ecrans = [
  ["1-accueil", "/", null],
  ["2-carte", "/carte/enfant1/", null],
  ["3-lecon", "/lecon/enfant1/alphabet-1/", null],
  ["4-dialogue", "/activite/enfant1/dialogue-magasin/", async () => { await p.locator("[data-suite]").click(); }],
  ["5-ecrire", "/activite/enfant1/tracer-1/", null],
  ["6-jeux", "/jeux/enfant1/", null],
  ["7-coloriage", "/jeux/enfant1/coloriage/", null],
  ["8-histoires", "/histoires/enfant1/", null],
  ["9-maison", "/maison/enfant1/", async () => { await p.locator('[data-piece="p-garden"]').click(); await p.getByRole("button", { name: "🛋️ Home" }).click(); }],
  ["10-album", "/album/enfant1/", null],
];
for (const [nom, chemin, action] of ecrans) {
  await p.goto(BASE + chemin);
  await p.waitForTimeout(1400);
  if (action) { await action(); await p.waitForTimeout(500); }
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.screenshot({ path: `${SORTIE}${nom}.png` });
  console.log(nom);
}

// Bannière de la fiche (1024 × 500) : composée dans une page de l'appli pour avoir ses polices.
// Dessins : store/sources/*.svg (npx tsx scripts/store/compagnon-svg.tsx).
const dessin = (nom) => readFileSync(new URL(`../../store/sources/${nom}.svg`, import.meta.url), "utf8");
const g = await (await b.newContext({ viewport: { width: 1024, height: 500 }, deviceScaleFactor: 1 })).newPage();
await g.goto(BASE + "/credits/");
await g.waitForTimeout(800);
await g.evaluate(([licorne, chat, tortue]) => {
  document.body.innerHTML = `
    <div style="width:1024px;height:500px;background:linear-gradient(160deg,#BFE6FB,#EAF6FF);display:flex;align-items:center;padding:0 56px;gap:24px;overflow:hidden;position:relative">
      <div style="flex:1;display:flex;flex-direction:column;gap:14px">
        <div class="titre" style="font-size:66px;line-height:1.02;color:#123A63">My Little<br>English World</div>
        <div style="font-size:27px;font-weight:800;color:#2B6CB0;line-height:1.25">L’anglais pour les 3-8 ans<br>Mots, jeux, histoires et chansons</div>
        <div style="display:flex;gap:10px;margin-top:6px">
          <span class="titre" style="background:#26875C;color:#fff;border-radius:999px;padding:8px 20px;font-size:21px">Sans publicité</span>
          <span class="titre" style="background:#fff;color:#123A63;border-radius:999px;padding:8px 20px;font-size:21px">Sans collecte de données</span>
        </div>
      </div>
      <div style="width:430px;height:400px;position:relative;flex-shrink:0">
        <div style="position:absolute;left:0;bottom:0;width:190px">${chat}</div>
        <div style="position:absolute;right:0;bottom:6px;width:180px">${tortue}</div>
        <div style="position:absolute;left:80px;bottom:60px;width:290px">${licorne}</div>
      </div>
    </div>`;
  document.body.style.margin = "0";
  for (const s of document.querySelectorAll("svg")) { s.setAttribute("width", "100%"); s.removeAttribute("height"); }
}, [dessin("unicorn"), dessin("cat"), dessin("turtle")]);
await g.waitForTimeout(400);
await g.screenshot({ path: `${SORTIE}../banniere-1024x500.png`, clip: { x: 0, y: 0, width: 1024, height: 500 } });
console.log("bannière");
await b.close();
