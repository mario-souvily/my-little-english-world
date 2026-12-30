/**
 * robot-nouveautes.mjs — Robot qui JOUE aux nouveautés de l'ADR-027 dans un vrai navigateur (Chrome sans écran).
 * Lancer : `npx next build && npx serve@14 out -l 4173 &` puis `node tests/robot-nouveautes.mjs`
 * (variable PLAYWRIGHT = chemin de playwright-core si elle n'est pas dans node_modules ; CAPTURES = dossier d'images).
 * Vérifie : carte, 4 mini-jeux (bonne et mauvaise réponse), maison (achat, refus, tenue), album, mots de la famille
 * (ajout avec photo, jeu), bilan du parent, jeu à deux, profil sans progrès, la maison agrandie et les images de
 * politesse (ADR-040, bloc H), le bilan de fin de niveau, l'entraînement libre et le mémo (ADR-041, bloc I), et
 * qu'aucune erreur JavaScript n'apparaît.
 * La voix est remplacée par un faux qui note les phrases (pas de son dans le robot).
 */
import { FAUSSE_VOIX, VOIX } from "./outils-robot.mjs";
const { chromium } = await import(process.env.PLAYWRIGHT ?? "playwright-core");
const BASE = process.env.BASE ?? "http://localhost:4173";
const CAPTURES = process.env.CAPTURES;
let n = 0;
const erreurs = [];
const ok = (c, m) => { if (!c) throw new Error("ÉCHEC : " + m); n++; };
const b = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] });

async function ouvrir(graine) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 800 }, hasTouch: false });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => erreurs.push(`${p.url()} : ${e.message}`));
  p.on("console", (m) => { if (m.type() === "error" && !/favicon|404/.test(m.text())) erreurs.push(`${p.url()} console : ${m.text()}`); });
  await p.addInitScript(FAUSSE_VOIX, VOIX);
  await p.addInitScript((g) => {
    if (!localStorage.getItem("mlew.reglages")) localStorage.setItem("mlew.reglages", JSON.stringify({ tutorielVu: true })); // le tutoriel a son propre test (robot-parcours)
    if (g && !localStorage.getItem("mlew.graine")) { localStorage.setItem("mlew.graine", "1"); for (const [k, v] of Object.entries(g)) localStorage.setItem(k, JSON.stringify(v)); }
  }, graine);
  return p;
}
const progres = (p, e) => p.evaluate((x) => JSON.parse(localStorage.getItem(`mlew.progres.${x}`) ?? "{}"), e);
const photo = async (p, nom) => { if (CAPTURES) await p.screenshot({ path: `${CAPTURES}/${nom}.png`, fullPage: true }); };
const LECONS = ["politesse-1", "politesse-2", "couleurs-1", "couleurs-2", "couleurs-3", "chiffres-1", "chiffres-2", "chiffres-3", "animaux-1", "animaux-2", "animaux-3"];
const graine = { "mlew.progres.alessia": { lecons: Object.fromEntries(LECONS.map((l) => [l, 3])), mots: { red: { ok: 4, ko: 0 } }, jours: [] } };
const fin = (p) => p.getByRole("button", { name: "Again!" }).waitFor({ timeout: 60000 });

// ---------- A. Carte ----------
let p = await ouvrir(graine);
await p.goto(`${BASE}/carte/alessia/`);
await p.waitForSelector("[data-etoiles]");
ok((await p.getAttribute("[data-etoiles]", "data-etoiles")) === "33", "33 étoiles sur la carte");
for (const t of ["Stories", "Games", "My house", "Stickers"]) ok(await p.getByRole("link", { name: t }).count(), `tuile ${t}`);
await photo(p, "carte");

// ---------- B. Mini-jeux ----------
await p.getByRole("link", { name: "Games" }).click();
await p.waitForURL("**/jeux/alessia/");
await p.getByRole("link", { name: "Memory" }).waitFor();
for (const t of ["Memory", "Drag and drop", "Odd one out", "Yes or no?", "Training"]) ok(await p.getByRole("link", { name: t }).count(), `jeu ${t}`);
await photo(p, "jeux");

// Vrai ou faux : tout juste → 3 étoiles
await p.getByRole("link", { name: "Yes or no?" }).click();
await p.waitForSelector('[data-jeu="vraifaux"]');
await photo(p, "vraifaux");
for (let i = 0; i < 12 && (await p.locator('[data-jeu="vraifaux"]').count()); i++) {
  const vrai = await p.getAttribute('[data-jeu="vraifaux"]', "data-vrai");
  await p.locator(`[data-reponse="${vrai}"]:not([disabled])`).click();
  await p.waitForTimeout(2500);
}
await fin(p);
let pr = await progres(p, "alessia");
ok(pr.bonus === 3, `vrai/faux juste : bonus 3 (${pr.bonus})`);
ok(Object.keys(pr.journal ?? {}).length === 1 && Object.values(pr.journal)[0].ok.length >= 4, "journal rempli");
ok((await p.getByText("pour la maison").count()) === 1, "message étoiles");
await photo(p, "bravo-jeu");
// Rejouer en se trompant partout → 1 étoile, pas de plantage
await p.getByRole("button", { name: "Again!" }).click();
await p.waitForSelector('[data-jeu="vraifaux"]');
for (let i = 0; i < 12 && (await p.locator('[data-jeu="vraifaux"]').count()); i++) {
  const vrai = await p.getAttribute('[data-jeu="vraifaux"]', "data-vrai");
  await p.locator(`[data-reponse="${vrai === "oui" ? "non" : "oui"}"]:not([disabled])`).click();
  await p.waitForTimeout(2500);
}
await fin(p);
pr = await progres(p, "alessia");
ok(pr.bonus === 4, `vrai/faux faux : +1 (${pr.bonus})`);
ok((await p.getByText("Keep going!").count()) === 1, "message doux à 1 étoile");

// Memory
await p.goto(`${BASE}/jeux/alessia/memory/`);
await p.waitForSelector('[data-jeu="memory"]');
ok((await p.locator('[data-jeu="memory"] button').count()) === 6, "memory petit : 6 cartes");
await photo(p, "memory");
{
  const cartes = p.locator('[data-jeu="memory"] button');
  const mots = await cartes.evaluateAll((els) => els.map((e) => e.dataset.en));
  // un essai raté volontaire (deux cartes différentes), puis triple-clic pendant le verrou
  const j = mots.findIndex((m) => m !== mots[0]);
  await cartes.nth(0).click(); await cartes.nth(j).click();
  await cartes.nth(mots.findIndex((m, k) => k !== 0 && k !== j)).click({ force: true });
  ok((await p.locator('[data-etat="ouverte"]').count()) === 2, "jamais 3 cartes visibles");
  await p.waitForTimeout(1300);
  ok((await p.locator('[data-etat="ouverte"]').count()) === 0, "cartes retournées");
  for (const m of [...new Set(mots)]) {
    const idx = mots.map((x, k) => (x === m ? k : -1)).filter((k) => k >= 0);
    await cartes.nth(idx[0]).click(); await cartes.nth(idx[1]).click();
    await p.waitForTimeout(800);
  }
}
await fin(p);
pr = await progres(p, "alessia");
ok(pr.bonus === 7, `memory : +3 (${pr.bonus})`);

