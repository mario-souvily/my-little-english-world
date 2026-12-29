/**
 * CompagnonHabille.tsx — Le compagnon tel que l'enfant l'a fait évoluer : ses accessoires (nœud, chapeau, lunettes,
 * patins…), son pelage, et les SIGNES de son âge (ADR-040, 29/12/2026).
 *
 * COUCHES, de la plus lointaine à la plus proche (l'ordre des balises décide : tout est en position absolue) :
 *   1. l'arc-en-ciel (âge « Rainbow », rang ≥ 8) ;
 *   2. la cape (âge « Hero », rang ≥ 6), placée par animal (recompenses.ts, CAPES) ;
 *   3. le dessin du compagnon (Compagnon.tsx), avec son pelage ;
 *   4. les accessoires, posés aux repères de chaque animal (recompenses.ts, REPERES, repère 0..100) ;
 *   5. les étoiles qui scintillent (âge « Star », rang ≥ 7) et la couronne dorée (âge « Legend », rang ≥ 9).
 * Les signes S'ADDITIONNENT : une légende garde sa cape, ses étoiles et son arc-en-ciel.
 * La couronne de légende ne s'affiche pas si l'enfant a mis un accessoire sur la tête (son choix passe devant).
 * Sans accessoire, sans pelage et avant « Hero », c'est exactement le dessin de Compagnon.tsx.
 * PIÈGE : l'arc-en-ciel et les étoiles DÉPASSENT du carré `taille` (jusqu'à 12 % de chaque côté) ; ne mets pas ce
 * composant dans un cadre qui coupe ce qui dépasse sans laisser cette marge.
 */
import { Compagnon } from "@/composants/Compagnon";
import type { CleAnimal } from "@/metier/compagnons";
import { CAPES, RANG_HERO, REPERES, imageMaison, type Accessoire, type ClePelage } from "@/metier/recompenses";

/** Couleurs de l'arc-en-ciel, de l'extérieur vers l'intérieur. */
const ARC = ["#FF8FA3", "#FFC56B", "#F7E26B", "#8FD98F", "#7FB8F5"];
/** Étoiles à quatre branches autour du compagnon : x, y, rayon, retard de l'animation (s). */
const ETOILES: [number, number, number, number][] = [
  [4, 30, 6, 0],
  [96, 20, 5, 0.6],
  [2, 72, 4, 1.2],
  [98, 66, 6, 0.3],
];
const etoile = (x: number, y: number, r: number) => `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`;

