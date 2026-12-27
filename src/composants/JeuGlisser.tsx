"use client";
/**
 * JeuGlisser.tsx — « Drag and drop » : des dessins en haut, des étiquettes de mots en bas ; l'enfant glisse
 * chaque mot sur son dessin (ADR-027).
 *
 * DEUX FAÇONS DE JOUER (toutes deux toujours actives, pour qu'aucun enfant ne reste bloqué) :
 *  1. glisser l'étiquette avec le doigt et la lâcher sur un dessin ;
 *  2. toucher une étiquette (elle est dite et entourée), puis toucher un dessin.
 * Toucher une étiquette DIT toujours le mot : les petits, qui ne lisent pas, jouent à l'oreille.
 * - Bon dessin : son joyeux, le dessin devient vert avec le mot écrit dessous, l'étiquette disparaît.
 * - Mauvais dessin : son doux, l'étiquette revient à sa place ; compte une erreur, et le mot n'est plus
 *   « réussi du premier coup ».
 * TECHNIQUE : événements « pointer » (doigt et souris) ; `setPointerCapture` garde le geste même si le doigt
 * sort de l'étiquette ; `touch-action: none` empêche la page de défiler pendant le glisser. Le dessin visé est
 * trouvé avec `document.elementsFromPoint` (attribut data-depot). Ne remplace pas par le glisser-déposer HTML5 :
 * il ne marche pas au doigt sur Android.
 */
import { useTr } from "@/donnees/useTr";
import { useEffect, useMemo, useRef, useState } from "react";
import { ImageMot } from "@/composants/ImageMot";
import type { Mot } from "@/contenus/vocabulaire";
import { morceauxConsigne, type ModeConsigne } from "@/metier/consignes";
import { melanger } from "@/metier/jeu";
import { sonBravo, sonEssaieEncore } from "@/metier/sons";
import { dire, direSuite } from "@/metier/voix";