// Intrus : une erreur volontaire puis juste
await p.goto(`${BASE}/jeux/alessia/intrus/`);
await p.waitForSelector('[data-jeu="intrus"]');
await photo(p, "intrus");
for (let i = 0; i < 8 && (await p.locator('[data-jeu="intrus"]').count()); i++) {
  const cible = await p.getAttribute('[data-jeu="intrus"]', "data-cible");
  if (i === 0) { await p.locator(`[data-jeu="intrus"] button:not([data-en="${cible}"])`).first().click(); await p.waitForTimeout(500); }
  await p.locator(`[data-jeu="intrus"] button[data-en="${cible}"]`).click();
  await p.waitForTimeout(2100);
}
await fin(p);
pr = await progres(p, "alessia");
ok(pr.bonus === 9, `intrus avec 1 erreur : +2 (${pr.bonus})`);

// Glisser : vrai glisser à la souris, un mauvais dépôt, et la façon « toucher puis toucher »
await p.goto(`${BASE}/jeux/alessia/glisser/`);
await p.waitForSelector('[data-jeu="glisser"]');
await photo(p, "glisser");
const centre = async (sel) => { const r = await p.locator(sel).boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
const glisser = async (mot, cible) => {
  const [x1, y1] = await centre(`[data-etiquette="${mot}"]`);
  const [x2, y2] = await centre(`[data-depot="${cible}"]`);
  await p.mouse.move(x1, y1); await p.mouse.down(); await p.mouse.move((x1 + x2) / 2, (y1 + y2) / 2, { steps: 4 }); await p.mouse.move(x2, y2, { steps: 4 }); await p.mouse.up();
};
let manche = 0;
while (await p.locator('[data-jeu="glisser"]').count()) {
  const mots = await p.locator("[data-etiquette]").evaluateAll((els) => els.map((e) => e.dataset.etiquette));
  if (!mots.length) { await p.waitForTimeout(400); continue; }
  if (manche === 0) {
    await glisser(mots[0], mots[1]); // mauvais dessin
    await p.waitForTimeout(600);
    ok((await p.locator(`[data-etiquette="${mots[0]}"]`).count()) === 1, "mauvais dépôt : l'étiquette reste");
    await p.locator(`[data-etiquette="${mots[0]}"]`).click(); // façon 2 : toucher le mot…
    await p.locator(`[data-depot="${mots[0]}"]`).click(); // …puis le dessin
    await p.waitForTimeout(500);
    ok((await p.locator(`[data-etiquette="${mots[0]}"]`).count()) === 0, "toucher-toucher : mot posé");
    for (const m of mots.slice(1)) { await glisser(m, m); await p.waitForTimeout(500); }
  } else for (const m of mots) { await glisser(m, m); await p.waitForTimeout(500); }
  manche++;
  await p.waitForTimeout(1900);
  ok(manche < 6, "le glisser se termine");
}
await fin(p);
pr = await progres(p, "alessia");
ok(pr.bonus === 11, `glisser avec 1 erreur : +2 (${pr.bonus})`);
ok(manche === 3, `3 manches (${manche})`);

// ---------- C. Maison ----------
await p.goto(`${BASE}/maison/alessia/`);
await p.waitForSelector("[data-solde]");
ok((await p.getAttribute("[data-solde]", "data-solde")) === "44", "solde 44");
ok((await p.getAttribute("[data-age]", "data-age")) === "3", "âge : Strong (44 étoiles)");
await p.locator('[data-cadeau="a-bow"]').click();
ok((await p.getAttribute('[data-cadeau="a-bow"]', "data-etat")) === "porte", "nœud acheté et porté");
ok((await p.getAttribute("[data-solde]", "data-solde")) === "40", "solde 40 après le nœud");
await p.locator('[data-cadeau="a-crown"]').click(); // 20
await p.locator('[data-cadeau="a-hat"]').click(); // 10 → reste 10
ok((await p.getAttribute('[data-cadeau="a-hat"]', "data-etat")) === "porte" && (await p.getAttribute('[data-cadeau="a-crown"]', "data-etat")) === "achete", "un seul accessoire sur la tête");
await p.locator('[data-cadeau="a-wand"]').click(); // 14 : trop cher
ok((await p.getAttribute('[data-cadeau="a-wand"]', "data-etat")) === "cher" && (await p.getAttribute("[data-solde]", "data-solde")) === "10", "achat refusé sans étoiles");
ok((await p.evaluate(() => window.__dit.some((t) => t.includes("Il te manque 4 étoiles")))), "la voix dit ce qui manque");
await p.locator('[data-cadeau="a-hat"]').click(); // enlève
ok((await p.getAttribute('[data-cadeau="a-hat"]', "data-etat")) === "achete", "accessoire enlevé");
await p.locator('[data-cadeau="a-crown"]').click();
await p.getByRole("button", { name: "🛋️ Home" }).click();
await p.locator('[data-cadeau="m-ball"]').click(); await p.locator('[data-cadeau="m-plant"]').click();
ok((await p.getAttribute("[data-solde]", "data-solde")) === "1", "solde 1");
ok((await p.getByRole("button", { name: "une plante", exact: true }).count()) === 1, "la plante est dans la pièce");
await p.reload(); await p.waitForSelector("[data-solde]");
ok((await p.getAttribute("[data-solde]", "data-solde")) === "1" && (await p.getAttribute('[data-cadeau="a-crown"]', "data-etat")) === "porte", "maison conservée après rechargement");
ok((await p.getAttribute("[data-age]", "data-age")) === "3", "dépenser ne fait pas rapetisser");
await photo(p, "maison");
await p.getByRole("button", { name: "🛋️ Home" }).click(); await photo(p, "maison-meubles");

// ---------- D. Album ----------
await p.goto(`${BASE}/album/alessia/`);
await p.waitForSelector("[data-total]");
ok((await p.getAttribute("[data-total]", "data-total")) === String(await p.locator("[data-autocollant]").count()), "autant d'autocollants que de mots appris");
ok((await p.locator("[data-autocollant]").count()) === 36, `36 autocollants (${await p.locator("[data-autocollant]").count()})`);
ok((await p.locator('[data-autocollant="red"] [aria-label="brillant"]').count()) === 1, "red est brillant");
await p.waitForTimeout(900); // la consigne de l'écran est dite à l'arrivée : on attend qu'elle soit passée
await p.evaluate(() => (window.__dit = []));
await p.locator('[data-autocollant="red"]').click(); await p.waitForTimeout(700);
ok(await p.evaluate(() => window.__dit.join("|").includes("red")), "l'autocollant dit son mot");
await photo(p, "album");

// ---------- E. Espace parent : mots de la famille et bilan ----------
await p.goto(`${BASE}/parents/`);
const q = await p.getByText(/Combien font/).innerText();
const [x, y] = q.match(/\d+/g).map(Number);
await p.locator("#rep").fill(String(x * y)); await p.locator("#rep").press("Enter");
await p.waitForSelector('[data-section="bilan"]');
ok((await p.locator('[data-bilan="alessia"]').innerText()).includes("Mots acquis"), "bilan d'Alessia");
ok((await p.locator('[data-bilan="alessia"] button').count()) === 3, "trois phrases à dire");
ok((await p.locator('[data-bilan="eleanor"]').innerText()).includes("Pas encore de partie"), "bilan vide d'Eléanor");
await photo(p, "parent-bilan");
const png = (couleur) => p.evaluate(async (c) => { const k = document.createElement("canvas"); k.width = 900; k.height = 600; const g = k.getContext("2d"); g.fillStyle = c; g.fillRect(0, 0, 900, 600); g.fillStyle = "#fff"; g.beginPath(); g.arc(450, 300, 200, 0, 7); g.fill(); return k.toDataURL("image/png").split(",")[1]; }, couleur);
for (const [en, fr, c] of [["Minou", "notre chat", "#c33"], ["grandma Rosa", "mamie Rosa", "#36c"], ["my bedroom", "ma chambre", "#3a6"]]) {
  await p.locator("#mot-en").fill(en); await p.locator("#mot-fr").fill(fr);
  await p.locator('[data-section="mesmots"] input[type=file]').setInputFiles({ name: "photo.png", mimeType: "image/png", buffer: Buffer.from(await png(c), "base64") });
  await p.getByAltText("Aperçu de la photo").waitFor();
  await p.getByRole("button", { name: "Ajouter", exact: true }).last().click();
  await p.locator(`[data-mot="${en}"]`).waitFor();
}
ok((await p.locator("[data-mot]").count()) === 3, "3 mots de la famille");
const poids = await p.evaluate(() => localStorage.getItem("mlew.mesmots").length);
ok(poids < 120000, `photos réduites (${poids} caractères pour 3)`);
// doublon refusé, image illisible refusée
await p.locator("#mot-en").fill("minou");
await p.locator('[data-section="mesmots"] input[type=file]').setInputFiles({ name: "photo.png", mimeType: "image/png", buffer: Buffer.from(await png("#000"), "base64") });
await p.getByAltText("Aperçu de la photo").waitFor();
await p.getByRole("button", { name: "Ajouter", exact: true }).last().click();
ok((await p.getByText("Ce mot est déjà dans la liste.").count()) === 1, "doublon refusé");
await p.locator('[data-section="mesmots"] input[type=file]').setInputFiles({ name: "x.png", mimeType: "image/png", buffer: Buffer.from("pas une image") });
await p.getByText("n'a pas pu être lue").waitFor();
await p.getByRole("button", { name: "Retirer my bedroom" }).click();
ok((await p.locator("[data-mot]").count()) === 2, "mot retiré");
ok(!(await p.evaluate(() => Object.keys(localStorage).some((k) => k.includes("partage") && localStorage.getItem(k).includes("data:image")))), "aucune photo dans le partage");
await photo(p, "parent-mots");

// Côté enfant : découverte puis jeu avec les 2 mots
await p.goto(`${BASE}/jeux/alessia/`);
await p.getByRole("link", { name: /My family words/ }).click();
await p.waitForURL("**/mesmots/alessia/");
await p.getByText("Minou").waitFor();
await photo(p, "mesmots");
ok(await p.getByLabel("Mot précédent").isDisabled(), "précédent grisé au premier mot");
await p.getByRole("button", { name: "Next →" }).click();
await p.getByRole("button", { name: "Let's play!" }).click();
while (await p.locator("[data-cible]").count()) {
  const cible = await p.getAttribute("[data-cible]", "data-cible");
  await p.locator(`button[data-en="${cible}"]`).click({ force: true });
  await p.waitForTimeout(1700);
}
await fin(p);
pr = await progres(p, "alessia");
ok(pr.bonus === 14, `mots de la famille : +3 (${pr.bonus})`);
await p.goto(`${BASE}/album/alessia/`); await p.waitForSelector("[data-total]");
ok((await p.locator('[data-autocollant="Minou"] img').count()) === 1, "photo dans l'album");

// ---------- F. Jeu à deux ----------
await p.goto(`${BASE}/`);
await p.getByRole("link", { name: /Play together/ }).click();
await p.waitForURL("**/duo/");
await p.locator("[data-joueur]").first().waitFor();
ok((await p.locator('[data-joueur][aria-pressed="true"]').count()) === 2, "deux joueurs déjà choisis");
await photo(p, "duo-choix");
await p.getByRole("button", { name: "Let's play!" }).click();
const choixParJoueur = [];
for (let t = 0; t < 10; t++) {
  await p.waitForSelector(`[data-tour="${t}"]`);
  choixParJoueur[t % 2] = await p.locator("button[data-en]").count();
  if (t === 0) await photo(p, "duo-tour");
  const cible = await p.getAttribute("[data-cible]", "data-cible");
  if (t === 1) { await p.locator(`button[data-en]:not([data-en="${cible}"])`).first().click({ force: true }); await p.waitForTimeout(600); } // Eléanor se trompe une fois
  await p.locator(`button[data-en="${cible}"]`).click({ force: true });
}
await p.getByText("Great team!").waitFor();
ok(choixParJoueur[0] === 2 && choixParJoueur[1] === 4, `chacun son niveau : ${choixParJoueur}`);
const points = await p.locator("[data-points]").evaluateAll((els) => els.map((e) => e.dataset.points));
ok(points.join() === "5,4", `points ${points}`);
await p.waitForTimeout(300);
pr = await progres(p, "alessia");
const pe = await progres(p, "eleanor");
ok(pr.bonus === 17 && pe.bonus === 3, `bonus du duo : ${pr.bonus} et ${pe.bonus}`);
ok(Object.values(pe.journal)[0].ko.length === 1, "réponses d'Eléanor enregistrées");
ok(await p.evaluate(() => window.__dit.some((t) => t.includes("À toi, Eléanor"))), "« À toi, Eléanor ! » est dit");
await photo(p, "duo-fin");
await p.getByRole("button", { name: "Again!" }).click();
ok((await p.locator("[data-joueur]").count()) === 2, "retour au choix des joueurs");

// ---------- G. Non-régression : une leçon entière ----------
await p.goto(`${BASE}/lecon/eleanor/politesse-1/`);
for (let i = 0; i < 8 && !(await p.locator("[data-cible]").count()); i++) { await p.getByRole("button", { name: /Next →|Let's play!/ }).click(); await p.waitForTimeout(300); }
while (await p.locator("[data-cible]").count()) {
  const cible = await p.getAttribute("[data-cible]", "data-cible");
  await p.locator(`button[data-en="${cible}"]`).click({ force: true });
  await p.waitForTimeout(1700);
}
await fin(p);
const pe2 = await progres(p, "eleanor");
ok(pe2.lecons["politesse-1"] === 3 && Object.values(pe2.journal)[0].lecons === 1 && pe2.bonus === 3, "leçon enregistrée, journal et bonus intacts");
await p.context().close();

// ---------- G2. Glisser AU DOIGT (écran tactile simulé, comme sur le téléphone) ----------
{
  const ctx = await b.newContext({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });
  const t = await ctx.newPage();
  t.on("pageerror", (e) => erreurs.push(`tactile : ${e.message}`));
  await t.addInitScript((g) => { window.speechSynthesis.speak = () => {}; window.speechSynthesis.cancel = () => {}; for (const [k, v] of Object.entries(g)) if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify(v)); }, graine);
  await t.goto(`${BASE}/jeux/alessia/glisser/`);
  await t.waitForSelector("[data-etiquette]");
  const cdp = await ctx.newCDPSession(t);
  const doigt = async (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
  const milieu = async (sel) => { const r = await t.locator(sel).boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
  const mots = await t.locator("[data-etiquette]").evaluateAll((els) => els.map((e) => e.dataset.etiquette));
  const defilement = await t.evaluate(() => window.scrollY);
  for (const m of mots) {
    const [x1, y1] = await milieu(`[data-etiquette="${m}"]`);
    const [x2, y2] = await milieu(`[data-depot="${m}"]`);
    await doigt("touchStart", x1, y1);
    for (let k = 1; k <= 6; k++) await doigt("touchMove", x1 + ((x2 - x1) * k) / 6, y1 + ((y2 - y1) * k) / 6);
    await doigt("touchEnd");
    await t.waitForTimeout(500);
    ok((await t.locator(`[data-etiquette="${m}"]`).count()) === 0, `au doigt : « ${m} » posé`);
  }
  ok((await t.evaluate(() => window.scrollY)) === defilement, "la page ne défile pas pendant le glisser");
  if (CAPTURES) await t.screenshot({ path: `${CAPTURES}/glisser-tactile.png` });
  for (const [u, nom] of [["jeux/alessia/memory/", "t-memory"], ["maison/alessia/", "t-maison"], ["jeux/alessia/vraifaux/", "t-vraifaux"]]) {
    await t.goto(`${BASE}/${u}`); await t.waitForTimeout(900);
    ok(await t.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${u} : pas de débordement en largeur à 360 px`);
    if (CAPTURES) await t.screenshot({ path: `${CAPTURES}/${nom}.png`, fullPage: true });
  }
  await ctx.close();
}

// ---------- G3. ADR-030 : mot du jour, chasse au trésor, défis, cadeaux rares, diplôme, histoires perso, mode voiture ----------
{
  const lundi = new Date(); lundi.setDate(lundi.getDate() - ((lundi.getDay() + 6) % 7));
  const jour = (i) => { const d = new Date(lundi.getFullYear(), lundi.getMonth(), lundi.getDate() + i); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const quinze = ["Hello!", "Bye-bye!", "Yes", "No", "Thank you!", "red", "blue", "yellow", "green", "pink", "purple", "orange", "white", "black", "brown"];
  const g = { "mlew.progres.alessia": { lecons: { "politesse-1": 3, "politesse-2": 3, "couleurs-1": 2, "couleurs-2": 2, "couleurs-3": 2 }, mots: {}, jours: [jour(0), jour(1), jour(2), jour(3)], journal: { [jour(0)]: { lecons: 3, ok: quinze, ko: [] } } } };
  const q = await ouvrir(g);
  await q.goto(`${BASE}/enfant/alessia/`);
  await q.waitForSelector("[data-mot-du-jour]");
  const motJour = await q.getAttribute("[data-mot-du-jour]", "data-mot-du-jour");
  const fichier = await (await q.request.get(`${BASE}/mot-du-jour.json`)).json();
  const numero = Math.floor(Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()) / 86400000);
  ok(fichier[numero % fichier.length].en === motJour, `mot du jour identique à celui du widget (${motJour})`);
  await photo(q, "aujourdhui");
  await q.goto(`${BASE}/carte/alessia/`); await q.waitForSelector("[data-etoiles]");
  for (const t of ["Treasure hunt", "Challenges"]) ok(await q.getByRole("link", { name: t }).count(), `tuile ${t}`);
  await photo(q, "carte2");

  // Chasse au trésor
  await q.getByRole("link", { name: "Treasure hunt" }).click();
  await q.waitForSelector('[data-ecran="chasse"]');
  ok((await q.locator("[data-mission]").count()) === 3, "3 missions");
  await photo(q, "chasse");
  const avant = (await progres(q, "alessia")).bonus ?? 0;
  for (let i = 0; i < 3; i++) { await q.getByRole("button", { name: "✓ Found it!" }).first().click(); await q.waitForTimeout(300); }
  ok((await q.getAttribute("[data-faits]", "data-faits")) === "3" && (await q.getByText("All found!").count()) === 1, "chasse terminée");
  ok(((await progres(q, "alessia")).bonus ?? 0) === avant + 5, "chasse : 1 + 1 + 3 étoiles");
  await q.reload(); await q.waitForSelector('[data-ecran="chasse"]');
  ok((await q.getByRole("button", { name: "✓ Found it!" }).count()) === 0 && ((await progres(q, "alessia")).bonus ?? 0) === avant + 5, "chasse non rejouable le même jour");

  // Défis de la semaine et cadeau rare
  await q.goto(`${BASE}/defis/alessia/`); await q.waitForSelector('[data-ecran="defis"]');
  ok((await q.locator("[data-defi]").evaluateAll((els) => els.map((e) => e.dataset.fait).join())) === "4,3,15", "défis remplis");
  ok((await q.getAttribute("[data-etat]", "data-etat")) === "prete", "médaille prête");
  await photo(q, "defis");
  await q.getByRole("button", { name: /Get my medal/ }).click();
  await q.waitForSelector('[data-etat="reclamee"]');
  ok((await q.getAttribute("[data-medailles]", "data-medailles")) === "1" && ((await progres(q, "alessia")).bonus ?? 0) === avant + 10, "médaille : +5 étoiles, une seule fois");
  ok((await q.getAttribute('[data-rare="r-rainbow"]', "data-ouvert")) === "true" && (await q.getAttribute('[data-rare="r-kite"]', "data-ouvert")) === "false", "cadeaux rares selon les médailles");
  await q.goto(`${BASE}/maison/alessia/`); await q.waitForSelector("[data-solde]");
  await q.getByRole("button", { name: "🛋️ Home" }).click();
  const solde0 = await q.getAttribute("[data-solde]", "data-solde");
  await q.locator('[data-cadeau="r-kite"]').click();
  ok((await q.getAttribute('[data-cadeau="r-kite"]', "data-etat")) === "cher", "cerf-volant refusé avec une seule médaille");
  await q.locator('[data-cadeau="r-rainbow"]').click();
  ok((await q.getAttribute('[data-cadeau="r-rainbow"]', "data-etat")) === "achete" && (await q.getAttribute("[data-solde]", "data-solde")) === solde0, "arc-en-ciel gratuit avec une médaille");
  await q.evaluate(() => window.scrollTo(0, 0)); await photo(q, "maison2");

  // Diplômes
  await q.goto(`${BASE}/album/alessia/`); await q.waitForSelector("[data-total]");
  await q.getByRole("link", { name: /My diplomas \(2\)/ }).click();
  await q.waitForSelector('[data-ecran="diplomes"]');
  ok((await q.locator("[data-ile]").count()) === 2, "2 îles terminées");
  await q.locator('[data-ile="couleurs"]').click();
  const dip = await q.locator("[data-diplome]").innerText();
  ok(dip.includes("Alessia") && dip.includes("Colours") && dip.includes("11 words"), "diplôme au prénom de l'enfant");
  ok((await q.getByRole("button", { name: /Imprimer/ }).count()) === 1, "bouton imprimer sur PC");
  await photo(q, "diplome");

  // Histoires personnalisées
  await q.goto(`${BASE}/histoires/alessia/`);
  await q.getByText("Alessia at the farm").waitFor();
  ok((await q.locator("main").innerText()).includes("My stories"), "bloc My stories");
  await photo(q, "histoires2");
  await q.evaluate(() => (window.__dit = []));
  await q.getByText("Alessia at the farm").click();
  await q.getByText("Alessia and the pink unicorn go to the farm.").waitFor();
  await q.waitForTimeout(900);
  ok(await q.evaluate(() => window.__dit.some((t) => t.includes("Alessia et la licorne rose vont à la ferme"))), "la voix dit le prénom et le compagnon");
  await photo(q, "histoire-perso");

  // Scène d'une phrase : le compagnon de l'enfant avec sa bulle
  await q.goto(`${BASE}/lecon/alessia/politesse-1/`); await q.waitForSelector("[data-scene]");
  await photo(q, "scene");

  // Mode voiture
  await q.goto(`${BASE}/histoires/alessia/`);
  await q.getByRole("link", { name: /Car mode/ }).click();
  await q.waitForSelector('[data-ecran="voiture"]');
  await q.evaluate(() => (window.__dit = []));
  await q.getByRole("button", { name: "Lecture" }).click();
  await q.waitForSelector("[data-titre]");
  const premier = await q.locator("[data-titre]").innerText();
  await q.waitForTimeout(4200);
  ok((await q.evaluate(() => window.__dit.length)) >= 3, "le mode voiture dit le mot en français puis en anglais, deux fois");
  await q.waitForFunction((t) => document.querySelector("[data-titre]")?.textContent !== t, premier, { timeout: 8000 });
  ok(true, "le mode voiture passe tout seul au mot suivant");
  await photo(q, "voiture");
  await q.getByRole("button", { name: "Pause" }).click();
  const n1 = await q.evaluate(() => window.__dit.length); await q.waitForTimeout(3500);
  ok((await q.evaluate(() => window.__dit.length)) === n1, "pause : plus un mot");
  await q.context().close();
}

// ---------- H. Profil tout neuf ----------
p = await ouvrir(null);
await p.goto(`${BASE}/jeux/alessia/`);
await p.getByText("Fais d'abord une leçon").first().waitFor();
ok((await p.locator(".pointer-events-none").count()) === 1, "jeux fermés sans mots appris");
await p.goto(`${BASE}/jeux/alessia/memory/`); await p.getByText("Fais d'abord une leçon").waitFor();
ok((await p.locator('[data-jeu]').count()) === 0, "pas de memory sans mots");
await p.goto(`${BASE}/maison/alessia/`); await p.waitForSelector("[data-solde]");
ok((await p.getAttribute("[data-solde]", "data-solde")) === "0" && (await p.getAttribute("[data-age]", "data-age")) === "0", "maison à zéro : bébé");
await p.locator('[data-cadeau="a-bow"]').click();
ok((await p.getAttribute('[data-cadeau="a-bow"]', "data-etat")) === "cher", "rien à acheter sans étoiles");
await photo(p, "maison-vide");
await p.goto(`${BASE}/album/alessia/`); await p.waitForSelector("[data-total]");
ok((await p.locator("[data-autocollant]").count()) === 0 && (await p.getByText("Ton album est vide").count()) === 1, "album vide");
await p.goto(`${BASE}/mesmots/alessia/`); await p.getByText("Pas encore de mots").waitFor();
await p.goto(`${BASE}/duo/`); await p.getByRole("button", { name: "Let's play!" }).click();
await p.waitForSelector('[data-tour="0"]');
ok((await p.locator("[data-cible]").count()) === 1, "le duo marche sans progrès (mots des premières îles)");
await p.goto(`${BASE}/enfant3/`).catch(() => {});
await p.goto(`${BASE}/maison/enfant3/`); await p.getByRole("link", { name: "OK" }).waitFor();
ok(true, "enfant inconnu géré");
await p.context().close();

// ---------- H. ADR-040 : maison agrandie (pièces, âges, pelages, œuf, maison) et images de politesse ----------
{
  const q = await ouvrir({ "mlew.progres.eleanor": { lecons: { "politesse-1": 3 }, mots: {}, jours: [], bonus: 157 } }); // 160 étoiles gagnées
  const at = (sel, nom) => q.getAttribute(sel, nom);
  const soldeH = () => at("[data-solde]", "data-solde");
  await q.goto(`${BASE}/maison/eleanor/`); await q.waitForSelector("[data-solde]");
  ok((await at("[data-age]", "data-age")) === "6" && (await at("[data-signes]", "data-signes")) === "1" && (await at("[data-maison]", "data-maison")) === "2", "160 étoiles : Hero avec sa cape, maison avec jardin");
  ok((await q.locator('img[src*="/images/maison/"]').evaluateAll((l) => l.every((i) => i.complete && i.naturalWidth > 0))), "tous les dessins de la maison sont chargés");
  // Une pièce fermée : rien à y acheter, deux gestes pour l'ouvrir
  await q.locator('[data-piece="p-garden"]').click();
  ok((await at('[data-piece="p-garden"]', "data-ouverte")) === "false" && (await soldeH()) === "160", "toucher une pièce fermée ne dépense rien");
  await q.getByRole("button", { name: "🛋️ Home" }).click();
  ok((await q.locator("[data-cadeau]").count()) === 0, "pièce fermée : aucun objet en vente");
  await q.locator('[data-ouvrir="p-garden"]').click();
  ok((await at('[data-piece="p-garden"]', "data-ouverte")) === "true" && (await soldeH()) === "145" && (await q.locator("[data-ouvrir]").count()) === 0, "jardin ouvert pour 15 étoiles");
  await q.waitForFunction(() => window.__dit.includes("the garden"), null, { timeout: 5000 }); // le français d'abord, puis l'anglais enregistré
  ok((await q.evaluate(() => window.__joue.some((f) => f.includes("/voix/")))), "le nom de la pièce est dit par la voix enregistrée");
  await q.locator('[data-cadeau="m-tree"]').click();
  ok((await q.locator('[data-pose="m-tree"]').count()) === 1 && (await soldeH()) === "137", "l'arbre est posé dans le jardin");
  await q.locator('[data-piece="salon"]').click();
  ok((await q.locator('[data-pose="m-tree"]').count()) === 0 && (await at("[data-piece-montree]", "data-piece-montree")) === "salon", "l'arbre reste au jardin");
  await q.locator('[data-piece="p-kitchen"]').click(); await q.locator('[data-ouvrir="p-kitchen"]').click(); await q.locator('[data-ouvrir="p-kitchen"]').waitFor({ state: "detached" });
  // Couleur gratuite et pelage
  await q.getByRole("button", { name: "🎨 Colours" }).click();
  await q.locator('[data-couleur="green"]').click();
  ok((await q.evaluate(() => JSON.parse(localStorage.getItem("mlew.compagnon.eleanor")).couleur)) === "green" && (await soldeH()) === "117", "changer de couleur est gratuit (117 après la cuisine)");
  await q.locator('[data-pelage="c-spots"]').click();
  ok((await at('[data-pelage="c-spots"]', "data-etat")) === "porte" && (await soldeH()) === "97" && (await q.locator("[data-age] pattern").count()) === 1, "pelage à pois acheté et porté");
  await q.locator('[data-pelage="c-spots"]').click();
  ok((await at('[data-pelage="c-spots"]', "data-etat")) === "achete" && (await q.locator("[data-age] pattern").count()) === 0, "pelage enlevé");
  await q.locator('[data-pelage="c-spots"]').click();
  // Nouveaux accessoires : lunettes (yeux) et casque (oreilles) en même temps
  await q.getByRole("button", { name: "🎀 Clothes" }).click();
  await q.locator('[data-cadeau="a-glasses"]').click(); await q.locator('[data-cadeau="a-headphones"]').click();
  ok((await at('[data-cadeau="a-glasses"]', "data-etat")) === "porte" && (await at('[data-cadeau="a-headphones"]', "data-etat")) === "porte" && (await soldeH()) === "84", "lunettes et casque portés ensemble");
  ok((await q.locator("[data-age] pattern").count()) === 1, "mettre un accessoire ne retire pas le pelage");
  // L'œuf : acheté, il attend cinq leçons ; prêt, on le touche et l'ami naît
  await q.getByRole("button", { name: "🥚 Friends" }).click();
  ok((await at("[data-oeuf]", "data-oeuf")) === "payable" && (await q.locator("[data-ami-inconnu]").count()) === 7, "un œuf à vendre, sept amis inconnus");
  await q.locator("[data-oeuf]").click();
  ok((await at("[data-oeuf]", "data-oeuf")) === "couve" && (await soldeH()) === "59" && (await q.locator('[data-oeuf-pose="couve"]').count()) === 1, "œuf acheté, posé dans la pièce");
  await q.locator("[data-oeuf]").click();
  await q.waitForFunction(() => window.__dit.some((t) => t.includes("Encore 5 leçons")), null, { timeout: 5000 });
  ok((await at("[data-oeuf]", "data-oeuf")) === "couve", "il n'éclot pas avant cinq leçons");
  await q.evaluate(() => { const c = "mlew.progres.eleanor"; const x = JSON.parse(localStorage.getItem(c)); x.oeuf.fait = 5; localStorage.setItem(c, JSON.stringify(x)); });
  await q.reload(); await q.waitForSelector("[data-solde]");
  ok((await q.locator('[data-oeuf-pose="pret"]').count()) === 1 && (await q.locator("[data-ami-pose]").count()) === 0, "cinq leçons : l'œuf est prêt");
  await q.locator('[data-oeuf-pose="pret"]').click();
  await q.locator("[data-ami-pose]").waitFor();
  await q.getByRole("button", { name: "🥚 Friends" }).click();
  ok((await q.locator('[data-ami][data-etat="porte"]').count()) === 1 && (await at("[data-oeuf]", "data-oeuf")) === "payable" && (await q.locator("[data-ami-inconnu]").count()) === 6 && (await soldeH()) === "59", "l'ami est né et suit le compagnon ; un nouvel œuf est proposé");
  await q.reload(); await q.waitForSelector("[data-solde]");
  ok((await q.locator("[data-ami-pose]").count()) === 1 && (await q.locator("[data-age] pattern").count()) === 1 && (await at('[data-piece="p-kitchen"]', "data-ouverte")) === "true", "tout est conservé après rechargement");
  await photo(q, "maison-040");
  await q.locator('[data-piece="p-garden"]').click(); await q.getByRole("button", { name: "🛋️ Home" }).click(); await photo(q, "maison-040-jardin");
  // La carte montre la maison qui a grandi ; l'accueil montre le pelage
  await q.goto(`${BASE}/carte/eleanor/`); await q.waitForSelector("[data-etoiles]");
  ok((await at("a [data-maison]", "data-maison")) === "2" && (await q.locator("pattern").count()) >= 1, "carte : maison avec jardin, compagnon à pois");
  // Fin de leçon : l'ami et le nouvel œuf sont à côté du compagnon
  await q.evaluate(() => { const c = "mlew.progres.eleanor"; const x = JSON.parse(localStorage.getItem(c)); x.achats.push("o-2"); x.oeuf = { id: "o-2", fait: 2 }; localStorage.setItem(c, JSON.stringify(x)); });
  // Les trois saluts : trois tableaux différents
  await q.goto(`${BASE}/lecon/eleanor/politesse-1/`);
  await q.locator('[data-scene="hello"]').first().waitFor();
  await q.getByRole("button", { name: /Next/ }).click();
  await q.locator('[data-scene="byebye"]').first().waitFor();
  await photo(q, "scene-byebye");
  await q.goto(`${BASE}/lecon/eleanor/politesse2-1/`);
  for (let i = 0; i < 3; i++) { await q.getByRole("button", { name: /Next/ }).click(); await q.waitForTimeout(350); }
  await q.locator('[data-scene="goodbye"]').first().waitFor();
  await photo(q, "scene-goodbye");
  ok((await q.locator('[data-scene="hello"], [data-scene="byebye"]').count()) === 0, "Goodbye a son propre tableau");
  await q.context().close();
}

// ---------- I. ADR-041 : bilan de fin de niveau, entraînement libre, mémo ----------
{
  const { execSync } = await import("node:child_process");
  const IDS = JSON.parse(execSync("npx tsx tests/ids-niveaux.ts", { cwd: new URL("..", import.meta.url).pathname, encoding: "utf8" }));
  const moitie = Math.ceil(IDS[1].length / 2);
  const faites = (n, plus = {}) => ({ lecons: { ...Object.fromEntries(IDS[1].slice(0, n).map((id) => [id, 2])), ...plus }, mots: {}, jours: [] });
  const q = await ouvrir({ "mlew.progres.eleanor": faites(moitie - 1), "mlew.reglages.eleanor": { niveau: "grand", maj: 1 } });
  const at = (sel, nom) => q.getAttribute(sel, nom);
  const ecrire = (pr) => q.evaluate((x) => localStorage.setItem("mlew.progres.eleanor", JSON.stringify(x)), pr);
  /** Joue toutes les manches à l'écran ; `fautes` = nombre de questions où l'on se trompe d'abord (une faute par question). */
  async function jouerManches(fautes = 0) {
    let reste = fautes;
    for (let tour = 0; tour < 80 && (await q.locator("[data-manche]").count()); tour++) {
      const sorte = await at("[data-manche]", "data-manche");
      const rater = reste > 0;
      if (sorte === "ecoute") {
        const cible = await at("[data-cible]", "data-cible");
        if (rater) { const faux = await q.locator("[data-en]").evaluateAll((l, c) => l.map((x) => x.dataset.en).find((x) => x !== c), cible); await q.locator(`[data-en="${faux}"]`).first().click(); await q.waitForTimeout(250); }
        await q.locator(`[data-en="${cible}"]`).first().click(); await q.waitForTimeout(1750);
      } else if (sorte === "dialogue" || sorte === "grammaire") {
        const racine = sorte === "dialogue" ? "[data-question]" : '[data-grammaire="jeu"]';
        const numero = await at(racine, sorte === "dialogue" ? "data-question" : "data-exercice"), bonne = await at(racine, "data-bonne");
        if (rater) { const faux = await q.locator("[data-choix]").evaluateAll((l, c) => l.map((x) => x.dataset.choix).find((x) => x !== c), bonne); await q.locator(`[data-choix="${faux}"]`).click(); await q.locator("[data-valider]").click(); await q.waitForTimeout(350); }
        await q.locator(`[data-choix="${bonne}"]`).click(); await q.locator("[data-valider]").click();
        await q.waitForFunction(([r, a, nq]) => document.querySelector(r)?.getAttribute(a) !== nq, [racine, sorte === "dialogue" ? "data-question" : "data-exercice", numero], { timeout: 8000 });
      } else {
        const quoi = await at("[data-activite]", "data-activite"), mot = await at("[data-activite]", "data-mot");
        if (quoi === "lire") await q.locator(`[data-en="${mot}"]`).click();
        else for (const c of quoi === "sons" ? [mot[0].toUpperCase()] : mot.toUpperCase().replace(/[^A-Z]/g, "").split("")) await q.locator(`[data-touche="${c}"]:not([disabled])`).first().click();
        // Le même mot peut ouvrir la manche suivante (« cat » en première lettre, puis en lecture) : on attend que le mot OU la manche change.
        const manche = await at("[data-manche]", "data-manche-numero");
        await q.waitForFunction(([m, k]) => document.querySelector("[data-activite]")?.getAttribute("data-mot") !== m || document.querySelector("[data-manche]")?.getAttribute("data-manche-numero") !== k, [mot, manche], { timeout: 8000 });
      }
      if (rater) reste--;
    }
  }
  // Avant la moitié du niveau : pas de bilan, le niveau 2 est fermé
  await q.goto(`${BASE}/carte/eleanor/`); await q.waitForSelector("[data-etoiles]");
  ok((await q.locator("[data-coins] a").count()) === 8 && (await q.getByRole("link", { name: "Training" }).count()) === 1 && (await q.getByRole("link", { name: "Memo" }).count()) === 1, "carte : huit coins, dont Training et Memo");
  ok((await at('[data-bilan-carte="1"]', "data-etat")) === "ferme", "bilan fermé tant que la moitié du niveau n'est pas faite");
  await q.locator('[data-niveau="2"]').click();
  ok((await q.locator("[data-niveau-ferme]").isVisible()) && (await q.locator("[data-vers-bilan]").count()) === 0, "niveau 2 fermé, sans raccourci vers le bilan");
  await q.goto(`${BASE}/bilan/eleanor/1/`); await q.waitForSelector("[data-bilan-niveau]");
  ok((await at("[data-reste]", "data-reste")) === "1" && (await q.locator("[data-commencer]").count()) === 0, "bilan ouvert trop tôt : il dit qu'il reste une leçon");
  // La moitié est faite : le bilan peut être passé
  await ecrire(faites(moitie));
  await q.goto(`${BASE}/carte/eleanor/`); await q.waitForSelector("[data-etoiles]");
  ok((await at('[data-bilan-carte="1"]', "data-etat")) === "pret", "moitié du niveau faite : bilan disponible");
  await photo(q, "bilan-carte");
  await q.locator('[data-niveau="2"]').click();
  await q.locator('[data-vers-bilan="1"]').click();
  await q.waitForSelector('[data-bilan-niveau="1"][data-etat="annonce"]');
  await q.waitForFunction(() => window.__dit.some((t) => t.includes("bilan du niveau") || t.includes("Level test")), null, { timeout: 5000 });
  await photo(q, "bilan-annonce");
  // Quatre fautes : pas réussi, rien n'est enregistré, le niveau 2 reste fermé
  await q.locator("[data-commencer]").click();
  await q.waitForSelector('[data-manche="ecoute"]');
  ok((await q.locator("[data-en]").count()) === 4, "enfant « grand » : quatre dessins au choix");
  await photo(q, "bilan-question");
  await jouerManches(4);
  await q.waitForSelector('[data-bilan-niveau][data-etat="presque"]');
  ok((await at("[data-note]", "data-note")) === "6/10" && !(await progres(q, "eleanor")).lecons["bilan-1"], "6 sur 10 : message doux, aucune étoile enregistrée");
  ok(Object.values((await progres(q, "eleanor")).mots).filter((m) => m.ko > 0).length === 4, "les quatre mots ratés sont notés pour l'entraînement");
  await q.waitForFunction(() => window.__dit.some((t) => t.includes("Tu y es presque") || t.includes("Almost")), null, { timeout: 5000 });
  await photo(q, "bilan-presque");
  // On recommence avec deux fautes : réussi, une étoile, le niveau 2 s'ouvre
  await q.locator("[data-recommencer]").click();
  await q.waitForSelector('[data-manche="ecoute"]');
  await jouerManches(2);
  await fin(q);
  ok((await progres(q, "eleanor")).lecons["bilan-1"] === 1, "8 sur 10 : bilan réussi, une étoile");
  await photo(q, "bilan-reussi");
  await q.goto(`${BASE}/carte/eleanor/`); await q.waitForSelector("[data-etoiles]");
  ok((await at('[data-bilan-carte="1"]', "data-etat")) === "reussi", "carte : bilan réussi");
  await q.locator('[data-niveau="2"]').click();
  ok((await q.locator("[data-niveau-ferme]").count()) === 0 && (await q.locator(`[data-etape="${IDS[2][0]}"]`).count()) === 1, "le niveau 2 est ouvert");
  await q.locator('[data-niveau="3"]').click();
  ok((await q.locator("[data-niveau-ferme]").isVisible()) && (await q.locator("[data-vers-bilan]").count()) === 0, "le niveau 3 attend le bilan du niveau 2, qui n'est pas encore disponible");
  // Entraînement libre : seules les matières déjà vues sont ouvertes ; les mots ratés au bilan reviennent
  const rates = Object.entries((await progres(q, "eleanor")).mots).filter(([, m]) => m.ko > m.ok).map(([k]) => k);
  await q.getByRole("link", { name: "Training" }).click();
  await q.waitForSelector('[data-entrainement="menu"]');
  ok((await at('[data-matiere="1"]', "data-pret")) === "true" && [2, 3, 4, 5].every(async (n) => (await at(`[data-matiere="${n}"]`, "data-pret")) === "false") && (await q.locator('[data-matiere="5"]').isDisabled()), "entraînement : seuls les mots sont ouverts");
  await photo(q, "entrainement-menu");
  const avant = (await progres(q, "eleanor")).bonus ?? 0;
  await q.locator('[data-matiere="1"]').click();
  await q.waitForSelector('[data-manche="ecoute"]');
  const vus = new Set();
  for (let i = 0; i < 30 && (await q.locator("[data-manche]").count()); i++) { const c = await at("[data-cible]", "data-cible"); vus.add(c); await q.locator(`[data-en="${c}"]`).first().click(); await q.waitForTimeout(1750); }
  await fin(q);
  ok(vus.size === 8 && rates.length > 0 && rates.every((m) => vus.has(m)), "8 questions, et les mots ratés au bilan en font partie : " + rates.join(", "));
  const apres = await progres(q, "eleanor");
  ok(apres.bonus === avant + 3 && Object.keys(apres.lecons).length === moitie + 1, "entraînement : 3 étoiles bonus, aucune leçon notée");
  // Avec un peu de dialogue, de lecture et de grammaire : les autres matières s'ouvrent
  await ecrire({ ...apres, lecons: { ...apres.lecons, [IDS[2][0]]: 2, [IDS[2][1]]: 2, "dialogue-bonjour": 3, "dialogue-age": 2, "sons-1": 2, "lire-1": 2, "epeler-1": 1, "g-etre-1": 3, "g-peut-1": 2 } });
  await q.goto(`${BASE}/revision/eleanor/`); await q.waitForSelector('[data-entrainement="menu"]');
  for (const n of [2, 3, 4, 5]) ok((await at(`[data-matiere="${n}"]`, "data-pret")) === "true", `matière ${n} ouverte`);
  for (const [n, sorte] of [[3, "dialogue"], [4, "lecture"], [5, "grammaire"]]) {
    await q.goto(`${BASE}/revision/eleanor/`); await q.waitForSelector('[data-entrainement="menu"]');
    await q.locator(`[data-matiere="${n}"]`).click();
    await q.waitForSelector(`[data-manche="${sorte}"]`);
    ok((await q.locator('[data-grammaire="modeles"], [data-dialogue]').count()) === 0, `entraînement ${sorte} : directement les questions`);
    if (n === 5) await photo(q, "entrainement-grammaire");
    await jouerManches(n === 3 ? 1 : 0);
    await fin(q);
  }
  ok(!(await progres(q, "eleanor")).lecons["bilan-3"] && (await progres(q, "eleanor")).lecons["g-etre-1"] === 3, "l'entraînement ne change aucune étoile de leçon");
  // Mémo : mots vus, règles et conjugaisons du niveau 5 commencé, recherche
  await q.goto(`${BASE}/carte/eleanor/`); await q.waitForSelector("[data-etoiles]");
  await q.getByRole("link", { name: "Memo" }).click();
  await q.waitForSelector("[data-memo]");
  ok(Number(await at("[data-memo]", "data-mots")) > 100 && (await at("[data-memo]", "data-fiches")) === "2" && (await q.locator('[data-groupe="politesse"] [data-mot="Hello!"]').count()) === 1, "mémo : les mots des leçons faites");
  ok((await q.locator('[data-mot="Hello!"] [data-scene="hello"]').count()) === 1, "mémo : Hello garde son tableau");
  await q.evaluate(() => { window.__joue.length = 0; });
  await q.locator('[data-mot="Hello!"]').click();
  await q.waitForFunction(() => window.__joue.some((f) => f.includes("/voix/")), null, { timeout: 4000 });
  await photo(q, "memo-mots");
  await q.locator('[data-onglet="grammaire"]').click();
  ok((await q.locator('[data-fiche="g-etre"] [data-tableau="be-present"] [data-ligne="she is"]').count()) === 1 && (await q.locator('[data-fiche="g-peut"] [data-tableau="can"]').count()) === 1 && (await q.locator("[data-fiche]").count()) === 2, "mémo : règles et tableaux des deux îles commencées seulement");
  ok(/AM.*IS.*ARE/.test(await q.locator('[data-fiche="g-etre"] [data-regle]').innerText()) && (await q.locator('[data-fiche="g-etre"] [data-exemple]').count()) === 2, "mémo : la règle et deux exemples");
  await photo(q, "memo-grammaire");
  await q.locator("[data-recherche]").fill("JAUNE");
  ok((await q.locator('[data-mot="yellow"]').count()) === 1 && (await q.locator("[data-mot]").count()) < 6 && (await q.locator("[data-mot]").evaluateAll((l) => l.every((x) => /jaune/i.test(x.innerText)))) && (await q.locator("[data-fiche]").count()) === 0 && (await q.locator("[data-onglet]").count()) === 0, "recherche « JAUNE » : yellow et les phrases avec « jaune », sans majuscule ni onglet");
  await q.locator("[data-recherche]").fill("swim");
  ok((await q.locator('[data-ligne="she can swim"]').count()) === 1 && (await q.locator('[data-fiche="g-etre"]').count()) === 0 && (await q.locator('[data-ligne="I am"]').count()) === 0, "recherche « swim » : le tableau de CAN, pas celui de BE");
  await photo(q, "memo-recherche");
  await q.locator("[data-recherche]").fill("zzzz");
  ok((await q.locator("[data-rien]").count()) === 1, "recherche sans résultat : c'est dit");
  await q.context().close();
}

await b.close();
if (erreurs.length) { console.log(erreurs.join("\n")); throw new Error(`${erreurs.length} erreur(s) JavaScript`); }
console.log("OK", n);
