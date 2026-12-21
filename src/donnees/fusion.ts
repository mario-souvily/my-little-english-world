/**
 * fusion.ts — Fusionne les données de deux appareils (téléphone et PC) sans rien perdre.
 *
 * RÈGLES (ADR-008) :
 * - compagnon, réglages et liste des enfants (famille) : le plus récent gagne (champ `maj`, en millisecondes) ;
 * - progrès : on additionne ce qui a été fait des deux côtés —
 *     étoiles d'une leçon = le meilleur des deux ; réponses d'un mot = le maximum de chaque compteur
 *     (pas la somme : sinon chaque synchronisation compterait deux fois les mêmes réponses) ;
 *     jours joués = l'union ;
 * - remise à zéro : le côté qui a la remise à zéro la plus récente gagne seul (les progrès de l'autre côté
 *   datent d'avant et ne doivent pas revenir).
 * Fonctions pures : testées sans navigateur.
 */
import type { Instantane, Progres } from "@/donnees/stockage";

type AvecMaj = { maj?: number } | null | undefined;
const plusRecent = <T extends AvecMaj>(a: T, b: T): T => ((a?.maj ?? 0) >= (b?.maj ?? 0) ? (a ?? b) : (b ?? a));

export function fusionnerProgres(a: Progres | null, b: Progres | null): Progres | null {
  if (!a) return b;
  if (!b) return a;
  const ra = a.remiseAZero ?? 0;
  const rb = b.remiseAZero ?? 0;
  if (ra !== rb) return ra > rb ? a : b;
  const lecons: Record<string, number> = { ...a.lecons };
  for (const [id, n] of Object.entries(b.lecons ?? {})) lecons[id] = Math.max(lecons[id] ?? 0, n);
  const mots: Progres["mots"] = { ...a.mots };
  for (const [m, s] of Object.entries(b.mots ?? {})) {
    const x = mots[m] ?? { ok: 0, ko: 0 };
    mots[m] = { ok: Math.max(x.ok, s.ok), ko: Math.max(x.ko, s.ko) };
  }
  const oral: NonNullable<Progres["oral"]> = { ...(a.oral ?? {}) };
  for (const [m, s] of Object.entries(b.oral ?? {})) {
    const x = oral[m] ?? { ok: 0, ko: 0 };
    oral[m] = { ok: Math.max(x.ok, s.ok), ko: Math.max(x.ko, s.ko) };
  }
  const jours = [...new Set([...(a.jours ?? []), ...(b.jours ?? [])])].sort().slice(-60);
  return { lecons, mots, jours, oral, ...(ra ? { remiseAZero: ra } : {}) };
}

export function fusionner(local: Instantane, distant: Instantane | null): Instantane {
  if (!distant || distant.version !== 1) return local;
  const cles = new Set([...Object.keys(local.enfants), ...Object.keys(distant.enfants ?? {})]);
  const enfants: Instantane["enfants"] = {};
  for (const e of cles) {
    const l = local.enfants[e];
    const d = distant.enfants?.[e];
    enfants[e] = {
      compagnon: plusRecent(l?.compagnon as AvecMaj, d?.compagnon as AvecMaj),
      reglages: plusRecent(l?.reglages as AvecMaj, d?.reglages as AvecMaj),
      progres: fusionnerProgres(l?.progres ?? null, d?.progres ?? null),
    };
  }
  return {
    version: 1,
    enfants,
    reglages: plusRecent(local.reglages as AvecMaj, distant.reglages as AvecMaj),
    famille: plusRecent(local.famille as AvecMaj, distant.famille as AvecMaj) ?? null,
  };
}
