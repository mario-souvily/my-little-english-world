/**
 * Tests sans navigateur du parcours complet (npx tsx tests/parcours.test.ts) — ADR-031 à ADR-036 :
 * contenus (espagnol, images), ordre et ouverture des niveaux, dialogues, histoires, jeux, sauvegarde, voix.
 * Affiche « OK n » ou lève une erreur. À lancer après toute modification d'un contenu.
 */
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { DIALOGUES } from "../src/contenus/dialogues";
import { ILES_GRAMMAIRE } from "../src/contenus/grammaire";
import { HISTOIRES } from "../src/contenus/histoires";
import { HISTOIRES_SIMPLES } from "../src/contenus/histoires-simples";
import { COULEURS_MOTS, imageDe } from "../src/contenus/images";
import { COLORIAGES, ORDRES, consigneZone } from "../src/contenus/jeux-plus";
import { ACTIVITES, GROUPES, NIVEAUX, QUESTIONS_BILAN, SEUIL_BILAN, avancementNiveau, bilanDisponible, bilanQuiOuvre, bilanReussi, estOuverte, etapeSuivante, idBilan, niveauOuvert, prochaineEtape, resteAvantBilan } from "../src/contenus/parcours";
import { ILES, LECONS, MOTS_NIVEAU_1, TOUS_LES_MOTS } from "../src/contenus/vocabulaire";
import { CONSIGNES } from "../src/metier/consignes";
import { FICHES, partieBingo, partiePuzzle, partieSimon } from "../src/metier/jeux";
import { traduire } from "../src/metier/langue";
import { ACCESSOIRES, AGES, AMIS, MAISONS, MEUBLES_PIECES, PELAGES, PIECES, TOUS_LES_MEUBLES } from "../src/metier/recompenses";
import { COULEURS } from "../src/metier/compagnons";
import { ES } from "../src/contenus/traductions-es";
import { signature } from "../src/metier/jeu";
import { adapterAuxPlaces } from "../src/metier/sauvegarde";
import { fichierVoix } from "../src/metier/voix";
import { textesAEnregistrer } from "../scripts/voix/textes";

let n = 0;
const ok = (c: unknown, m = "") => { assert.ok(c, m); n++; };
const public_ = (f: string) => new URL("../public/" + f, import.meta.url);
const existe = (en: string, cat: string) => ILES.some((i) => i.cle === cat && i.lecons.some((l) => l.mots.some((m) => m.en === en)));

