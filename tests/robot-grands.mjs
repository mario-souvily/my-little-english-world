/**
 * robot-grands.mjs — Robot de MY ENGLISH WORLD, l'appli des 9-15 ans (ADR-039).
 * Lancer : `npm run build:grands && npx serve@14 out -l 4173 &` puis `node tests/robot-grands.mjs`.
 * Vérifie : inscription (prénom, tranche d'âge), aucune trace de l'appli des petits ni de la famille de Mario,
 * tableau des paliers et cadenas, une leçon de chaque section (vocabulaire, grammaire, écoute, lecture, parler),
 * voix enregistrées, bilan raté puis réussi qui ouvre le palier 2, points, badges, réglages du parent, espagnol,
 * effacement de toutes les données,
 * sauvegarde, aucun débordement sur 7 tailles d'écran, aucune erreur JavaScript, aucune requête vers l'extérieur.
 */
import { FAUSSE_VOIX, VOIX } from "./outils-robot.mjs";
const { chromium } = await import(process.env.PLAYWRIGHT ?? "playwright-core");
const BASE = process.env.BASE ?? "http://localhost:4173";
const CAPTURES = process.env.CAPTURES;
let n = 0;
const ok = (c, m) => { if (!c) throw new Error("ÉCHEC : " + m); n++; };
const b = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox", "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
const ctx = await b.newContext({ viewport: { width: 390, height: 800 }, permissions: ["microphone"] });
const p = await ctx.newPage();
const erreurs = [];
const dehors = [];
p.on("pageerror", (e) => erreurs.push(e.message));
p.on("request", (r) => { if (!r.url().startsWith(BASE) && !r.url().startsWith("data:") && !r.url().startsWith("blob:")) dehors.push(r.url()); });
await p.addInitScript(FAUSSE_VOIX, VOIX);
const photo = async (nom) => { if (CAPTURES) await p.screenshot({ path: `${CAPTURES}/g-${nom}.png` }); };
const dit = () => p.evaluate(() => window.__dit);
const etoiles = async (id) => (JSON.parse(await p.evaluate(() => localStorage.getItem("mlew.progres.enfant1")) ?? "{}").lecons ?? {})[id] ?? 0;
const pause = (ms) => p.waitForTimeout(ms);
/** Touche la bonne réponse (juste = true) ou la première mauvaise, en comparant le texte EXACT (« like » ≠ « likes »). */
async function repondre(bonne, juste) {
  const boutons = p.locator("[data-reponse]");
  for (let k = 0; k < (await boutons.count()); k++) if (((await boutons.nth(k).getAttribute("data-reponse")) === bonne) === juste) return boutons.nth(k).click();
  throw new Error("réponse introuvable : " + bonne);
}

// --- Inscription ---
await p.goto(`${BASE}/`);
await p.waitForSelector("[data-accueil-grands]");
await p.waitForSelector("[data-inscription]");
const accueil = await p.content();
ok(accueil.includes("My English World") && !accueil.includes("Little") && !/Alessia|El[ée]anor/.test(accueil), "accueil de My English World, sans trace de l'appli des petits");
ok(await p.getByRole("button", { name: "Let's go!" }).isDisabled(), "bouton grisé sans prénom");
await p.locator("[data-inscription] input").fill("  Tom  ");
await p.locator('[data-tranche="12-15"]').click();
await photo("inscription");
await p.getByRole("button", { name: "Let's go!" }).click();
await p.waitForURL("**/g/enfant1/");
await p.waitForSelector("[data-hub]");
const reglages = JSON.parse(await p.evaluate(() => localStorage.getItem("mlew.reglages.enfant1")));
ok(reglages.tranche === "12-15", "tranche d'âge enregistrée");
ok((await p.locator('[data-palier="1"][data-ouvert="1"]').count()) === 1 && (await p.locator('[data-palier="2"][data-ouvert="0"]').count()) === 1, "palier 1 ouvert, palier 2 fermé par un cadenas");
ok((await p.locator('[data-palier][data-ouvert="0"]').count()) === 5 && (await p.locator('[data-palier="6"]').innerText()).includes("palier 5"), "paliers 2 à 6 fermés par un cadenas, avec la marche à suivre");
ok((await p.locator('[data-etape="p2-v-matieres"]').count()) === 0, "aucune leçon du palier 2 accessible");
await photo("hub");

