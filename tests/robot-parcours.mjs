/**
 * robot-parcours.mjs — Robot qui JOUE au parcours complet du 26/12/2026 (ADR-031 à ADR-037) dans Chrome sans écran.
 * Lancer : `npx next build && npx serve@14 out -l 4173 &` puis `node tests/robot-parcours.mjs`
 * (PLAYWRIGHT = chemin de playwright-core ; CAPTURES = dossier d'images ; édition FAMILLE).
 * Vérifie : voix enregistrées (fichiers présents et utilisés), carte à niveaux, ouverture des niveaux, leçon d'une
 * île nouvelle, niveau 2, dialogue (bonne et mauvaise réponse, question libre), premiers sons, épeler, lire,
 * construire une phrase, tracer (gribouillage refusé, tracé accepté), Simon says, bingo, puzzle, coloriage,
 * histoires d'aujourd'hui, karaoké, micro refusé sans erreur, tutoriel, sauvegarde et transfert, fiches à imprimer,
 * espagnol, tous les écrans sans débordement sur 7 tailles d'appareil, et aucune erreur JavaScript.
 */
import { readFileSync } from "node:fs";
import { FAUSSE_VOIX, NOMBRE_DE_VOIX, VOIX } from "./outils-robot.mjs";
const { chromium } = await import(process.env.PLAYWRIGHT ?? "playwright-core");
const BASE = process.env.BASE ?? "http://localhost:4173";
const CAPTURES = process.env.CAPTURES;
let n = 0;
const erreurs = [];
const ok = (c, m) => { if (!c) throw new Error("ÉCHEC : " + m); n++; };
const b = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] });

async function ouvrir(graine, { tutoriel = false, taille = { width: 390, height: 800 } } = {}) {
  const ctx = await b.newContext({ viewport: taille });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => erreurs.push(`${p.url()} : ${e.message}`));
  p.on("console", (m) => { if (m.type() === "error" && !/favicon|404/.test(m.text())) erreurs.push(`${p.url()} console : ${m.text()}`); });
  await p.addInitScript(FAUSSE_VOIX, VOIX);
  await p.addInitScript(([g, tuto]) => {
    window.__imprime = 0;
    window.print = () => { window.__imprime += 1; };
    if (localStorage.getItem("mlew.graine")) return;
    localStorage.setItem("mlew.graine", "1");
    if (!tuto) localStorage.setItem("mlew.reglages", JSON.stringify({ tutorielVu: true }));
    for (const [k, v] of Object.entries(g ?? {})) localStorage.setItem(k, JSON.stringify(v));
  }, [graine, tutoriel]);
  return p;
}
const progres = (p, e) => p.evaluate((x) => JSON.parse(localStorage.getItem(`mlew.progres.${x}`) ?? "{}"), e);
const photo = async (p, nom) => { if (CAPTURES) await p.screenshot({ path: `${CAPTURES}/${nom}.png`, fullPage: true }); };
const dit = (p) => p.evaluate(() => window.__dit.join(" | "));
const vider = (p) => p.evaluate(() => { window.__dit = []; window.__joue = []; });
const etoiles = async (p, id, e = "alessia") => (await progres(p, e)).lecons?.[id] ?? 0;
const bravo = (p) => p.getByRole("button", { name: /Again/ }).first().waitFor({ timeout: 15000 });

// ---------- A. Voix enregistrées ----------
ok(NOMBRE_DE_VOIX > 800, `${NOMBRE_DE_VOIX} enregistrements dans la table`);
const DEBUT = ["politesse-1", "politesse-2", "couleurs-1", "couleurs-2", "couleurs-3", "chiffres-1", "chiffres-2", "chiffres-3"];
const graine = { "mlew.progres.alessia": { lecons: Object.fromEntries(DEBUT.map((l) => [l, 3])), mots: {}, jours: [] }, "mlew.reglages.alessia": { niveau: "petit" } };
let p = await ouvrir(graine);
// Depuis l'ADR-039, l'appli des petits n'embarque plus les voix qui ne servent qu'à My English World
// (scripts/alleger-petits.mjs) : on vérifie que les siennes sont là, et que celles des grands n'y sont plus.
const DES_GRANDS = new Set(JSON.parse(readFileSync(new URL("../scripts/voix/voix-des-grands.json", import.meta.url), "utf8")));
const DES_PETITS = Object.keys(VOIX).filter((nom) => !DES_GRANDS.has(nom));
ok(DES_PETITS.length > 800 && DES_GRANDS.size > 1500, `${DES_PETITS.length} voix pour les petits, ${DES_GRANDS.size} réservées aux grands`);
for (const nom of DES_PETITS.filter((_, i) => i % 20 === 0)) ok((await p.request.head(`${BASE}/voix/${nom}.mp3`)).status() === 200, `fichier voix ${nom}`);
for (const nom of [...DES_GRANDS].slice(0, 5)) ok((await p.request.head(`${BASE}/voix/${nom}.mp3`)).status() === 404, `la voix ${nom} (My English World) ne doit pas être dans l'appli des petits`);