export function CompagnonHabille({
  animal,
  couleur,
  taille = 82,
  accessoires = [],
  etiquette,
  pelage,
  rang = 0,
}: {
  animal: CleAnimal;
  couleur: string;
  taille?: number;
  accessoires?: Accessoire[];
  etiquette?: string;
  /** motif du pelage (M3) ; absent = couleur unie */
  pelage?: ClePelage;
  /** rang de l'âge (recompenses.ts, AGES) : décide des signes */
  rang?: number;
}) {
  const [cx, cy, cl, ch, cr] = CAPES[animal];
  const [tx, ty, tt] = REPERES[animal].tete;
  const teteLibre = !accessoires.some((a) => a.endroit === "tete");
  const calque = "absolute inset-0 overflow-visible pointer-events-none";
  return (
    <span className="relative inline-block" style={{ width: taille, height: taille }} data-signes={Math.max(0, rang - RANG_HERO + 1)}>
      {rang >= RANG_HERO && (
        <svg aria-hidden="true" viewBox="0 0 100 100" width={taille} height={taille} className={calque}>
          {rang >= RANG_HERO + 2 && (
            <g fill="none" strokeWidth="4.6">
              {ARC.map((c, i) => (
                <path key={c} d={`M${50 - (56 - i * 4.6)} 70a${56 - i * 4.6} ${56 - i * 4.6} 0 0 1 ${2 * (56 - i * 4.6)} 0`} stroke={c} />
              ))}
              {/* un petit nuage à chaque pied de l'arc : sans lui, l'arc s'arrête net en l'air */}
              {[3.5, 96.5].map((x) => (
                <g key={x} fill="#fff" stroke="#CFE3F5" strokeWidth="1">
                  <ellipse cx={x} cy="72" rx="13" ry="6" /><circle cx={x - 5} cy="68" r="5.5" /><circle cx={x + 3} cy="66" r="7" />
                  <ellipse cx={x} cy="72" rx="12" ry="5" stroke="none" />
                </g>
              ))}
            </g>
          )}
          <g transform={`translate(${cx} ${cy}) rotate(${cr})`}>
            <path d={`M-9 0C-24 4 ${-cl} ${ch * 0.6} ${-cl} ${ch}Q0 ${ch - 9} ${cl} ${ch}C${cl} ${ch * 0.6} 24 4 9 0Z`} fill="#E5484D" />
            <path d={`M${-cl} ${ch}Q0 ${ch - 9} ${cl} ${ch}`} stroke="#B4232A" strokeWidth="2" fill="none" strokeLinecap="round" />
          </g>
        </svg>
      )}
      <span className="absolute inset-0">
        <Compagnon animal={animal} couleur={couleur} taille={taille} etiquette={etiquette} pelage={pelage} />
      </span>
      {accessoires.flatMap((a) => {
        const [x, y, t, x2] = REPERES[animal][a.endroit];
        if (a.endroit === "oreilles") {
          // Le casque : un arceau par-dessus la tête et une coque de chaque côté (x, y = centre de la tête, t = demi-largeur, x2 = demi-hauteur).
          const l = t * 0.36;
          const h = t * 0.66;
          return [
            <svg key={a.id} aria-hidden="true" viewBox="0 0 100 100" width={taille} height={taille} className={calque}>
              <path d={`M${x - t} ${y}A${t} ${x2 + 4} 0 0 1 ${x + t} ${y}`} fill="none" stroke="#AEB6C2" strokeWidth={t * 0.17} strokeLinecap="round" />
              {[x - t, x + t].map((c) => (
                <g key={c}>
                  <rect x={c - l / 2} y={y - h * 0.4} width={l} height={h} rx={l * 0.45} fill="#7C8696" />
                  <rect x={c - l * 0.28} y={y - h * 0.26} width={l * 0.56} height={h * 0.72} rx={l * 0.26} fill="#E9ECF1" />
                </g>
              ))}
            </svg>,
          ];
        }
        // Les patins vont par deux quand l'animal a deux pieds : le second est le même dessin, retourné.
        const places: [number, boolean][] = a.endroit === "pieds" && x2 !== undefined ? [[x, false], [x2, true]] : [[x, false]];
        return places.map(([px, miroir]) => (
          // eslint-disable-next-line @next/next/no-img-element -- export statique : dessin déjà à la bonne taille (256 px, webp)
          <img key={`${a.id}${miroir ? "-2" : ""}`} src={imageMaison(a.id)} alt="" aria-hidden="true" draggable={false} className="absolute select-none pointer-events-none max-w-none" style={{ left: `${px}%`, top: `${y}%`, width: (taille * t) / 100, height: (taille * t) / 100, transform: `translate(-50%, -50%)${miroir ? " scaleX(-1)" : ""}` }} />
        ));
      })}
      {rang > RANG_HERO && (
        <svg aria-hidden="true" viewBox="0 0 100 100" width={taille} height={taille} className={calque}>
          {ETOILES.map(([x, y, r, retard]) => (
            <path key={x} d={etoile(x, y, r)} fill="#FFD23F" stroke="#F5A623" strokeWidth="0.8" className="scintille" style={{ animationDelay: `${retard}s`, transformOrigin: `${x}px ${y}px` }} />
          ))}
          {rang >= RANG_HERO + 3 && teteLibre && (
            <g transform={`translate(${tx} ${ty - tt * 0.1}) scale(${tt / 26})`}>
              <path d="M-12 7L-14-7L-6 0L0-10L6 0L14-7L12 7Z" fill="#FFD23F" stroke="#E8A93A" strokeWidth="1.6" strokeLinejoin="round" />
              <circle cx="0" cy="2" r="2.2" fill="#E5484D" /><circle cx="-7" cy="3" r="1.5" fill="#5BA8F0" /><circle cx="7" cy="3" r="1.5" fill="#5BA8F0" />
            </g>
          )}
        </svg>
      )}
    </span>
  );
}