// --- Vocabulaire (palier 1) ---
const premiere = await p.locator('[data-palier="1"] [data-section="v"] [data-etape]').first().getAttribute("data-etape");
ok(premiere === "p1-v-politesse-1", "première leçon de vocabulaire : " + premiere);
await p.goto(`${BASE}/g/enfant1/${premiere}/`);
await p.waitForSelector('[data-vocab="cartes"]');
await pause(600);
const premierMot = await p.locator("[data-vocab]").getAttribute("data-mot");
ok((await dit()).includes(premierMot), "le mot est dit avec la voix enregistrée : " + premierMot);
ok((await p.evaluate(() => window.__joue)).some((s) => s.includes("/voix/")), "fichier de voix joué");
await photo("vocab-carte");
for (let i = 0; i < 12 && (await p.locator('[data-vocab="cartes"]').count()); i++) await p.locator("[data-suite]").click();
await p.waitForSelector('[data-vocab="quiz"]');
ok((await p.locator("[data-reponse]").count()) === 4, "12-15 ans : 4 réponses au choix");
await photo("vocab-quiz");
// une erreur à la première question, puis tout juste
let erreurFaite = false;
for (let i = 0; i < 12 && !(await p.locator("[data-fin]").count()); i++) {
  const bonne = await p.locator("[data-choix-bonne]").getAttribute("data-choix-bonne");
  if (!erreurFaite) { await repondre(bonne, false); erreurFaite = true; }
  await repondre(bonne, true);
  await pause(1300);
}
await p.waitForSelector("[data-fin]");
ok((await etoiles(premiere)) === 2, "vocabulaire : 2 étoiles avec une erreur : " + (await etoiles(premiere)));
await photo("fin");
ok((await p.locator("[data-continuer]").getAttribute("href")).includes("/g/enfant1/p1-v-"), "le bouton Next mène à la leçon suivante de la section");
ok((await p.locator('[data-nouveau-badge="premier-pas"]').count()) === 1, "premier badge annoncé à la fin de la première leçon");

// --- Grammaire (palier 1) ---
await p.goto(`${BASE}/g/enfant1/p1-g-pluriel/`);
await p.waitForSelector('[data-grammaire-g="regle"]');
ok((await p.locator("[data-grammaire-g]").innerText()).includes("La règle"), "la règle est affichée dans la langue de la famille");
await photo("grammaire-regle");
await p.locator("[data-suite]").click();
for (let i = 0; i < 20 && !(await p.locator("[data-fin]").count()); i++) {
  await p.waitForSelector("[data-choix-bonne]");
  const bonne = await p.locator("[data-choix-bonne]").getAttribute("data-choix-bonne");
  if (i === 0) await photo("grammaire-trou");
  await repondre(bonne, true);
  await pause(2600);
}
ok((await etoiles("p1-g-pluriel")) === 3, "grammaire sans erreur : 3 étoiles");

// --- Écoute (dialogue du palier 2, ouvert par le parent) ---
await p.goto(`${BASE}/g/reglages/`);
await p.waitForSelector("[data-reglages-grands]");
await p.locator('[data-tout-ouvert="enfant1"]').check();
await photo("reglages");
await p.goto(`${BASE}/g/enfant1/`);
await p.waitForSelector('[data-palier="2"][data-ouvert="1"]');
ok((await p.locator('[data-etape="p2-v-matieres"]').count()) === 1, "tout ouvert : le palier 2 est accessible");
await p.goto(`${BASE}/g/enfant1/p2-e-college/`);
await p.waitForSelector("[data-ecoute]");
await pause(500);
ok((await p.locator("[data-ecoute]").innerText()).includes("• • •") && !(await p.locator("[data-ecoute]").innerText()).includes("favourite subject"), "12-15 ans : le texte est caché, on écoute d'abord");
ok((await dit()).includes("What's your favourite subject?"), "la première réplique est dite");
await p.locator("[data-texte]").click();
ok((await p.locator("[data-ecoute]").innerText()).includes("What's your favourite subject?"), "le texte s'affiche à la demande");
for (let i = 0; i < 10 && (await p.locator("[data-ecoute]").count()); i++) { await pause(500); if (i === 3) await photo("ecoute"); await p.locator("[data-suite]").click(); }
for (let i = 0; i < 4 && !(await p.locator("[data-fin]").count()); i++) {
  await p.waitForSelector(`[data-ecoute-question="${i}"]`);
  if (i === 0) await photo("ecoute-question");
  await repondre(await p.locator("[data-choix-bonne]").getAttribute("data-choix-bonne"), true);
  await pause(1700);
}
await p.waitForSelector("[data-fin]", { timeout: 15000 });
ok((await etoiles("p2-e-college")) === 3, "écoute : dialogue terminé, 3 étoiles");
ok((await dit()).includes("I love art. I don't like maths.") && (await dit()).includes("When is the English lesson?"), "les répliques et les questions sont dites");

