/**
 * sauvegarde.ts — Sauvegarder les progrès et les transférer vers un autre téléphone, SANS serveur (ADR-035).
 *
 * PRINCIPE : toutes les données de l'appli (enfants, compagnons, progrès, réglages : l'« instantané » de stockage.ts)
 * sont transformées en un CODE de texte. Le parent le copie (ou l'envoie par le moyen de son choix : message,
 * e-mail, note), puis le colle dans l'appli de l'autre appareil. Rien ne passe par un serveur de l'appli.
 * FORMAT : « MLEW1. » + instantané JSON compressé (deflate) et écrit en base64 ; « MLEW0. » = sans compression
 *   (vieux navigateurs sans CompressionStream). Quelques milliers de caractères pour une famille.
 * RESTAURATION = FUSION (fusion.ts) : on ne perd jamais un progrès de l'appareil qui reçoit ; pour chaque leçon on
 *   garde le meilleur des deux. Les photos des « mots de la famille » ne sont PAS dans le code (trop lourdes, et
 *   elles ne doivent pas quitter l'appareil, ADR-027).
 * ÉDITIONS : l'édition famille range les enfants sous « alessia », « eleanor »… ; l'édition publique sous
 *   « enfant1 »… Un code de l'une est lisible par l'autre : les enfants inconnus sont rangés dans les places libres.
 */
import { EMPLACEMENTS } from "@/donnees/enfants";
import { fusionner } from "@/donnees/fusion";
import { appliquerInstantane, instantane, type Instantane } from "@/donnees/stockage";

const flux = async (octets: Uint8Array, transformation: CompressionStream | DecompressionStream): Promise<Uint8Array> => {
  const s = new Blob([octets as BlobPart]).stream().pipeThrough(transformation);
  return new Uint8Array(await new Response(s).arrayBuffer());
};
const versBase64 = (o: Uint8Array) => {
  let b = "";
  for (let i = 0; i < o.length; i += 0x8000) b += String.fromCharCode(...o.subarray(i, i + 0x8000));
  return btoa(b).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const depuisBase64 = (t: string) => {
  const b = atob(t.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(b, (c) => c.charCodeAt(0));
};

/** Le code de sauvegarde de cet appareil. */
export async function creerCode(): Promise<string> {
  const octets = new TextEncoder().encode(JSON.stringify(instantane([...EMPLACEMENTS])));
  if (typeof CompressionStream === "undefined") return `MLEW0.${versBase64(octets)}`;
  return `MLEW1.${versBase64(await flux(octets, new CompressionStream("deflate-raw")))}`;
}

/** Lit un code ; null s'il n'est pas valable (texte tronqué, autre chose qu'un code de l'appli). */
export async function lireCode(code: string): Promise<Instantane | null> {
  try {
    const m = code.replace(/\s+/g, "").match(/^MLEW([01])\.([A-Za-z0-9_-]+)$/);
    if (!m) return null;
    const brut = depuisBase64(m[2]);
    const octets = m[1] === "1" ? await flux(brut, new DecompressionStream("deflate-raw")) : brut;
    const inst = JSON.parse(new TextDecoder().decode(octets)) as Instantane;
    return inst && inst.version === 1 && typeof inst.enfants === "object" && inst.enfants ? inst : null;
  } catch {
    return null;
  }
}

type Famille = { liste?: { cle: string; prenom: string }[]; maj?: number } | null;
/** Range les enfants d'un code venu de l'autre édition dans les places de celle-ci (voir l'en-tête). */
export function adapterAuxPlaces(inst: Instantane, places: readonly string[] = EMPLACEMENTS): Instantane {
  const cles = Object.keys(inst.enfants);
  if (cles.every((c) => places.includes(c))) return inst;
  const libres = places.filter((p) => !cles.includes(p));
  const vers = new Map<string, string>();
  for (const c of cles) if (!places.includes(c)) { const p = libres.shift(); if (p) vers.set(c, p); }
  const enfants = Object.fromEntries(cles.filter((c) => places.includes(c) || vers.has(c)).map((c) => [vers.get(c) ?? c, inst.enfants[c]]));
  const famille = inst.famille as Famille;
  return { ...inst, enfants, famille: famille?.liste ? { ...famille, liste: famille.liste.filter((p) => places.includes(p.cle) || vers.has(p.cle)).map((p) => ({ ...p, cle: vers.get(p.cle) ?? p.cle })) } : inst.famille };
}

/** Fusionne un code dans les données de cet appareil. Renvoie le nombre d'enfants reçus, ou null si le code est faux. */
export async function restaurerCode(code: string): Promise<number | null> {
  const recu = await lireCode(code);
  if (!recu) return null;
  const adapte = adapterAuxPlaces(recu);
  appliquerInstantane(fusionner(instantane([...EMPLACEMENTS]), adapte));
  return Object.values(adapte.enfants).filter((e) => e.progres || e.compagnon).length;
}