// ---------- B. Carte à niveaux ----------
await p.goto(`${BASE}/carte/alessia/`);
await p.waitForSelector('[data-ile="formes"]');
ok((await p.locator("[role=tab]").count()) === 6, "6 onglets : 5 niveaux et les saisons");
ok((await p.getAttribute('[role=tab][aria-selected=true]', "data-niveau")) === "1", "niveau 1 montré");
const ordre = await p.locator("[data-ile]").evaluateAll((l) => l.map((x) => x.dataset.ile));
ok(ordre.slice(0, 6).join() === "politesse,couleurs,chiffres,formes,alphabet,famille", "ordre des îles : " + ordre.slice(0, 6));
ok((await p.locator('[data-etape="formes-1"]').innerText()).includes("▶"), "la prochaine leçon est la première île nouvelle (formes)");
ok((await p.locator('[data-etape="alphabet-1"]').count()) === 0, "l'alphabet est encore fermé");
await p.locator('[data-niveau="2"]').click();
ok(await p.locator("[data-niveau-ferme]").isVisible(), "niveau 2 fermé : message");
await p.locator('[data-niveau="0"]').click();
ok((await p.locator('[data-etape="noel-1"]').count()) === 1 && (await p.locator('[data-etape="halloween-1"]').count()) === 1, "îles de saison ouvertes");
await photo(p, "carte-saisons");