// --- Paliers 3 et 4 (ouverts par le parent) : une règle avec un trou de deux mots, et un bilan ---
await p.goto(`${BASE}/g/enfant1/p4-g-going-to/`);
await p.waitForSelector('[data-grammaire-g="regle"]');
await p.locator("[data-suite]").click();
for (let i = 0; i < 20 && !(await p.locator("[data-fin]").count()); i++) {
  await p.waitForSelector("[data-choix-bonne]");
  const bonne = await p.locator("[data-choix-bonne]").getAttribute("data-choix-bonne");
  if (bonne === "going to") { ok((await p.locator("[data-phrase]").innerText()).replace(/\s+/g, " ").includes("is … buy") || (await p.locator("[data-phrase]").innerText()).includes("…"), "trou de deux mots affiché"); await photo("going-to"); }
  await repondre(bonne, true);
  await pause(2600);
}
ok((await etoiles("p4-g-going-to")) === 3, "palier 4 : grammaire « going to » terminée");
await p.goto(`${BASE}/g/enfant1/p3-v-verbes-1/`);
await p.waitForSelector('[data-vocab="cartes"]');
await pause(500);
ok((await dit()).includes("went"), "palier 3 : verbe irrégulier dit avec la voix enregistrée");
await photo("verbes");

// --- Une leçon ajoutée le 28/12 au soir : le « 's » (trou avec apostrophe) ---
await p.goto(`${BASE}/g/enfant1/p3-g-a-qui/`);
await p.waitForSelector('[data-grammaire-g="regle"]');
await p.locator("[data-suite]").click();
for (let i = 0; i < 20 && !(await p.locator("[data-fin]").count()); i++) {
  await p.waitForSelector("[data-choix-bonne]");
  if (i === 0) await photo("apostrophe");
  await repondre(await p.locator("[data-choix-bonne]").getAttribute("data-choix-bonne"), true);
  await pause(2600);
}
ok((await etoiles("p3-g-a-qui")) === 3, "palier 3 : leçon « Tom's bike » terminée");

// --- Lecture ---
await p.goto(`${BASE}/g/enfant1/p2-l-journee/`);
await p.waitForSelector('[data-lecture="texte"]');
ok(!(await p.locator("[data-lecture]").innerText()).includes("Je m'appelle Emma"), "traduction cachée au départ");
await p.locator("[data-traduction]").click();
ok((await p.locator("[data-lecture]").innerText()).includes("Je m'appelle Emma"), "traduction affichée à la demande");
await p.getByText("School starts at eight o'clock.").click();
await pause(200);
ok((await dit()).includes("School starts at eight o'clock."), "une phrase touchée est dite");
await photo("lecture");
await p.locator("[data-suite]").click();
for (let i = 0; i < 5 && !(await p.locator("[data-fin]").count()); i++) {
  await p.waitForSelector("[data-choix-bonne]");
  if (i === 0) await photo("lecture-question");
  await repondre(await p.locator("[data-choix-bonne]").getAttribute("data-choix-bonne"), true);
  await pause(1200);
}
ok((await etoiles("p2-l-journee")) === 3, "lecture : 3 étoiles");

// --- Parler ---
await p.goto(`${BASE}/g/enfant1/p2-s-moi/`);
await p.waitForSelector("[data-parler]");
ok((await p.locator("[data-micro]").count()) === 1, "bouton micro présent");
await photo("parler");
for (let i = 0; i < 8 && !(await p.locator("[data-fin]").count()); i++) await p.locator("[data-suite]").click();
ok((await etoiles("p2-s-moi")) === 3, "parler : terminé");

