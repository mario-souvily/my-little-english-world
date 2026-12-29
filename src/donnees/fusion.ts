/**
 * fusion.ts — Fusionne les données de deux appareils (téléphone et PC) sans rien perdre.
 *
 * RÈGLES (ADR-008) :
 * - compagnon, réglages et liste des enfants (famille) : le plus récent gagne (champ `maj`, en millisecondes) ;
 * - progrès : on additionne ce qui a été fait des deux côtés —
 *     étoiles d'une leçon = le meilleur des deux ; réponses d'un mot = le maximum de chaque compteur
 *     (pas la somme : sinon chaque synchronisation compterait deux fois les mêmes réponses) ;
 *     jours joués = l'union ;
 *     récompenses (ADR-027) : étoiles bonus = le maximum (comme les compteurs de mots) ; cadeaux achetés = l'union ;
 *     tenue du compagnon = la plus récente ; journal = par jour, union des mots (un mot réussi d'un côté l'emporte) ;
 *     chasse au trésor (ADR-030) = celle du jour le plus récent, union des missions si même jour ; médailles = l'union ;
 *     leçons du jour (pause après 3) = le compteur du jour le plus récent, le plus grand si même jour ;
 *     œuf de la maison (ADR-040) = celui au numéro le plus grand (o-2 après o-1) ; même œuf : le plus avancé, et
 *     éclos s'il l'est d'un côté (un œuf éclos ne se referme jamais) ;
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
  const bonus = Math.max(a.bonus ?? 0, b.bonus ?? 0);
  const achats = [...new Set([...(a.achats ?? []), ...(b.achats ?? [])])];
  const tenue = (a.tenue?.maj ?? 0) >= (b.tenue?.maj ?? 0) ? (a.tenue ?? b.tenue) : (b.tenue ?? a.tenue);
  const journal: NonNullable<Progres["journal"]> = {};
  for (const j of new Set([...Object.keys(a.journal ?? {}), ...Object.keys(b.journal ?? {})])) {
    const x = a.journal?.[j];
    const y = b.journal?.[j];
    const ok = [...new Set([...(x?.ok ?? []), ...(y?.ok ?? [])])];
    const ko = [...new Set([...(x?.ko ?? []), ...(y?.ko ?? [])])].filter((m) => !ok.includes(m));
    journal[j] = { lecons: Math.max(x?.lecons ?? 0, y?.lecons ?? 0), ok, ko };
  }
  const ja = a.jourLecons;
  const jb = b.jourLecons;
  const jourLecons = !ja ? jb : !jb ? ja : ja.date === jb.date ? { date: ja.date, n: Math.max(ja.n, jb.n) } : ja.date > jb.date ? ja : jb;
  const ca = a.chasse;
  const cb = b.chasse;
  const chasse = !ca ? cb : !cb ? ca : ca.date === cb.date ? { date: ca.date, faits: [...new Set([...ca.faits, ...cb.faits])].slice(0, 3) } : ca.date > cb.date ? ca : cb;
  const oa = a.oeuf;
  const ob = b.oeuf;
  const numero = (o: NonNullable<Progres["oeuf"]>) => Number(o.id.slice(2)) || 0;
  const oeuf = !oa ? ob : !ob ? oa : oa.id === ob.id ? { id: oa.id, fait: Math.max(oa.fait || 0, ob.fait || 0), ...(oa.eclos || ob.eclos ? { eclos: true } : {}) } : numero(oa) > numero(ob) ? oa : ob;
  const trophees = [...new Set([...(a.trophees ?? []), ...(b.trophees ?? [])])].sort();
  return {
    lecons,
    mots,
    jours,
    oral,
    ...(chasse ? { chasse } : {}),
    ...(trophees.length ? { trophees } : {}),
    ...(bonus ? { bonus } : {}),
    ...(achats.length ? { achats } : {}),
    ...(tenue ? { tenue } : {}),
    ...(oeuf ? { oeuf } : {}),
    ...(Object.keys(journal).length ? { journal: Object.fromEntries(Object.entries(journal).sort().slice(-21)) } : {}),
    ...(jourLecons ? { jourLecons } : {}),
    ...(ra ? { remiseAZero: ra } : {}),
  };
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