// ---------- C. Leçon d'une île nouvelle (formes) : voix enregistrée, image dessinée, micro ----------
await p.goto(`${BASE}/lecon/alessia/formes-1/`);
await p.waitForSelector("text=circle");
await p.waitForTimeout(2500);
ok((await dit(p)).includes("circle") && (await dit(p)).includes("rond"), "le mot est dit en français (synthèse) puis en anglais : " + (await dit(p)));
ok((await p.evaluate(() => window.__joue.filter((s) => /\/voix\//.test(s)).length)) >= 1, "le mot anglais vient d'un ENREGISTREMENT");
ok((await p.locator("[data-micro]").count()) === 1, "bouton micro présent");
await p.locator("[data-micro]").click(); await p.waitForTimeout(600); // pas de micro dans le robot : refus sans erreur
ok(["refuse", "ecoute", "repos"].includes(await p.getAttribute("[data-micro]", "data-micro")), "micro : refus géré");
await photo(p, "lecon-formes");
for (let i = 0; i < 4; i++) await p.getByRole("button", { name: /Next|Let's play/ }).click();
for (let i = 0; i < 12 && !(await p.getByRole("button", { name: /Again/ }).count()); i++) {
  const cible = await p.getAttribute("[data-cible]", "data-cible").catch(() => null);
  if (!cible) break;
  await p.locator(`[data-en="${cible}"]`).first().click(); await p.waitForTimeout(1700);
}
await bravo(p);
ok((await etoiles(p, "formes-1")) === 3, "leçon formes-1 : 3 étoiles");

// ---------- D. Tout ouvrir (espace parent), puis niveaux 2, 3 et 4 ----------
await p.goto(`${BASE}/parents/`);
const [x, y] = (await p.getByText(/Combien font/).innerText()).match(/\d+/g).map(Number);
await p.locator("#rep").fill(String(x * y)); await p.locator("#rep").press("Enter");
await p.locator('[data-tout-ouvert="alessia"]').check();
await p.goto(`${BASE}/carte/alessia/`);
await p.locator('[data-niveau="3"]').click();
ok((await p.locator('[data-etape="dialogue-bonjour"]').count()) === 1 && !(await p.locator("[data-niveau-ferme]").count()), "tout ouvert : niveau 3 accessible");
await photo(p, "carte-niveau3");
await p.locator('[data-niveau="4"]').click();
ok((await p.locator("[data-ile]").evaluateAll((l) => l.map((x) => x.dataset.ile))).join() === "sons,tracer,epeler,lire,phrase", "niveau 4 : sons, tracer, épeler, lire, phrase");
await photo(p, "carte-niveau4");

// Niveau 2 : une phrase avec image composée
await p.goto(`${BASE}/lecon/alessia/ou-1/`);
await p.waitForSelector("text=The cat is on the chair.");
ok((await p.locator('img[src*="ou-the-cat-is-on-the-chair"]').count()) === 1, "image composée de la phrase");
await photo(p, "lecon-phrase");

// Dialogue : écoute, puis « À toi » avec une mauvaise puis la bonne réponse
await p.goto(`${BASE}/activite/alessia/dialogue-bonjour/`);
await p.waitForSelector("[data-dialogue]");
await p.waitForTimeout(2600);
ok((await dit(p)).includes("Hello!"), "première réplique dite");
ok(await p.evaluate(() => window.__joue.some((s) => /\/voix\//.test(s))), "réplique enregistrée");
await photo(p, "dialogue");
for (let i = 0; i < 6; i++) await p.locator("[data-suite]").click();
await p.waitForSelector("[data-question]");
for (let i = 0; i < 4 && (await p.locator("[data-question]").count()); i++) {
  const bonne = await p.getAttribute("[data-question]", "data-bonne");
  const numero = await p.getAttribute("[data-question]", "data-question");
  if (i === 0) {
    const faux = await p.locator("[data-choix]").evaluateAll((l, bn) => l.map((x) => x.dataset.choix).find((c) => c !== bn), bonne);
    await p.locator(`[data-choix="${faux}"]`).click(); await p.locator("[data-valider]").click(); await p.waitForTimeout(400);
    ok(await p.locator(`[data-choix="${faux}"]`).isDisabled(), "mauvaise réponse grisée");
    await photo(p, "dialogue-a-toi");
  }
  await p.locator(`[data-choix="${bonne}"]`).click(); await p.locator("[data-valider]").click();
  await p.waitForFunction((nq) => document.querySelector("[data-question]")?.getAttribute("data-question") !== nq, numero, { timeout: 6000 });
}
await bravo(p);
ok((await etoiles(p, "dialogue-bonjour")) === 2, "dialogue : 2 étoiles (une erreur) : " + (await etoiles(p, "dialogue-bonjour")));
// Question libre : toutes les réponses sont justes
await p.goto(`${BASE}/activite/alessia/dialogue-aimes/`);
await p.waitForSelector("[data-dialogue]");
for (let i = 0; i < 6; i++) await p.locator("[data-suite]").click();
await p.waitForSelector('[data-libre="1"]');
await p.locator("[data-choix]").nth(1).click(); await p.locator("[data-valider]").click(); await p.waitForTimeout(2200);
ok((await p.getAttribute("[data-question]", "data-question")) === "1", "question libre : la deuxième réponse est acceptée aussi");

// Niveau 4 : sons, épeler, lire, phrase (avec une erreur volontaire dans « épeler »)
async function jouerLecture(id, sorte, avecErreur = false) {
  await p.goto(`${BASE}/activite/alessia/${id}/`);
  await p.waitForSelector(`[data-activite="${sorte}"]`);
  for (let tour = 0; tour < 8 && (await p.locator("[data-activite]").count()); tour++) {
    const mot = await p.getAttribute("[data-activite]", "data-mot");
    if (sorte === "lire") await p.locator(`[data-en="${mot}"]`).click();
    else {
      const cibles = sorte === "sons" ? [mot[0].toUpperCase()] : sorte === "epeler" ? mot.toUpperCase().split("") : mot.split(" ");
      if (avecErreur && tour === 0) {
        const faux = await p.locator("[data-touche]").evaluateAll((l, c) => l.map((t) => t.dataset.touche).find((t) => t !== c), cibles[0]);
        if (faux) await p.locator(`[data-touche="${faux}"]:not([disabled])`).first().click();
      }
      for (const c of cibles) await p.locator(`[data-touche="${c}"]:not([disabled])`).first().click();
    }
    if (tour === 0) await photo(p, `lecture-${sorte}`);
    await p.waitForFunction((m) => document.querySelector("[data-activite]")?.getAttribute("data-mot") !== m, mot, { timeout: 7000 });
  }
  await bravo(p);
  return etoiles(p, id);
}
ok((await jouerLecture("sons-1", "sons")) === 3, "premiers sons : 3 étoiles");
ok((await jouerLecture("epeler-1", "epeler", true)) === 2, "épeler : 2 étoiles avec une erreur");
ok((await jouerLecture("lire-1", "lire")) === 3, "lire : 3 étoiles");
ok((await jouerLecture("phrase-1", "phrase")) === 3, "construire une phrase : 3 étoiles");
const stats = (await progres(p, "alessia")).mots ?? {};
ok(stats.cat?.ok >= 1, "les mots épelés comptent dans les statistiques");

// Niveau 5 : grammaire sans règles (modèles écoutés, puis phrases à trou ; une erreur volontaire au premier exercice)
await p.goto(`${BASE}/carte/alessia/`);
await p.locator('[data-niveau="5"]').click();
ok((await p.locator("[data-ile]").count()) === 8 && (await p.locator('[data-etape="g-pluriel-1"]').count()) === 1, "niveau 5 : 8 îles de grammaire");
await photo(p, "carte-niveau5");
await vider(p);
await p.goto(`${BASE}/activite/alessia/g-a-an-1/`);
await p.waitForSelector('[data-grammaire="modeles"]');
await p.waitForTimeout(4200);
ok((await dit(p)).includes("a banana") && (await dit(p)).includes("an apple"), "les deux modèles sont dits : " + (await dit(p)).slice(-70));
await photo(p, "grammaire-modeles");
await p.locator("[data-suite]").click();
await p.waitForSelector('[data-grammaire="jeu"]');
await p.waitForTimeout(1800);
ok((await dit(p)).includes("une banane"), "la phrase est dite dans la langue de la famille");
for (let k = 0; k < 6 && (await p.locator('[data-grammaire="jeu"]').count()); k++) {
  const bonne = await p.getAttribute("[data-grammaire]", "data-bonne"), numero = await p.getAttribute("[data-grammaire]", "data-exercice");
  if (k === 0) {
    ok((await p.locator("[data-choix]").count()) === 2 && !(await p.locator("[data-phrase]").innerText()).includes("a banana"), "niveau petit : deux mots au choix, et la réponse n'est pas montrée");
    const faux = await p.locator("[data-choix]").evaluateAll((l, bn) => l.map((x) => x.dataset.choix).find((c) => c !== bn), bonne);
    await p.locator(`[data-choix="${faux}"]`).click(); await p.locator("[data-valider]").click(); await p.waitForTimeout(300);
    ok(await p.locator(`[data-choix="${faux}"]`).isDisabled(), "mauvais mot grisé");
  }
  await p.locator(`[data-choix="${bonne}"]`).click();
  if (k === 0) await photo(p, "grammaire-jeu");
  await p.locator("[data-valider]").click();
  await p.waitForFunction((nq) => document.querySelector('[data-grammaire="jeu"]')?.getAttribute("data-exercice") !== nq, numero, { timeout: 7000 });
}
await bravo(p);
ok((await etoiles(p, "g-a-an-1")) === 2, "grammaire : 2 étoiles avec une erreur");
ok((await dit(p)).includes("an egg"), "la phrase complète est dite quand le mot est trouvé");

// Tracer : un gribouillage partout est refusé ; suivre la lettre est accepté
await p.goto(`${BASE}/activite/alessia/tracer-1/`);
await p.waitForSelector('[data-activite="tracer"][data-pret="1"]');
const zone = await p.locator('canvas[aria-label^="Trace"]').boundingBox();
await p.mouse.move(zone.x + 6, zone.y + 6); await p.mouse.down();
for (let yy = 6; yy < zone.height; yy += 14) { await p.mouse.move(zone.x + 6, zone.y + yy); await p.mouse.move(zone.x + zone.width - 6, zone.y + yy); }
await p.mouse.up(); await p.waitForTimeout(300);
ok((await p.getAttribute("[data-activite]", "data-lettre")) === "A", "gribouiller toute la zone ne valide PAS la lettre");
await photo(p, "tracer-gribouillage");
await p.locator("[data-effacer]").click();
async function tracerLaLettre() {
  const lettre = await p.getAttribute("[data-activite]", "data-lettre");
  await p.waitForSelector('[data-pret="1"]');
  // Le robot retrouve la forme de la lettre comme l'appli (même police, même place) et la suit ligne par ligne.
  const traits = await p.evaluate(async (l) => {
    const C = 320, c = document.createElement("canvas"); c.width = C; c.height = C;
    const g = c.getContext("2d"), famille = getComputedStyle(document.body).getPropertyValue("--font-titre").trim() || "system-ui";
    g.font = `800 ${Math.round(C * 0.78)}px ${famille}, system-ui, sans-serif`; try { await document.fonts.load(g.font, l); } catch { /* comme l'appli : police du système */ }
    g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillText(l, C / 2, C * 0.76);
    const d = g.getImageData(0, 0, C, C).data, r = [];
    for (let y = 8; y < C; y += 13) { let debut = -1; for (let x = 0; x <= C; x++) { const dedans = x < C && d[(y * C + x) * 4 + 3] > 80; if (dedans && debut < 0) debut = x; if (!dedans && debut >= 0) { r.push([debut, x - 1, y]); debut = -1; } } }
    return r;
  }, lettre);
  ok(traits.length > 3, `forme de la lettre ${lettre} trouvée`);
  const k = zone.width / 320;
  for (const [x0, x1, yy] of traits) {
    if ((await p.getAttribute("[data-activite]", "data-lettre").catch(() => null)) !== lettre) break;
    await p.mouse.move(zone.x + x0 * k, zone.y + yy * k); await p.mouse.down(); await p.mouse.move(zone.x + ((x0 + x1) / 2) * k, zone.y + yy * k); await p.mouse.move(zone.x + x1 * k, zone.y + yy * k); await p.mouse.up();
  }
  if (lettre === "A") await photo(p, "tracer-lettre");
  await p.waitForFunction((l) => document.querySelector("[data-activite]")?.getAttribute("data-lettre") !== l, lettre, { timeout: 6000 });
}
for (let i = 0; i < 8; i++) await tracerLaLettre();
await bravo(p);
ok((await etoiles(p, "tracer-1")) >= 2, "tracé de A a B b C c D d réussi");

// ---------- E. Nouveaux jeux ----------
await p.goto(`${BASE}/jeux/alessia/`);
await p.waitForSelector('a[href*="/jeux/alessia/simon/"]');
ok((await p.locator('a[href*="/jeux/alessia/"]').count()) >= 8, "8 jeux au menu");
await photo(p, "menu-jeux");
const avant = (await progres(p, "alessia")).bonus ?? 0;
await p.goto(`${BASE}/jeux/alessia/simon/`);
await p.waitForSelector("[data-simon]"); await p.waitForTimeout(3000);
ok((await dit(p)).includes("Simon says:"), "Simon dit son ordre : " + (await dit(p)).slice(-60));
ok((await p.locator("[data-immobile]").count()) === 0, "niveau petit : pas de piège");
await photo(p, "simon");
for (let i = 0; i < 8; i++) { await p.locator("[data-fait]:not([disabled])").click(); await p.waitForTimeout(1250); }
await bravo(p);
await p.goto(`${BASE}/jeux/alessia/bingo/`);
await p.waitForSelector("[data-bingo]");
for (let i = 0; i < 9; i++) {
  const cible = await p.getAttribute("[data-bingo]", "data-cible");
  if (i === 0) { const autre = await p.locator("[data-bingo] [data-en]").evaluateAll((l, c) => l.map((x) => x.dataset.en).find((e) => e !== c), cible); await p.locator(`[data-bingo] [data-en="${autre}"]`).click(); }
  await p.locator(`[data-bingo] [data-en="${cible}"]`).click();
  if (i === 4) await photo(p, "bingo");
  if (i < 8) await p.waitForFunction((c) => document.querySelector("[data-bingo]")?.getAttribute("data-cible") !== c, cible, { timeout: 6000 });
}
await bravo(p);
ok((await dit(p)).includes("Bingo!"), "« Bingo! » est dit à la première ligne");
await p.goto(`${BASE}/jeux/alessia/puzzle/`);
await p.waitForSelector("[data-puzzle]");
for (let d = 0; d < 3; d++) {
  const mot = await p.getAttribute("[data-puzzle]", "data-puzzle");
  for (let pos = 0; pos < 4; pos++) {
    const o = (await p.getAttribute("[data-puzzle]", "data-ordre")).split(",").map(Number);
    if (o[pos] === pos) continue;
    await p.locator("[data-piece]").nth(pos).click(); await p.locator("[data-piece]").nth(o.indexOf(pos)).click();
  }
  if (d === 0) await photo(p, "puzzle");
  if (d < 2) await p.waitForFunction((m) => document.querySelector("[data-puzzle]")?.getAttribute("data-puzzle") !== m, mot, { timeout: 7000 });
}
await bravo(p);
await p.goto(`${BASE}/jeux/alessia/coloriage/`);
await p.waitForSelector("[data-choix-coloriage]");
ok((await p.locator("[data-dessin]").count()) === 16, "16 dessins à choisir");
await photo(p, "coloriage-choix");
await p.locator('[data-dessin="bonhomme"]').click();
await p.waitForSelector('[data-coloriage="bonhomme"]');
const toucherZone = (id) => p.evaluate((z) => document.querySelector(`[data-zone-id="${z}"]`).dispatchEvent(new MouseEvent("click", { bubbles: true })), id);
for (let i = 0; i < 8 && (await p.getAttribute("[data-coloriage]", "data-zone")); i++) {
  const z = await p.getAttribute("[data-coloriage]", "data-zone"), c = await p.getAttribute("[data-coloriage]", "data-couleur-voulue");
  if (i === 0) { await p.waitForTimeout(3000); ok((await dit(p)).includes(`Colour the`), "la consigne de coloriage est dite : " + (await dit(p)).slice(-80)); await p.locator(`[data-couleur="${c === "black" ? "white" : "black"}"]`).click(); await toucherZone(z); ok((await p.getAttribute("[data-coloriage]", "data-etape")) === "0", "mauvaise couleur refusée"); }
  await p.locator(`[data-couleur="${c}"]`).click(); await toucherZone(z);
}
await p.waitForSelector("[data-finir]");
await photo(p, "coloriage");
await p.locator("[data-finir]").click();
await bravo(p);
ok(((await progres(p, "alessia")).bonus ?? 0) >= avant + 8, "les quatre jeux donnent des étoiles");

// ---------- F. Histoires d'aujourd'hui et karaoké ----------
await p.goto(`${BASE}/histoires/alessia/`);
await p.waitForSelector('a[href*="couleurs-de-lily"]');
ok((await p.locator('a[href*="/histoires/alessia/"]').count()) === 15 + 5 + 23, "15 histoires, 5 histoires personnalisées, 23 chansons");
ok((await p.locator('a[href*="chaton-tom"]').count()) === 0, "les contes de 1900 ont disparu");
await vider(p);
await p.goto(`${BASE}/histoires/alessia/couleurs-de-lily/`);
await p.waitForTimeout(3000);
ok((await dit(p)).includes("Lily has a red ball.") && (await dit(p)).includes("Lily a un ballon rouge."), "la page est dite en français puis en anglais : " + (await dit(p)));
ok(await p.evaluate(() => window.__joue.some((s) => /\/voix\//.test(s))), "l'histoire est lue par la voix enregistrée");
await photo(p, "histoire");
await p.goto(`${BASE}/histoires/alessia/`);
await p.locator("section:has-text('Songs') a").first().click();
await p.waitForSelector("[data-karaoke]");
ok((await p.locator("[data-karaoke] span").count()) >= 2, "karaoké : la ligne est découpée en mots");
await photo(p, "karaoke");

// ---------- G. Sauvegarde et transfert vers un autre appareil ----------
await p.goto(`${BASE}/parents/`);
{ const [a, c] = (await p.getByText(/Combien font/).innerText()).match(/\d+/g).map(Number); await p.locator("#rep").fill(String(a * c)); await p.locator("#rep").press("Enter"); }
await p.locator("[data-creer-code]").click();
await p.waitForSelector("[data-code]");
const code = await p.inputValue("[data-code]");
ok(/^MLEW[01]\.[A-Za-z0-9_-]{100,}$/.test(code), "code de sauvegarde créé (" + code.length + " caractères)");
await photo(p, "sauvegarde");
const neuf = await ouvrir(null);
await neuf.goto(`${BASE}/parents/`);
{ const [a, c] = (await neuf.getByText(/Combien font/).innerText()).match(/\d+/g).map(Number); await neuf.locator("#rep").fill(String(a * c)); await neuf.locator("#rep").press("Enter"); }
ok(!(await progres(neuf, "alessia")).lecons, "l'autre appareil est vide");
await neuf.locator("[data-code-recu]").fill("MLEW1.abc"); await neuf.locator("[data-restaurer]").click();
await neuf.waitForSelector("[data-message-sauvegarde]");
ok((await neuf.locator("[data-message-sauvegarde]").innerText()).includes("pas valable"), "un code faux est refusé");
await neuf.locator("[data-code-recu]").fill(code); await neuf.locator("[data-restaurer]").click();
await neuf.waitForFunction(() => document.querySelector("[data-message-sauvegarde]")?.textContent.includes("C'est fait"));
const recu = await progres(neuf, "alessia");
ok(recu.lecons["dialogue-bonjour"] === 2 && recu.lecons["formes-1"] === 3 && recu.lecons["tracer-1"] >= 2, "les progrès sont arrivés sur l'autre appareil");
ok((await neuf.evaluate(() => JSON.parse(localStorage.getItem("mlew.reglages.alessia")).toutOuvert)) === true, "les réglages aussi");
await neuf.context().close();

// ---------- H. Fiches à imprimer ----------
await p.locator("[data-lien-fiches]").click();
await p.waitForSelector('[data-fiches="cartes"]');
ok((await p.locator(".carte").count()) === 11, "cartes de mots de l'île des couleurs : " + (await p.locator(".carte").count()));
await p.selectOption("[data-choix-ile]", "alphabet");
ok((await p.locator(".carte").count()) === 26 && (await p.locator(".feuille").count()) === 3, "26 cartes de l'alphabet sur 3 feuilles");
await photo(p, "fiches-cartes");
await p.locator('[data-fiche="coloriages"]').click();
ok((await p.locator(".feuille svg").count()) === 16, "16 coloriages à imprimer");
await p.locator('[data-fiche="ecriture"]').click();
ok((await p.locator(".feuille").count()) === 4, "4 feuilles d'écriture");
await photo(p, "fiches-ecriture");
await p.locator("[data-imprimer]").click(); await p.waitForTimeout(200);
ok((await p.evaluate(() => window.__imprime)) === 1, "le bouton lance l'impression");
await p.emulateMedia({ media: "print" });
ok(!(await p.locator(".non-imprime").first().isVisible()), "à l'impression, les boutons disparaissent");
await p.emulateMedia({ media: "screen" });

// ---------- I. Tutoriel au premier lancement ----------
const premier = await ouvrir(null, { tutoriel: true });
await premier.goto(`${BASE}/`);
await premier.waitForSelector('[data-tutoriel="0"]');
await photo(premier, "tutoriel");
for (let i = 0; i < 6; i++) await premier.locator("[data-tutoriel-suite]").click();
await premier.waitForSelector("text=Who's playing?");
await premier.reload(); await premier.waitForSelector("text=Who's playing?");
ok((await premier.locator("[data-tutoriel]").count()) === 0, "le tutoriel n'est montré qu'une fois");
await premier.context().close();

// ---------- J. Espagnol ----------
const es = await ouvrir({ "mlew.reglages": { tutorielVu: true, langue: "es", direFrancais: true } });
await es.goto(`${BASE}/lecon/alessia/politesse-1/`);
await es.waitForSelector("text=¡Hola!");
await es.waitForTimeout(2500);
ok((await dit(es)).includes("Escucha bien y repite la palabra.") && (await dit(es)).includes("¡Hola!") && (await dit(es)).includes("Hello!"), "consigne et traduction en espagnol, mot en anglais : " + (await dit(es)));
ok(!(await dit(es)).includes("Bonjour"), "plus de français dans la leçon");
await photo(es, "espagnol");
await es.goto(`${BASE}/carte/alessia/`);
await es.waitForSelector("text=Los colores");
// Les autres écrans en espagnol : aucun écart avec la page exportée (erreur React n° 418), relevé en fin de robot.
for (const e of ["/", "/enfant/alessia/", "/lecon/alessia/verbes-1/", "/jeux/alessia/simon/", "/activite/alessia/dialogue-bonjour/", "/imprimer/", "/tutoriel/", "/histoires/alessia/couleurs-de-lily/", "/jeux/alessia/coloriage/", "/maison/alessia/", "/defis/alessia/", "/chasse/alessia/", "/album/alessia/", "/duo/", "/diplome/alessia/", "/voiture/alessia/"]) { await es.goto(`${BASE}${e}`); await es.waitForTimeout(500); }
await es.goto(`${BASE}/jeux/alessia/`);
await es.waitForSelector("text=Simón dice");
ok(!(await es.locator("main").innerText()).includes("Trouve les paires"), "menu des jeux en espagnol");
await es.goto(`${BASE}/parents/`);
{ const [a, c] = (await es.getByText(/Cuánto es/).innerText()).match(/\d+/g).map(Number); await es.locator("#rep").fill(String(a * c)); await es.locator("#rep").press("Enter"); }
await es.waitForSelector("text=Espacio de padres");
const parent = await es.locator("main").innerText();
ok(["Copia de seguridad y cambio de teléfono", "Las palabras de la familia", "Resumen de la semana", "Añadir un niño", "Fichas para imprimir", "Ajustes"].every((x) => parent.includes(x)), "espace parent en espagnol");
ok(!/Sauvegarde|Réglages|Ajouter un enfant|Bilan de la semaine/.test(parent), "plus de titres français dans l'espace parent");
await photo(es, "parents-espagnol");
await es.goto(`${BASE}/tutoriel/`);
await es.waitForSelector("text=¡Bienvenidos!");
ok(true, "tutoriel en espagnol");
await es.goto(`${BASE}/histoires/alessia/couleurs-de-lily/`); await es.waitForTimeout(2600);
ok((await dit(es)).includes("Lily tiene una pelota roja."), "histoire traduite en espagnol : " + (await dit(es)).slice(-90));
await es.context().close();

// ---------- K. Tous les écrans, sur 7 tailles d'appareil : rien ne dépasse en largeur ----------
const TAILLES = [[320, 568, "petit-telephone"], [360, 740, "telephone"], [412, 915, "grand-telephone"], [600, 960, "petite-tablette"], [800, 1280, "tablette"], [1280, 800, "tablette-paysage"], [1024, 1366, "grande-tablette"]];
const ECRANS = ["/", "/enfant/alessia/", "/carte/alessia/", "/lecon/alessia/alphabet-1/", "/lecon/alessia/ou-1/", "/activite/alessia/dialogue-magasin/", "/activite/alessia/tracer-2/", "/activite/alessia/epeler-8/", "/activite/alessia/phrase-3/", "/activite/alessia/lire-8/", "/jeux/alessia/", "/jeux/alessia/bingo/", "/jeux/alessia/coloriage/", "/jeux/alessia/simon/", "/jeux/alessia/puzzle/", "/histoires/alessia/", "/histoires/alessia/pique-nique/", "/maison/alessia/", "/album/alessia/", "/parents/", "/imprimer/", "/tutoriel/", "/chasse/alessia/", "/defis/alessia/", "/duo/", "/voiture/alessia/", "/activite/alessia/g-questions-1/", "/activite/alessia/g-ou-1/"];
const etat = await p.evaluate(() => Object.fromEntries(Object.keys(localStorage).filter((k) => k.startsWith("mlew.") && k !== "mlew.graine").map((k) => [k, JSON.parse(localStorage.getItem(k))])));
for (const [w, h, nom] of TAILLES) {
  const q = await ouvrir(etat, { taille: { width: w, height: h } });
  for (const e of ECRANS) {
    await q.goto(`${BASE}${e}`); await q.waitForTimeout(350);
    const m = await q.evaluate(() => { const z = Number(getComputedStyle(document.documentElement).zoom) || 1; const dehors = [...document.querySelectorAll("main *")].filter((x) => { const r = x.getBoundingClientRect(); return r.width > 0 && (r.right > window.innerWidth + 2 || r.left < -2); }).slice(0, 3).map((x) => `${x.tagName}.${String(x.className).slice(0, 40)}`); return { z, large: document.documentElement.scrollWidth, vue: window.innerWidth, dehors }; });
    ok(m.dehors.length === 0, `${nom} ${w}×${h} ${e} : éléments hors de l'écran : ${m.dehors.join(" ; ")}`);
    if (CAPTURES && ["/carte/alessia/", "/activite/alessia/tracer-2/", "/jeux/alessia/coloriage/", "/lecon/alessia/alphabet-1/", "/activite/alessia/dialogue-magasin/", "/"].includes(e)) await q.screenshot({ path: `${CAPTURES}/ecran-${nom}-${e.split("/").filter(Boolean).slice(-1)[0] ?? "accueil"}.png` });
  }
  await q.context().close();
}

await b.close();
if (erreurs.length) throw new Error("Erreurs JavaScript :\n" + [...new Set(erreurs)].slice(0, 12).join("\n"));
console.log("OK", n, "· aucune erreur JavaScript");