// --- Bilan : raté, puis réussi ---
await p.goto(`${BASE}/g/reglages/`);
await p.locator('[data-tout-ouvert="enfant1"]').uncheck();
await p.goto(`${BASE}/g/enfant1/`);
await p.waitForSelector('[data-palier="2"][data-ouvert="0"]');
await p.goto(`${BASE}/g/enfant1/p1-bilan/`);
await p.waitForSelector("[data-bilan]");
await photo("bilan");
for (let i = 0; i < 25; i++) { // 25 questions depuis ADR-041
  await p.waitForSelector(`[data-bilan="${i}"]`);
  const bonne = await p.locator("[data-bilan]").getAttribute("data-bonne");
  await repondre(bonne, false); // toujours faux
  await pause(1650);
}
await p.waitForSelector('[data-fin="0"]');
ok((await etoiles("p1-bilan")) === 0, "bilan raté : rien n'est enregistré");
await photo("bilan-rate");
await p.locator("[data-rejouer]").click();
for (let i = 0; i < 25; i++) { // 25 questions depuis ADR-041
  await p.waitForSelector(`[data-bilan="${i}"]`);
  const bonne = await p.locator("[data-bilan]").getAttribute("data-bonne");
  await repondre(bonne, true);
  await pause(1650);
}
await p.waitForSelector("[data-fin]");
ok((await etoiles("p1-bilan")) === 3, "bilan réussi sans faute : 3 étoiles");
ok((await p.locator('[data-nouveau-badge="palier-1"]').count()) === 1 && (await p.locator('[data-nouveau-badge="sans-faute"]').count()) === 1, "badges du bilan annoncés (palier réussi, sans faute)");
await photo("bilan-reussi");
await p.goto(`${BASE}/g/enfant1/`);
await p.waitForSelector('[data-palier="2"][data-ouvert="1"]');
ok(Number(await p.locator("[data-points]").getAttribute("data-points")) === (2 + 3 + 3 + 3 + 3 + 3 + 3 + 3) * 10, "points : 10 par étoile : " + (await p.locator("[data-points]").getAttribute("data-points")));
ok(Number(await p.locator("[data-badges]").getAttribute("data-badges")) === 3, "trois badges gagnés : " + (await p.locator("[data-badges]").getAttribute("data-badges")));
await p.locator("[data-badges] summary").click();
ok((await p.locator('[data-badge="palier-1"][data-gagne="1"]').count()) === 1 && (await p.locator('[data-badge="mots-1000"][data-gagne="0"]').count()) === 1, "liste des badges : gagnés et à gagner");
await photo("badges");
await p.locator("[data-badges] summary").click();
await photo("hub-palier2");

// --- Entraînement libre (ADR-041) : des questions sur ce qui est déjà fait, sans toucher au parcours ---
const lire1 = async () => JSON.parse(await p.evaluate(() => localStorage.getItem("mlew.progres.enfant1")));
const avantEntrainement = await lire1();
ok((await p.locator('[data-vers="training"]').count()) === 1 && (await p.locator('[data-vers="memo"]').count()) === 1, "tableau : boutons Training et Memo");
await p.locator('[data-vers="training"]').click();
await p.waitForSelector('[data-entrainement-grands="menu"]');
ok(!(await p.locator('[data-quoi="v"]').isDisabled()) && !(await p.locator('[data-quoi="g"]').isDisabled()) && !(await p.locator('[data-quoi="mix"]').isDisabled()), "entraînement : vocabulaire, grammaire et mix ouverts");
await photo("entrainement");
await p.locator('[data-quoi="mix"]').click();
const clesVues = [];
for (let i = 0; i < 10; i++) {
  await p.waitForSelector(`[data-bilan="${i}"]`);
  const bonne = await p.locator("[data-bilan]").getAttribute("data-bonne");
  ok((await p.locator("[data-reponse]").count()) >= 2, "des réponses au choix");
  clesVues.push(bonne);
  await repondre(bonne, i >= 2); // deux fautes, puis tout juste
  if (i === 0) await photo("entrainement-question");
  await pause(1650);
}
await p.waitForSelector('[data-fin-entrainement="8/10"]');
const apresEntrainement = await lire1();
ok(JSON.stringify(apresEntrainement.lecons) === JSON.stringify(avantEntrainement.lecons), "entraînement : aucune étoile, aucun point, aucune étape changée");
ok(Object.values(apresEntrainement.mots).filter((m) => m.ko > 0).length >= Object.values(avantEntrainement.mots).filter((m) => m.ko > 0).length + 1, "entraînement : les fautes sont notées pour revenir en premier");
await photo("entrainement-fin");
await p.locator("[data-rejouer]").click();
await p.waitForSelector('[data-bilan="0"]');
await p.locator('button[aria-label="Retour"]').click();
await p.waitForSelector('[data-entrainement-grands="menu"]');

