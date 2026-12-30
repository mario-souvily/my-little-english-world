// textes.ts — Liste TOUS les textes anglais que l'appli dit, pour les enregistrer (scripts/voix/generer_voix.py).
//   npx tsx scripts/voix/textes.ts > /tmp/textes-voix.json
// Sortie : [{ texte, voix: "f" | "m", sorte: "mot" | "phrase" | "histoire" }] ; « m » = voix de Max (dialogues).
// SOURCES : le vocabulaire (niveaux 1 et 2, saisons), les titres, les consignes, les dialogues, les lettres et
// chiffres, les histoires, les jeux (Simon, coloriage), la maison du compagnon (recompenses.ts), les phrases écrites
// en dur dans les composants,
// et tout le contenu de My English World (src/grands/contenu.ts).
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { DIALOGUES } from "../../src/contenus/dialogues";
import { ILES_GRAMMAIRE } from "../../src/contenus/grammaire";
import { HISTOIRES_SIMPLES } from "../../src/contenus/histoires-simples";
import { COLORIAGES, ORDRES, PHRASES_APPLI, consigneZone, simonDit } from "../../src/contenus/jeux-plus";
import { GROUPES, NIVEAUX } from "../../src/contenus/parcours";
import { ILES } from "../../src/contenus/vocabulaire";
import { PALIERS } from "../../src/grands/contenu";
import { CONSIGNES } from "../../src/metier/consignes";
import { TABLEAUX } from "../../src/contenus/conjugaisons";
import { AGES, AMIS, CADEAUX, MAISONS, PELAGES, PIECES } from "../../src/metier/recompenses";

/** `grands` : le texte ne sert qu'à My English World (scripts/alleger-petits.mjs retire sa voix de l'appli des petits). */
export type Entree = { texte: string; voix: "f" | "m"; sorte: "mot" | "phrase" | "histoire"; grands?: true };
/** La liste complète (aussi utilisée par tests/recompenses.test.ts pour vérifier que rien ne manque). */
export function textesAEnregistrer(): Entree[] {
const vus = new Set<string>();
const liste: Entree[] = [];
/** Vrai pendant qu'on parcourt le contenu de My English World : ces textes sont marqués « grands »… */
let pourLesGrands = false;
const parCle = new Map<string, Entree>();
function ajouter(texte: string, voix: "f" | "m" = "f", sorte?: Entree["sorte"]) {
  const t = texte.trim();
  if (!t || /[{}$]/.test(t)) return;
  const deja = parCle.get(`${voix}|${t}`);
  // … sauf si l'appli des petits s'en sert aussi (avant ou après) : alors la voix reste dans les deux applis.
  if (deja) { if (!pourLesGrands) delete deja.grands; return; }
  vus.add(`${voix}|${t}`);
  const entree: Entree = { texte: t, voix, sorte: sorte ?? (t.split(/\s+/).length <= 2 ? "mot" : "phrase"), ...(pourLesGrands ? { grands: true as const } : {}) };
  parCle.set(`${voix}|${t}`, entree);
  liste.push(entree);
}
for (const ile of ILES) for (const l of ile.lecons) for (const m of l.mots) ajouter(m.en);
for (const g of GROUPES) ajouter(g.titreEn);
for (const n of NIVEAUX) ajouter(n.titreEn);
for (const c of Object.values(CONSIGNES)) ajouter(c.en);
for (const d of DIALOGUES) {
  ajouter(d.titreEn);
  for (const r of d.repliques) ajouter(r.en, r.qui === "max" ? "m" : "f");
  for (const q of d.questions) {
    ajouter(q.en, "m");
    for (const c of q.choix) ajouter(c.en);
  }
}
for (const l of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") ajouter(l, "f", "mot");
for (const h of HISTOIRES_SIMPLES) {
  ajouter(h.titreEn);
  for (const p of h.pages) {
    for (const [t, langue] of p.morceaux) if (langue === "en") ajouter(t, "f", "histoire");
    if (p.dire) ajouter(p.dire);
  }
}
for (const g of ILES_GRAMMAIRE) for (const l of g.lecons) for (const e of l) { ajouter(e.phrase, "f", "phrase"); for (const m of [e.trou, ...e.faux]) ajouter(m, "f", "mot"); }
for (const o of ORDRES) { ajouter(o.en); ajouter(simonDit(o)); }
for (const c of COLORIAGES) { ajouter(c.titreEn); for (const z of c.zones) ajouter(consigneZone(z)); }
for (const p of PHRASES_APPLI) ajouter(p);
// La maison du compagnon (ADR-040) : chaque objet, pièce, pelage, ami, âge et maison dit son nom quand on le touche.
// Avant le 29/12/2026 ces mots n'étaient pas enregistrés : ils étaient lus par la voix de synthèse du téléphone.
for (const x of [...CADEAUX, ...PIECES, ...PELAGES, ...AMIS, ...AGES, ...MAISONS]) ajouter(x.en);
ajouter("an egg");
// Mémo (ADR-041) : les lignes des tableaux de conjugaison que l'appli des petits peut montrer (niveau 5).
for (const t of TABLEAUX.filter((x) => x.petits)) for (const l of t.lignes) ajouter(l.en, "f", "phrase");
// My English World (9-15 ans, src/grands) : mots, phrases à trou, textes, phrases à répéter, dialogues.
pourLesGrands = true;
for (const palier of PALIERS) for (const e of palier.etapes) {
  for (const m of e.mots ?? []) ajouter(m.en);
  for (const t of e.trous ?? []) ajouter(t.phrase, "f", "phrase");
  for (const p of e.texte ?? []) ajouter(p.en, "f", "histoire");
  for (const p of e.phrases ?? []) ajouter(p.en);
  if (e.dialogue) {
    for (const r of e.dialogue.repliques) ajouter(r.en, r.qui === "max" ? "m" : "f");
    for (const q of e.dialogue.questions) { ajouter(q.en, "m"); for (const c of q.choix) ajouter(c.en); }
  }
}
// Mémo de My English World (ADR-041) : tous les tableaux de conjugaison (ceux des petits gardent leur voix chez eux).
for (const t of TABLEAUX) for (const l of t.lignes) ajouter(l.en, "f", "phrase");
pourLesGrands = false;
// Phrases écrites en dur dans les composants : ["…", "en"], dire("…"), voixEn: "…", titre anglais des jeux.
const fichiers = (rep: string): string[] => readdirSync(rep).flatMap((f) => { const c = join(rep, f); return statSync(c).isDirectory() ? fichiers(c) : /\.tsx?$/.test(f) ? [c] : []; });
for (const f of fichiers(join(__dirname, "../../src"))) {
  const s = readFileSync(f, "utf8");
  for (const m of s.matchAll(/\["([^"\n]+)", "en"(?:, "m")?\]/g)) ajouter(m[1]);
  for (const m of s.matchAll(/\bdire\("([^"\n]+)"\)/g)) ajouter(m[1]);
  for (const m of s.matchAll(/voixEn: "([^"\n]+)"/g)) ajouter(m[1]);
}
return liste;
}
// Lancé directement (npx tsx scripts/voix/textes.ts) : écrit la liste en JSON.
if (require.main === module) console.log(JSON.stringify(textesAEnregistrer()));
