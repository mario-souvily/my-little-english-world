// preparer-android.mjs — Transforme le projet Android (celui de My Little English World) en projet de
// MY ENGLISH WORLD (9-15 ans), juste avant la compilation. Lancé UNIQUEMENT par le workflow apk.yml, sur la machine
// de build, après l'APK des petits (ADR-039). NE LE LANCE PAS sur ton poste sans faire `git checkout android` après :
// il modifie des fichiers suivis par git.
//   node scripts/grands/preparer-android.mjs
// Ce qu'il change : le nom affiché, l'icône et l'écran de démarrage (android-grands/res), et il retire le widget
// « mot du jour », qui appartient à l'appli des petits. L'identifiant de l'appli (applicationId) vient de la
// variable d'environnement MLEW_APP_ID (android/app/build.gradle) : com.mariosouvily.englishworld.
import { cpSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const racine = join(dirname(fileURLToPath(import.meta.url)), "../..");
const principal = join(racine, "android/app/src/main");
const NOM = "My English World";

cpSync(join(racine, "android-grands/res"), join(principal, "res"), { recursive: true });

const chaines = join(principal, "res/values/strings.xml");
let s = readFileSync(chaines, "utf8");
s = s.replaceAll("My Little English World", NOM);
if (!s.includes(`<string name="app_name">${NOM}</string>`)) throw new Error("strings.xml : le nom de l'appli n'a pas été remplacé");
writeFileSync(chaines, s);

const manifeste = join(principal, "AndroidManifest.xml");
let m = readFileSync(manifeste, "utf8");
const avant = m.length;
m = m.replace(/\s*<receiver\b[\s\S]*?<\/receiver>/, "");
if (m.length === avant || m.includes("appwidget")) throw new Error("AndroidManifest.xml : le widget n'a pas été retiré");
writeFileSync(manifeste, m);

const cap = join(racine, "capacitor.config.ts");
writeFileSync(cap, readFileSync(cap, "utf8").replace("My Little English World", NOM)); // l'identifiant Java (namespace) ne change pas
console.log(`Projet Android préparé pour ${NOM}`);