// --- Mémo (ADR-041) : règles, conjugaisons et mots déjà vus, recherche ---
const reglesFaites = Object.keys(apresEntrainement.lecons).filter((k) => /^p\d-g-/.test(k)).length;
await p.goto(`${BASE}/g/enfant1/memo/`);
await p.waitForSelector("[data-memo-grands]");
ok(Number(await p.locator("[data-memo-grands]").getAttribute("data-regles")) === reglesFaites && reglesFaites >= 1 && (await p.locator("[data-regle]").count()) === reglesFaites, `mémo : les ${reglesFaites} règles des leçons faites, pas les autres`);
ok((await p.locator("[data-regle] [data-exemple]").count()) === reglesFaites * 2, "mémo : deux exemples par règle");
await photo("memo-regles");
ok((await p.locator('[data-tableau="irreguliers"]').count()) === 0, "les verbes irréguliers ne sont pas montrés avant leur leçon");
await p.evaluate(() => { const c = "mlew.progres.enfant1"; const x = JSON.parse(localStorage.getItem(c)); x.lecons["p3-g-irreguliers"] = 1; x.lecons["p1-g-etre"] = x.lecons["p1-g-etre"] || 1; localStorage.setItem(c, JSON.stringify(x)); });
await p.reload(); await p.waitForSelector("[data-memo-grands]");
await p.locator('[data-onglet="conjugaisons"]').click();
ok((await p.locator('[data-tableau="irreguliers"] [data-ligne]').count()) === 40 && (await p.locator('[data-tableau="be-present"] [data-ligne="she is"]').count()) === 1 && (await p.locator('[data-tableau="will"]').count()) === 0, "mémo : les tableaux dont la leçon est faite");
await photo("memo-conjugaisons");
await p.evaluate(() => { window.__joue.length = 0; });
await p.locator('[data-ligne="go, went, gone"]').click();
await p.waitForFunction(() => window.__joue.some((f) => f.includes("/voix/")), null, { timeout: 4000 });
await p.locator('[data-onglet="mots"]').click();
ok(Number(await p.locator("[data-liste-mots]").getAttribute("data-liste-mots")) === Number(await p.locator("[data-memo-grands]").getAttribute("data-mots")) && (await p.locator("[data-mot]").count()) > 3, "mémo : la liste des mots vus");
await p.locator("[data-recherche]").fill("WENT");
ok((await p.locator("[data-ligne]").count()) === 1 && (await p.locator('[data-ligne="go, went, gone"]').count()) === 1 && (await p.locator("[data-onglet]").count()) === 0, "recherche « WENT » : go, went, gone");
await photo("memo-recherche");
await p.locator("[data-recherche]").fill("bonjour");
ok((await p.locator('[data-mot="Hello!"]').count()) === 1, "recherche dans la langue de la famille : « bonjour » trouve Hello!");
await p.locator("[data-recherche]").fill("qwxz");
ok((await p.locator("[data-rien]").count()) === 1, "recherche sans résultat : c'est dit");
await p.evaluate(() => { const c = "mlew.progres.enfant1"; const x = JSON.parse(localStorage.getItem(c)); delete x.lecons["p3-g-irreguliers"]; localStorage.setItem(c, JSON.stringify(x)); });

// --- Espagnol ---
await p.goto(`${BASE}/`);
await p.waitForSelector("[data-profil]");
await p.locator('[data-langue="es"]').click();
await p.getByText("Ajustes y padres").waitFor();
await p.goto(`${BASE}/g/enfant1/p2-g-negation/`);
await p.waitForSelector('[data-grammaire-g="regle"]');
ok((await p.locator("[data-grammaire-g]").innerText()).includes("La regla") && (await p.locator("[data-grammaire-g]").innerText()).includes("No me gusta el tenis"), "règle et traductions en espagnol");
await photo("espagnol");
await p.goto(`${BASE}/`);
await p.locator('[data-langue="fr"]').click();

