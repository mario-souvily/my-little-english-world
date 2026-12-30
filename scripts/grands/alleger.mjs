// alleger.mjs — Après le build de MY ENGLISH WORLD (npm run build:grands), retire du dossier `out` tout ce qui
// appartient à l'appli des petits (ses écrans, ses chansons, le fichier du widget), puis vérifie que le résultat
// est propre : aucun prénom de la famille de Mario, aucune adresse de serveur, aucune clé (ADR-039).
// POURQUOI : les deux applis sortent du même projet Next ; sans ce ménage, l'APK des grands embarquerait
// les écrans des 3-8 ans (inutiles, 35 Mo de plus, et atteignables par une adresse).
// NE RETIRE PAS `images` ni `voix` : le palier 1 reprend les mots, les images et les voix de l'appli des petits.
import { existsSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const out = join(dirname(fileURLToPath(import.meta.url)), "../../out");
if (!existsSync(join(out, "g"))) throw new Error("out/g absent : lance d'abord le build avec NEXT_PUBLIC_APPLI=grands");
const A_RETIRER = ["activite", "album", "carte", "chasse", "compagnon", "defis", "diplome", "duo", "enfant", "histoires", "imprimer", "jeux", "lecon", "maison", "mesmots", "parents", "revision", "tutoriel", "voiture", "audio", "mot-du-jour.json", "images/maison", "bilan", "memo"]; // images/maison : les dessins de la maison du compagnon (ADR-040), que seule l'appli des petits montre ; bilan, memo : bilan de niveau et mémo des PETITS (ADR-041 ; ceux des grands sont sous /g/)
for (const nom of A_RETIRER) rmSync(join(out, nom), { recursive: true, force: true });
// Tout dossier d'écran inconnu = un nouvel écran des petits oublié dans la liste ci-dessus : on s'arrête.
const GARDES = new Set(["g", "confidentialite", "credits", "_next", "_not-found", "404", "images", "voix"]);
const inconnus = readdirSync(out).filter((f) => statSync(join(out, f)).isDirectory() && !GARDES.has(f));
if (inconnus.length) throw new Error(`Dossiers inattendus dans out (ajoute-les à A_RETIRER ou à GARDES) : ${inconnus.join(", ")}`);

const INTERDITS = /Alessia|El[ée]anor|\/g\/alessia|supabase\.co|api\.github\.com|github_pat_|sb_publishable_/;
const fautifs = [];
const parcourir = (rep) => { for (const f of readdirSync(rep)) { const c = join(rep, f); if (statSync(c).isDirectory()) parcourir(c); else if (/\.(html|js|txt|json|css)$/.test(f) && INTERDITS.test(readFileSync(c, "utf8"))) fautifs.push(c.slice(out.length + 1)); } };
parcourir(out);
if (fautifs.length) throw new Error(`My English World contient un prénom, une adresse de serveur ou une clé :\n${fautifs.slice(0, 10).join("\n")}`);
if (!readFileSync(join(out, "index.html"), "utf8").includes("My English World")) throw new Error("L'accueil n'est pas celui de My English World");
console.log("out allégé et vérifié pour My English World");
