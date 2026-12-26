/**
 * robot-public.mjs — Robot de l'ÉDITION PUBLIQUE (Google Play, ADR-028).
 * Lancer : `NEXT_PUBLIC_EDITION=play npx next build && npx serve@14 out -l 4173 &` puis `node tests/robot-public.mjs`.
 * Vérifie : écran de bienvenue au premier lancement, création du premier enfant, aucune trace de la famille de
 * Mario, espace parent sans partage ni mise à jour, pages légales, effacement complet, et AUCUNE requête réseau
 * vers un autre serveur que l'appli elle-même.
 */
const { chromium } = await import(process.env.PLAYWRIGHT ?? "playwright-core");
const BASE = process.env.BASE ?? "http://localhost:4173";
let n = 0;
const ok = (c, m) => { if (!c) throw new Error("ÉCHEC : " + m); n++; };
const b = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const p = await (await b.newContext({ viewport: { width: 390, height: 800 } })).newPage();
const erreurs = [];
const dehors = [];
p.on("pageerror", (e) => erreurs.push(e.message));
p.on("request", (r) => { if (!r.url().startsWith(BASE) && !r.url().startsWith("data:") && !r.url().startsWith("blob:")) dehors.push(r.url()); });
await p.addInitScript(() => { window.speechSynthesis.speak = () => {}; window.speechSynthesis.cancel = () => {}; });

await p.goto(`${BASE}/`);
await p.waitForSelector('[data-ecran="bienvenue"]');
ok(!(await p.content()).includes("Alessia"), "pas de prénom par défaut");
ok((await p.locator('[data-langue="fr"]').count()) === 1 && (await p.locator('[data-langue="es"]').count()) === 1, "choix de la langue de la famille dès la bienvenue");
ok(await p.getByRole("button", { name: "Let's go!" }).isDisabled(), "bouton grisé sans prénom");
await p.locator("#prenom-enfant").fill("  Léa  ");
await p.getByRole("button", { name: "6 à 8 ans" }).click();
await p.getByRole("button", { name: "Let's go!" }).click();
await p.waitForURL("**/compagnon/enfant1/");
ok(JSON.parse(await p.evaluate(() => localStorage.getItem("mlew.reglages.enfant1"))).niveau === "grand", "niveau selon l'âge");
await p.goto(`${BASE}/`);
// Premier lancement : le tutoriel du parent s'affiche une fois (ADR-035), puis l'accueil.
await p.waitForSelector('[data-tutoriel="0"]');
ok((await p.locator('[data-langue="es"]').count()) === 0, "tutoriel affiché après la création de l'enfant");
await p.locator("[data-tutoriel-passer]").click();
await p.getByText("Léa").waitFor();
ok((await p.getByRole("link", { name: /Play together/ }).count()) === 0, "pas de jeu à deux avec un seul enfant");
await p.getByText("Léa").click();
await p.waitForURL("**/enfant/enfant1/");
await p.goto(`${BASE}/carte/enfant1/`); await p.waitForSelector("[data-etoiles]");
await p.goto(`${BASE}/carte/alessia/`).catch(() => {});
ok((await p.locator("[data-etoiles]").count()) === 0, "l'adresse /carte/alessia/ n'existe pas dans l'édition publique");

await p.goto(`${BASE}/parents/`);
const [x, y] = (await p.getByText(/Combien font/).innerText()).match(/\d+/g).map(Number);
await p.locator("#rep").fill(String(x * y)); await p.locator("#rep").press("Enter");
await p.waitForSelector('[data-section="apropos"]');
const texte = await p.locator("main").innerText();
ok(!/Partager entre appareils|Mise à jour de l/.test(texte), "ni partage ni mise à jour dans l'édition publique");
await p.getByRole("link", { name: "Politique de confidentialité" }).click();
await p.waitForURL("**/confidentialite/");
ok((await p.locator("article").innerText()).includes("ne collecte aucune donnée"), "politique affichée");
await p.getByLabel("Retour").click(); await p.waitForURL("**/parents/");
await p.goto(`${BASE}/credits/`);
ok((await p.locator("article li").count()) >= 5, "crédits affichés");

await p.goto(`${BASE}/parents/`);
const [x2, y2] = (await p.getByText(/Combien font/).innerText()).match(/\d+/g).map(Number);
await p.locator("#rep").fill(String(x2 * y2)); await p.locator("#rep").press("Enter");
await p.getByRole("button", { name: /Effacer toutes les données/ }).click();
await p.getByRole("button", { name: "Annuler" }).click();
ok(await p.evaluate(() => !!localStorage.getItem("mlew.famille")), "annuler n'efface rien");
await p.getByRole("button", { name: /Effacer toutes les données/ }).click();
await p.getByRole("button", { name: "Oui, tout effacer" }).click();
await p.waitForSelector('[data-ecran="bienvenue"]');
ok(await p.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("mlew.")).length === 0), "tout est effacé");
ok(dehors.length === 0, "aucune requête vers l'extérieur : " + dehors.slice(0, 3).join(", "));
await b.close();
if (erreurs.length) throw new Error("erreurs JavaScript : " + erreurs.join(" | "));
console.log("OK", n);