// --- Sauvegarde, pages légales, deuxième joueur ---
await p.goto(`${BASE}/g/reglages/`);
await p.locator("[data-creer-code]").click();
await p.waitForSelector("[data-code]");
ok((await p.locator("[data-code]").inputValue()).startsWith("MLEW"), "code de sauvegarde créé");
await p.goto(`${BASE}/confidentialite/`);
ok((await p.content()).includes("My English World") && (await p.content()).includes("9 à 15 ans"), "politique de confidentialité au nom de l'appli");
await p.getByRole("link", { name: /Retour/ }).first().click();
await p.waitForSelector("[data-reglages-grands]");
ok(true, "la page légale revient aux réglages de My English World");
await p.goto(`${BASE}/`);
await p.locator("[data-ajouter]").click();
await p.locator("[data-inscription] input").fill("Lina");
await p.getByRole("button", { name: "Let's go!" }).click();
await p.waitForURL("**/g/enfant2/");
await p.goto(`${BASE}/g/enfant2/${premiere}/`);
await p.waitForSelector('[data-vocab="cartes"]');
for (let i = 0; i < 12 && (await p.locator('[data-vocab="cartes"]').count()); i++) await p.locator("[data-suite]").click();
ok((await p.locator("[data-reponse]").count()) === 3, "9-11 ans : 3 réponses au choix");

// --- Les écrans des petits n'existent pas dans cette appli ---
for (const adresse of ["/carte/enfant1/", "/lecon/enfant1/animaux-1/", "/parents/", "/jeux/enfant1/"]) {
  const r = await p.goto(`${BASE}${adresse}`);
  ok(r.status() === 404, `${adresse} n'existe pas dans My English World`);
}

// --- Aucun débordement, sur 7 tailles d'écran ---
const TAILLES = [[320, 568], [360, 740], [390, 844], [600, 960], [800, 1280], [1280, 800], [1024, 600]];
const ECRANS = ["/", "/g/enfant1/", "/g/enfant1/p3-g-irreguliers/", "/g/enfant1/p3-l-camping/", "/g/enfant1/p4-e-chemin/", "/g/enfant1/p4-v-comparer/", "/g/enfant1/p4-g-have-to/", "/g/enfant1/p5-g-to-ou-ing/", "/g/enfant1/p2-v-heure/", "/g/enfant1/p4-g-frequence/", "/g/enfant1/p6-l-panne/", "/g/enfant1/p6-l-benevole/", "/g/enfant1/p6-e-bruit/", "/g/enfant1/p6-v-verbes-a-particule/", "/g/enfant1/p1-e-bonjour/", "/g/enfant1/p1-v-corps-1/", "/g/enfant1/p2-g-possessifs/", "/g/enfant1/p2-l-ville/", "/g/enfant1/p2-s-questions/", "/g/enfant1/p2-e-ville/", "/g/enfant1/p2-bilan/", "/g/reglages/"];
for (const [l, h] of TAILLES) {
  await p.setViewportSize({ width: l, height: h });
  for (const e of ECRANS) {
    // Un second essai : sur 13 écrans × 7 tailles, le petit serveur de test coupe parfois une connexion (vu le 28/12/2026).
    await p.goto(`${BASE}${e}`).catch(() => p.goto(`${BASE}${e}`));
    await p.waitForSelector("main");
    await pause(250);
    const deborde = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(deborde <= 1, `${e} déborde de ${deborde} px en ${l}×${h}`);
    if (CAPTURES && e === "/g/enfant1/" && (l === 320 || l === 800)) await p.screenshot({ path: `${CAPTURES}/g-hub-${l}.png` });
  }
}
// --- Effacer toutes les données (droit à l'effacement) ---
await p.setViewportSize({ width: 390, height: 800 });
await p.goto(`${BASE}/g/reglages/`);
await p.locator("[data-effacer-demande]").click();
await photo("effacer");
await p.locator("[data-effacer-oui]").click();
await p.waitForSelector("[data-inscription]");
ok((await p.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("mlew.")).length)) === 0, "toutes les données sont effacées, retour à l'inscription");

ok(erreurs.length === 0, "erreurs JavaScript : " + erreurs.join(" | "));
ok(dehors.length === 0, "requêtes vers l'extérieur : " + dehors.join(" | "));
await b.close();
console.log("OK", n, "· aucune erreur JavaScript, aucune requête extérieure");