export function JeuGlisser({ manches, mode = "fr", onFin }: { manches: Mot[][]; mode?: ModeConsigne; onFin: (r: { resultats: { mot: string; ok: boolean }[]; erreurs: number }) => void }) {
  const tr = useTr(); // textes dans la langue de la famille (useTr.ts)
  const [n, setN] = useState(0);
  const lot = manches[n];
  const dessins = useMemo(() => melanger(lot ?? []), [lot]);
  const etiquettes = useMemo(() => melanger(lot ?? []), [lot]);
  const [places, setPlaces] = useState<string[]>([]);
  const [choisi, setChoisi] = useState<string | null>(null); // étiquette touchée (façon 2)
  const [glisse, setGlisse] = useState<{ en: string; dx: number; dy: number } | null>(null);
  const [refuse, setRefuse] = useState<string | null>(null); // dessin qui tremble après une erreur
  const depart = useRef<{ x: number; y: number } | null>(null);
  const ratesMot = useRef<Set<string>>(new Set());
  const resultats = useRef<{ mot: string; ok: boolean }[]>([]);
  const erreurs = useRef(0);
  const minuteries = useRef<ReturnType<typeof setTimeout>[]>([]);
  const plusTard = (f: () => void, ms: number) => void minuteries.current.push(setTimeout(f, ms));
  useEffect(() => () => minuteries.current.forEach(clearTimeout), []);
  useEffect(() => {
    if (n !== 0) return;
    const t = setTimeout(() => direSuite(morceauxConsigne("glisser", mode)), 350);
    return () => clearTimeout(t);
  }, [n, mode]);
  if (!lot) return null;

  /** Essaie de poser le mot `en` sur le dessin `cible`. */
  function poser(en: string, cible: string) {
    if (places.includes(cible) || places.includes(en)) return;
    if (en === cible) {
      sonBravo();
      resultats.current.push({ mot: en, ok: !ratesMot.current.has(en) });
      const suite = [...places, en];
      setPlaces(suite);
      setChoisi(null);
      plusTard(() => dire(en), 250);
      if (suite.length === lot.length)
        plusTard(() => {
          setPlaces([]);
          if (n + 1 < manches.length) setN(n + 1);
          else onFin({ resultats: resultats.current, erreurs: erreurs.current });
        }, 1700);
    } else {
      sonEssaieEncore();
      erreurs.current += 1;
      ratesMot.current.add(en);
      setRefuse(cible);
      plusTard(() => setRefuse(null), 450);
    }
  }

  const total = manches.length;
  return (
    <div className="flex flex-col items-center gap-4 w-full" data-jeu="glisser">
      <div className="flex gap-1.5 w-full" aria-label={`Manche ${n + 1} sur ${total}`}>
        {manches.map((_, i) => (
          <span key={i} className={`h-3 flex-1 rounded-full ${i < n ? "bg-feuille" : i === n ? "bg-[#F08A3C]" : "bg-white"}`} />
        ))}
      </div>
      <h1 className="titre text-[30px] leading-none text-encre text-center">Drag the word!</h1>
      {mode !== "en" && <p className="text-[16px] font-bold text-[#3D5A78] -mt-2 text-center">{tr("Touche un mot pour l'écouter, puis glisse-le sur le bon dessin.")}</p>}
      <div className={`grid gap-3 w-full ${dessins.length > 2 ? "grid-cols-3" : "grid-cols-2"}`}>
        {dessins.map((m) => {
          const fait = places.includes(m.en);
          return (
            <button
              key={m.en + n}
              type="button"
              aria-label={m.fr}
              data-depot={m.en}
              onClick={() => choisi && poser(choisi, m.en)}
              className={`h-[150px] rounded-[28px] flex flex-col items-center justify-center gap-1 border-[5px] ${
                fait ? "bg-[#DFF5E8] border-feuille" : `bg-white border-dashed border-[#9ACFE3] ${refuse === m.en ? "animate-[secoue_0.4s]" : ""}`
              }`}
            >
              <ImageMot en={m.en} cat={m.cat} photo={m.photo} taille={dessins.length > 2 ? 78 : 96} />
              {fait && <span className="titre text-[18px] leading-none text-feuille text-center px-1">{m.en}</span>}
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap justify-center gap-3 w-full min-h-[76px] mt-2">
        {etiquettes
          .filter((m) => !places.includes(m.en))
          .map((m) => {
            const bouge = glisse?.en === m.en;
            return (
              <button
                key={m.en + n}
                type="button"
                data-etiquette={m.en}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  depart.current = { x: e.clientX, y: e.clientY };
                  setGlisse({ en: m.en, dx: 0, dy: 0 });
                  void dire(m.en);
                }}
                onPointerMove={(e) => {
                  if (!depart.current || !bouge) return;
                  setGlisse({ en: m.en, dx: e.clientX - depart.current.x, dy: e.clientY - depart.current.y });
                }}
                onPointerUp={(e) => {
                  if (!depart.current) return;
                  const loin = Math.hypot(e.clientX - depart.current.x, e.clientY - depart.current.y) > 12;
                  depart.current = null;
                  setGlisse(null);
                  if (!loin) return setChoisi(m.en); // simple toucher : le mot est choisi (façon 2)
                  const cible = document
                    .elementsFromPoint(e.clientX, e.clientY)
                    .map((el) => (el as HTMLElement).closest?.("[data-depot]") as HTMLElement | null)
                    .find(Boolean);
                  if (cible?.dataset.depot) poser(m.en, cible.dataset.depot);
                }}
                onPointerCancel={() => {
                  depart.current = null;
                  setGlisse(null);
                }}
                style={{ touchAction: "none", transform: bouge ? `translate(${glisse.dx}px, ${glisse.dy}px) scale(1.08)` : undefined, zIndex: bouge ? 20 : undefined }}
                className={`titre relative min-h-[64px] px-5 rounded-full text-white text-[22px] flex items-center gap-2 ${bouge ? "bg-[#0B7FB8] shadow-[0_10px_18px_rgba(0,0,0,0.25)]" : "bg-[#29B6F6] shadow-[0_6px_0_#0B7FB8]"} ${choisi === m.en && !bouge ? "ring-4 ring-[#F5C842]" : ""}`}
              >
                <span aria-hidden="true">🔊</span>
                {m.en}
              </button>
            );
          })}
      </div>
    </div>
  );
}