// --- Contenus : chaque mot a sa traduction espagnole et une vraie image ---
ok(ILES.filter((i) => i.niveau === 1 && !i.bonus).length === 31 && ILES.filter((i) => i.niveau === 2).length === 8 && ILES.filter((i) => i.bonus).length === 4, "31 îles au niveau 1, 8 au niveau 2, 4 de saison");
ok(ILES.slice(0, 5).map((i) => i.cle).join() === "politesse,couleurs,chiffres,formes,alphabet", "ordre d'apprentissage : saluer, couleurs, chiffres, formes, alphabet");
ok(ILES.findIndex((i) => i.cle === "jours") < 10, "les jours de la semaine sont au début");
for (const ile of ILES) {
  ok(ile.titreEs && ile.titreEn && ile.lecons.length > 0, ile.cle);
  for (const l of ile.lecons) {
    ok(l.mots.length >= 2 && l.mots.length <= 4, `${l.id} : 2 à 4 mots`);
    for (const m of l.mots) {
      ok(m.es && m.fr, `traduction de ${m.en}`);
      let img = imageDe(m.en, m.cat);
      if (img.type === "lettre") img = img.exemple;
      ok(!(img.type === "emoji"), `${m.cat}|${m.en} doit avoir une image dessinée ou un fichier, pas un emoji du téléphone`);
      if (img.type === "fichier") ok(existsSync(public_(img.valeur.replace(/^.*\/images\//, "images/"))), `fichier image de ${m.en}`);
    }
  }
}
ok(new Set(LECONS.map((l) => l.id)).size === LECONS.length && new Set([...LECONS.map((l) => l.id), ...ACTIVITES.map((a) => a.id)]).size === LECONS.length + ACTIVITES.length, "identifiants uniques");
ok(MOTS_NIVEAU_1.length > 300 && TOUS_LES_MOTS.length === MOTS_NIVEAU_1.length + 62, `${MOTS_NIVEAU_1.length} mots au niveau 1, 62 phrases au niveau 2`);
for (const c of Object.values(CONSIGNES)) ok(c.fr && c.en && c.es, "consigne en trois langues");

// --- Parcours : ouverture des niveaux et des leçons ---
const vide = {};
ok(estOuverte("politesse-1", vide) && !estOuverte("politesse-2", vide) && !estOuverte("couleurs-1", vide), "au début : seule la première leçon est ouverte");
ok(prochaineEtape(vide)?.id === "politesse-1");
ok(!niveauOuvert(2, vide) && !niveauOuvert(3, vide) && !niveauOuvert(4, vide) && niveauOuvert(1, vide));
ok(estOuverte("halloween-1", vide) && estOuverte("noel-2", vide), "les îles de saison sont toujours ouvertes");
ok(!estOuverte("dialogue-bonjour", vide) && estOuverte("dialogue-bonjour", vide, true) && estOuverte("tracer-3", vide, true), "le parent peut tout ouvrir");
// Une leçon déjà faite reste ouverte même si une leçon nouvelle est passée devant elle (changement d'ordre du 26/12/2026).
const ancien = { "politesse-1": 3, "politesse-2": 2, "couleurs-1": 3, "couleurs-2": 3, "couleurs-3": 3, "chiffres-1": 3, "chiffres-2": 3, "chiffres-3": 3, "animaux-1": 2, "fruits-1": 1 };
ok(estOuverte("animaux-1", ancien) && estOuverte("fruits-1", ancien), "leçons déjà faites : toujours ouvertes");
ok(prochaineEtape(ancien)?.id === "formes-1", "une enfant qui a déjà joué est envoyée vers les nouvelles îles du début : " + prochaineEtape(ancien)?.id);
const n1 = GROUPES.filter((g) => g.niveau === 1 && !g.bonus).flatMap((g) => g.etapes);
const moitie = Object.fromEntries(n1.slice(0, Math.ceil(n1.length / 2)).map((e) => [e.id, 1]));
// Bilans de fin de niveau (ADR-041) : la moitié du niveau rend le bilan disponible ; c'est le bilan réussi qui ouvre la suite.
ok(!bilanDisponible(1, vide) && resteAvantBilan(1, vide) === Math.ceil(n1.length / 2) && bilanDisponible(1, vide, true), "bilan fermé au début (sauf si le parent a tout ouvert)");
ok(bilanDisponible(1, moitie) && resteAvantBilan(1, moitie) === 0 && !niveauOuvert(2, moitie), "moitié du niveau 1 : le bilan peut être passé, le niveau 2 reste fermé");
const avecBilan1 = { ...moitie, [idBilan(1)]: 1 };
ok(bilanReussi(1, avecBilan1) && niveauOuvert(2, avecBilan1) && !niveauOuvert(3, avecBilan1) && !niveauOuvert(5, avecBilan1), "bilan 1 réussi : le niveau 2 s'ouvre, pas les suivants");
ok(estOuverte(GROUPES.find((g) => g.niveau === 2)!.etapes[0].id, avecBilan1), "la première leçon du niveau 2 est ouverte");
const avecBilan2 = { ...avecBilan1, [idBilan(2)]: 2 };
ok(niveauOuvert(3, avecBilan2) && niveauOuvert(5, avecBilan2), "bilan 2 réussi : les niveaux 3 (parler) et 5 (grammaire) s'ouvrent");
ok([1, 2, 3, 4, 5].map(bilanQuiOuvre).join() === "0,1,2,0,2" && QUESTIONS_BILAN === 10 && SEUIL_BILAN === 7, "dix questions, sept pour réussir");
ok(niveauOuvert(2, { "couleur-nom-1": 1 }) && niveauOuvert(3, { "dialogue-bonjour": 2 }), "un niveau déjà commencé ne se referme jamais (enfants d'avant le 30/12/2026)");
ok(avancementNiveau(3, { "dialogue-bonjour": 2 }).faites === 1 && avancementNiveau(3, vide).total === DIALOGUES.length);
ok(niveauOuvert(4, moitie) === GROUPES.find((g) => g.cle === "alphabet")!.etapes.every((e) => moitie[e.id]), "le niveau 4 dépend de l'île ABC");
ok(niveauOuvert(4, Object.fromEntries(GROUPES.find((g) => g.cle === "alphabet")!.etapes.map((e) => [e.id, 1]))), "île ABC finie : le niveau 4 s'ouvre");
const tout = Object.fromEntries(GROUPES.flatMap((g) => g.etapes).map((e) => [e.id, 3]));
ok(prochaineEtape(tout) === null && NIVEAUX.every((x) => niveauOuvert(x.n, tout)));
ok(etapeSuivante("politesse-1")?.id === "politesse-2" && etapeSuivante("dialogue-bonjour")?.id === "dialogue-age" && etapeSuivante("dialogue-dodo")?.id === undefined && etapeSuivante("halloween-2") === undefined, "étape suivante dans le même niveau");
ok(GROUPES.filter((g) => g.niveau === 3).flatMap((g) => g.etapes).length === DIALOGUES.length && GROUPES.filter((g) => g.niveau === 4).length === 5);

// --- Niveaux 3 et 4 : contenus cohérents ---
for (const d of DIALOGUES) {
  ok(d.repliques.length >= 4 && d.repliques.length <= 7 && d.questions.length >= 2, d.id);
  for (const r of d.repliques) ok(r.en && r.fr && r.es);
  for (const q of d.questions) {
    ok(q.choix.length >= 2 && new Set(q.choix.map((c) => c.en)).size === q.choix.length, `${d.id} : réponses différentes`);
    if (q.montre) ok(existe(q.montre[0], q.montre[1]), `${d.id} : image ${q.montre[0]}`);
    for (const c of q.choix) if (c.image) ok(existe(c.image[0], c.image[1]), `${d.id} : image ${c.image[0]}`);
    // Deux réponses d'une même question n'ont jamais la même image (l'enfant qui ne lit pas doit les distinguer).
    const images = q.choix.filter((c) => c.image).map((c) => c.image!.join("|"));
    ok(new Set(images).size === images.length, `${d.id} : images différentes`);
  }
}
for (const a of ACTIVITES) {
  if (a.sorte === "dialogue") ok(a.dialogue);
  else if (a.sorte === "grammaire") ok(a.exercices && a.exercices.length >= 4, a.id);
  else if (a.sorte === "tracer") ok(a.lettres && a.lettres.length >= 4 && a.lettres.every((l) => l.length === 1));
  else {
    ok(a.mots && a.mots.length >= 4, a.id);
    if (a.sorte === "epeler" || a.sorte === "sons") for (const m of a.mots!) ok(/^[a-z]+$/.test(m.en), `${a.id} : « ${m.en} » sans espace ni majuscule`);
    if (a.sorte === "phrase") for (const m of a.mots!) ok(m.en.split(" ").length >= 2 && new Set(m.en.split(" ")).size === m.en.split(" ").length, `${a.id} : mots tous différents dans « ${m.en} »`);
    if (a.sorte === "lire") ok(new Set(a.mots!.map(signature)).size === a.mots!.length, `${a.id} : images différentes`);
  }
}

// --- Niveau 5 : grammaire sans règles (ADR-038) ---
ok(ILES_GRAMMAIRE.length === 8 && GROUPES.filter((g) => g.niveau === 5).length === 8 && NIVEAUX.length === 5, "8 îles de grammaire au niveau 5");
for (const g of ILES_GRAMMAIRE) {
  ok(g.titreEn && g.titreFr && g.titreEs && g.lecons.length >= 2, g.cle);
  for (const l of g.lecons) {
    ok(l.length >= 4 && l.length <= 6, `${g.cle} : 4 à 6 exercices par leçon`);
    ok(l[0].trou !== l[1].trou, `${g.cle} : les deux modèles montrent deux formes différentes`);
    for (const e of l) {
      ok(e.fr && e.es && e.faux.length >= 1 && !e.faux.includes(e.trou) && new Set(e.faux).size === e.faux.length, `${g.cle} : « ${e.phrase} »`);
      ok(fichierVoix(e.phrase) && [e.trou, ...e.faux].every((m) => fichierVoix(m)), `voix de « ${e.phrase} » et de ses mots`);
    }
  }
}
ok(!niveauOuvert(5, vide) && !niveauOuvert(5, Object.fromEntries(GROUPES.filter((g) => g.niveau === 2).flatMap((g) => g.etapes).slice(0, 8).map((e) => [e.id, 1]))) && niveauOuvert(5, { [idBilan(2)]: 1 }), "le niveau 5 s'ouvre avec le bilan du niveau 2 (ADR-041)");
ok(etapeSuivante("g-pluriel-1")?.id === "g-pluriel-2" && estOuverte("g-questions-2", vide, true));

// --- Histoires : les contes de 1900 sont partis, 15 histoires d'aujourd'hui + 5 personnalisées + 23 chansons ---
ok(HISTOIRES_SIMPLES.length === 15 && HISTOIRES.filter((h) => h.sorte === "histoire").length === 20 && HISTOIRES.filter((h) => h.sorte === "comptine").length === 23);
ok(!HISTOIRES.some((h) => h.sorte === "histoire" && h.audio), "plus aucun conte enregistré de 1900");
for (const h of HISTOIRES_SIMPLES) {
  ok(h.pages.length === 6 && !!h.pages[5].dire && h.titreEs, h.id);
  for (const p of h.pages) {
    ok(p.espagnol && p.francais && p.affiche.split(" ").length <= 12, `${h.id} : page courte et traduite (« ${p.affiche} »)`);
    for (const [mot, cat] of p.images) ok(cat && existe(mot, cat), `${h.id} : image ${mot}`);
  }
}

// --- Jeux ---
ok(ORDRES.length >= 12 && ORDRES.every((o) => o.en && o.fr && o.es && o.emoji));
ok(partieSimon(ORDRES, "petit").every((m) => m.simon) && partieSimon(ORDRES, "grand")[0].simon && partieSimon(ORDRES, "grand").length === 8, "Simon : pas de piège pour les petits, jamais au premier ordre");
for (const c of COLORIAGES) for (const z of c.zones) { ok(z.couleur in COULEURS_MOTS && z.formes.length > 0, `${c.id}/${z.id}`); ok(/^Colour the [a-z ]+ [a-z]+\.$/.test(consigneZone(z))); }
ok(COLORIAGES.every((c) => new Set(c.zones.map((z) => z.id)).size === c.zones.length && new Set(c.zones.map((z) => z.en)).size === c.zones.length), "zones distinctes dans chaque coloriage");
const quelques = LECONS.slice(0, 3).flatMap((l) => l.mots);
ok(partieBingo(quelques).length === 9 && new Set(partieBingo(quelques).map(signature)).size === 9, "bingo : 9 dessins différents");
ok(partiePuzzle(quelques).length === 3 && partiePuzzle(quelques).every((m) => imageDe(m.en, m.cat).type === "fichier"), "puzzle : 3 dessins découpables");

ok(COLORIAGES.length === 16 && new Set(COLORIAGES.map((c) => c.id)).size === 16, "16 coloriages");
for (const c of COLORIAGES) for (const d of c.decor ?? []) ok(c.zones.some((z) => z.id === d.apres), `${c.id} : le décor suit une zone qui existe`);
ok(!COLORIAGES.some((c) => c.zones.some((z) => z.couleur === "white")), "jamais de zone à colorier en blanc (on ne verrait pas la différence)");

// --- Espagnol : chaque texte passé à tr("…") et chaque nom de jeu, de cadeau ou d'âge a sa traduction ---
const sources = (rep: string): string[] => readdirSync(rep).flatMap((f) => { const c = `${rep}/${f}`; return statSync(c).isDirectory() ? sources(c) : /\.tsx?$/.test(f) ? [c] : []; });
let cles = 0;
for (const f of sources(new URL("../src", import.meta.url).pathname)) {
  if (/traductions-es\.ts$|useTr\.ts$/.test(f)) continue; // leurs commentaires montrent des exemples de tr("…")
  for (const m of readFileSync(f, "utf8").matchAll(/\btr\("((?:[^"\\]|\\.)+)"/g)) { const cle = JSON.parse(`"${m[1]}"`) as string; ok(ES[cle], `pas de traduction espagnole pour « ${cle} » (${f.split("/src/")[1]})`); cles++; }
}
ok(cles > 120, `${cles} textes traduits dans les écrans`);
for (const x of [...ACCESSOIRES, ...TOUS_LES_MEUBLES, ...MEUBLES_PIECES, ...PIECES, ...PELAGES, ...AMIS, ...MAISONS, ...AGES, ...COULEURS, { fr: "un œuf" }, ...Object.values(FICHES)]) ok(ES[x.fr], `pas de traduction espagnole pour « ${x.fr} »`);
ok(traduire("Il te manque {0} étoiles. Joue pour en gagner !", "es", 3) === "Te faltan 3 estrellas. ¡Juega para ganar más!" && traduire("Texte inconnu", "es") === "Texte inconnu" && traduire("Annuler", "fr") === "Annuler", "traduire : valeurs insérées, repli sur le français");

// --- Sauvegarde : un code de l'édition famille se range dans les places de l'édition publique ---
const inst = { version: 1 as const, enfants: { alessia: { compagnon: 1, progres: null, reglages: null }, eleanor: { compagnon: 2, progres: null, reglages: null } }, reglages: null, famille: { liste: [{ cle: "alessia", prenom: "A" }, { cle: "eleanor", prenom: "E" }], maj: 5 } };
const adapte = adapterAuxPlaces(inst, ["enfant1", "enfant2", "enfant3", "enfant4"]);
ok(Object.keys(adapte.enfants).join() === "enfant1,enfant2" && (adapte.famille as { liste: { cle: string; prenom: string }[] }).liste.map((p) => `${p.cle}=${p.prenom}`).join() === "enfant1=A,enfant2=E", "places adaptées");
ok(adapterAuxPlaces(inst, ["alessia", "eleanor", "enfant3", "enfant4"]) === inst, "même édition : rien ne change");

// --- Voix : chaque texte anglais dit par l'appli a son enregistrement ---
const textes = textesAEnregistrer();
ok(textes.length > 800, `${textes.length} textes`);
const manquants = textes.filter((t) => !fichierVoix(t.texte, "en", t.voix === "m" ? "m" : undefined) || !existsSync(public_(`voix/${fichierVoix(t.texte, "en", t.voix === "m" ? "m" : undefined)}.mp3`)));
ok(manquants.length === 0, `${manquants.length} textes sans enregistrement (relance scripts/voix) : ${manquants.slice(0, 8).map((t) => t.texte).join(" | ")}`);
for (const m of TOUS_LES_MOTS) ok(fichierVoix(m.en), `voix de ${m.en}`);
const rapport = JSON.parse(readFileSync(new URL("../scripts/voix/rapport.json", import.meta.url), "utf8")) as Record<string, unknown>;
ok(Object.keys(rapport).length <= textes.length * 0.08, `${Object.keys(rapport).length} enregistrements non reconnus par le contrôle automatique (8 % au plus)`);
console.log("OK", n);
