// ids-niveaux.ts — Donne aux robots (fichiers .mjs, qui ne lisent pas le TypeScript) les identifiants des étapes de
// chaque niveau, dans l'ordre du parcours : `npx tsx tests/ids-niveaux.ts` imprime { "1": ["politesse-1", …], … }.
import { GROUPES, NIVEAUX } from "../src/contenus/parcours";

console.log(JSON.stringify(Object.fromEntries(NIVEAUX.map((n) => [n.n, GROUPES.filter((g) => g.niveau === n.n && !g.bonus).flatMap((g) => g.etapes.map((e) => e.id))]))));
