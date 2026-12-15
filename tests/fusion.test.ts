import { fusionner, fusionnerProgres } from "../src/donnees/fusion";
const a = { lecons: { "politesse-1": 2 }, mots: { "Hello!": { ok: 2, ko: 1 } }, jours: ["2026-12-15"] };
const b = { lecons: { "politesse-1": 3, "politesse-2": 1 }, mots: { "Hello!": { ok: 1, ko: 3 } }, jours: ["2026-12-16"] };
console.log(JSON.stringify(fusionnerProgres(a, b)));
console.log(JSON.stringify(fusionnerProgres({ ...a, remiseAZero: 5 }, b)));
const L = { version: 1 as const, enfants: { alessia: { compagnon: { animal: "cat", maj: 10 }, progres: a, reglages: null } }, reglages: { direFrancais: false, maj: 3 } };
const D = { version: 1 as const, enfants: { alessia: { compagnon: { animal: "wolf", maj: 20 }, progres: b, reglages: { niveau: "grand", maj: 1 } }, eleanor: { compagnon: null, progres: b, reglages: null } }, reglages: null };
console.log(JSON.stringify(fusionner(L as any, D as any)));
