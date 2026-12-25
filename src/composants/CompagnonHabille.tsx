/**
 * CompagnonHabille.tsx — Le compagnon avec ses accessoires (nœud, chapeau, écharpe, ballon…) posés dessus.
 * Les accessoires sont des emojis placés aux repères de chaque animal (recompenses.ts, REPERES, repère 0..100).
 * Sans accessoire, c'est exactement le dessin de Compagnon.tsx.
 */
import { Compagnon } from "@/composants/Compagnon";
import type { CleAnimal } from "@/metier/compagnons";
import { REPERES, type Accessoire } from "@/metier/recompenses";

export function CompagnonHabille({ animal, couleur, taille = 82, accessoires = [], etiquette }: { animal: CleAnimal; couleur: string; taille?: number; accessoires?: Accessoire[]; etiquette?: string }) {
  return (
    <span className="relative inline-block" style={{ width: taille, height: taille }}>
      <Compagnon animal={animal} couleur={couleur} taille={taille} etiquette={etiquette} />
      {accessoires.map((a) => {
        const [x, y, t] = REPERES[animal][a.endroit];
        return (
          <span key={a.id} aria-hidden="true" className="absolute leading-none select-none pointer-events-none" style={{ left: `${x}%`, top: `${y}%`, fontSize: (taille * t) / 100, transform: "translate(-50%, -50%)" }}>
            {a.emoji}
          </span>
        );
      })}
    </span>
  );
}
