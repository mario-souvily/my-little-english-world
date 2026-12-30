"use client";
/**
 * Memo.tsx — « Memo » de My English World : l'aide-mémoire consultable à tout moment, hors des leçons (ADR-041,
 * 30/12/2026, demande de Mario : « un mémo consultable hors leçon : conjugaisons et règles déjà vues, avec recherche
 * d'un mot »). Adresse : /g/<joueur>/memo/.
 *
 * TROIS ONGLETS, qui ne montrent QUE ce qui a été vu (étapes faites ; tout si le parent a tout ouvert) :
 *   - « Rules »        : la règle de chaque leçon de grammaire faite, avec deux exemples à écouter ;
 *   - « Conjugations » : les tableaux de conjugaison (contenus/conjugaisons.ts) dont la leçon est faite, verbes
 *                        irréguliers compris ; toucher une ligne la fait entendre ;
 *   - « Words »        : tous les mots des leçons de vocabulaire faites, par ordre alphabétique.
 * RECHERCHE : le champ du haut cherche dans les trois onglets à la fois, en anglais ou dans la langue de la famille,
 * sans tenir compte des majuscules ni des accents. C'est le seul champ à taper de l'appli avec le prénom : Mario a
 * refusé les EXERCICES d'écriture au clavier (ADR-039), pas une recherche qu'il a demandée lui-même.
 * Rien n'est noté ni gagné ici. Ce qui n'est pas encore vu est seulement compté (« 9 règles à découvrir »).
 */
import { useEffect, useMemo, useState } from "react";
import { TABLEAUX, tableauxGrands } from "@/contenus/conjugaisons";
import { lireReglagesEnfant } from "@/donnees/stockage";
import { useTr } from "@/donnees/useTr";
import { CARTE, FOND, Retour, useProgres } from "@/grands/Ecrans";
import { TOUTES_LES_ETAPES, palierDe } from "@/grands/contenu";
import { correspond } from "@/metier/memo";
import { arreter, dire } from "@/metier/voix";

type Onglet = "regles" | "conjugaisons" | "mots";
const ONGLETS: [Onglet, string][] = [["regles", "Rules"], ["conjugaisons", "Verbs"], ["mots", "Words"]];
/** Au-delà, la liste des mots est coupée (on affine avec la recherche) : 1 278 lignes d'un coup rament sur un vieux téléphone. */
const MOTS_MONTRES = 150;

export function Memo({ enfant }: { enfant: string }) {
  const tr = useTr();
  const p = useProgres(enfant);
  const [toutOuvert, setToutOuvert] = useState(false);
  const [onglet, setOnglet] = useState<Onglet>("regles");
  const [cherche, setCherche] = useState("");
  useEffect(() => setToutOuvert(!!lireReglagesEnfant(enfant).toutOuvert), [enfant]);
  useEffect(() => () => void arreter(), []);
  const langue = tr.langue;
  const vues = useMemo(() => (p ? TOUTES_LES_ETAPES.filter((e) => toutOuvert || (p.lecons[e.id] ?? 0) > 0) : []), [p, toutOuvert]);
  const regles = useMemo(() => vues.filter((e) => e.section === "g" && e.regle && e.trous), [vues]);
  const tableaux = useMemo(() => (p ? tableauxGrands(p.lecons, toutOuvert) : []), [p, toutOuvert]);
  const mots = useMemo(() => vues.flatMap((e) => e.mots ?? []).filter((m, i, l) => l.findIndex((x) => x.en === m.en) === i).sort((a, b) => a.en.replace(/^(a|an|the|to) /i, "").localeCompare(b.en.replace(/^(a|an|the|to) /i, ""), "en", { sensitivity: "base" })), [vues]);
  if (!p) return <main className={FOND} />;

  const enRecherche = cherche.trim() !== "";
  const reglesTrouvees = regles.filter((e) => correspond(cherche, e.titreEn, e.titreFr, e.titreEs, e.regle![langue], ...e.trous!.slice(0, 2).flatMap((t) => [t.phrase, t[langue]])));
  const tableauxTrouves = tableaux.map((t) => (correspond(cherche, t.titreEn, t.titreFr, t.titreEs, t.note[langue]) ? t : { ...t, lignes: t.lignes.filter((l) => correspond(cherche, l.en, l[langue])) })).filter((t) => t.lignes.length > 0);
  const motsTrouves = mots.filter((m) => correspond(cherche, m.en, m[langue]));
  const voir = (o: Onglet) => enRecherche || onglet === o;
  const total = { regles: TOUTES_LES_ETAPES.filter((e) => e.section === "g").length, conjugaisons: TABLEAUX.length, mots: new Set(TOUTES_LES_ETAPES.flatMap((e) => (e.mots ?? []).map((m) => m.en))).size };
  const vus = { regles: regles.length, conjugaisons: tableaux.length, mots: mots.length };
  const rienTrouve = enRecherche && reglesTrouvees.length + tableauxTrouves.length + motsTrouves.length === 0;
  const titre = (t: string) => <h2 className="titre text-[17px] text-[#9FB4E8] self-start -mb-2">{t}</h2>;

  return (
    <main className={FOND} data-memo-grands data-regles={vus.regles} data-tableaux={vus.conjugaisons} data-mots={vus.mots}>
      <div className="self-stretch flex items-center gap-3">
        <Retour vers={`/g/${enfant}/`} />
        <span className="titre text-[22px] flex-1 leading-tight">📒 Memo<span className="block text-[13px] font-bold text-[#9FB4E8]">{tr("Ce que tu as déjà vu, à retrouver quand tu veux")}</span></span>
      </div>
      <label className="relative w-full">
        <span className="sr-only">{tr("Chercher un mot")}</span>
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[20px]" aria-hidden="true">🔎</span>
        <input type="search" value={cherche} onChange={(e) => setCherche(e.target.value)} placeholder={tr("Chercher un mot")} autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="search" data-recherche
          className="w-full h-14 rounded-[18px] bg-[#17254A] border-2 border-[#22346A] pl-12 pr-4 text-[19px] font-bold text-white placeholder:text-[#9FB4E8]/70 focus:border-[#4F8CFF] outline-none" />
      </label>
      {!enRecherche && (
        <div className="grid grid-cols-3 gap-2 w-full" role="tablist">
          {ONGLETS.map(([cle, nom]) => (
            <button key={cle} type="button" role="tab" aria-selected={onglet === cle} data-onglet={cle} onClick={() => setOnglet(cle)} className={`titre h-[52px] rounded-[16px] text-[17px] leading-none ${onglet === cle ? "bg-[#4F8CFF] text-white" : "bg-[#22346A] text-[#9FB4E8]"}`}>
              {nom}<span className="block text-[12px] font-bold opacity-80 mt-0.5">{vus[cle]}/{total[cle]}</span>
            </button>
          ))}
        </div>
      )}
      {rienTrouve && <p className="text-[16px] font-bold text-[#9FB4E8] text-center" data-rien>{tr("Rien trouvé dans ce que tu as déjà vu.")}</p>}

      {voir("regles") && (
        <>
          {enRecherche && reglesTrouvees.length > 0 && titre("Rules")}
          {!enRecherche && vus.regles === 0 && <p className="text-[15px] font-bold text-[#9FB4E8]">{tr("Aucune règle pour l'instant : elles arrivent ici dès qu'une leçon de grammaire est terminée.")}</p>}
          {reglesTrouvees.map((e) => (
            <section key={e.id} className={`${CARTE} flex flex-col gap-2.5`} data-regle={e.id}>
              <h3 className="titre text-[19px] leading-tight">{e.emoji} {e.titreEn}<span className="block text-[13px] font-bold text-[#9FB4E8]">{langue === "es" ? e.titreEs : e.titreFr} · {palierDe(e.id)?.nom}</span></h3>
              <p className="text-[16px] font-bold leading-snug text-white bg-[#0E1730] rounded-[14px] px-3 py-2.5">{e.regle![langue]}</p>
              {e.trous!.slice(0, 2).map((t) => (
                <button key={t.phrase} type="button" data-exemple={t.phrase} onClick={() => dire(t.phrase)} className="rounded-[14px] bg-[#22346A] px-3 py-2 flex items-center gap-2 text-left active:translate-y-0.5">
                  <span aria-hidden="true">🔊</span>
                  <span className="flex-1 leading-tight"><span className="titre text-[17px]">{t.phrase}</span><span className="block text-[13px] font-bold text-[#9FB4E8]">{t[langue]}</span></span>
                </button>
              ))}
            </section>
          ))}
          {!enRecherche && vus.regles > 0 && vus.regles < total.regles && <p className="text-[13px] font-bold text-[#9FB4E8]">+ {tr("{0} règles à découvrir dans les leçons", total.regles - vus.regles)}</p>}
        </>
      )}

      {voir("conjugaisons") && (
        <>
          {enRecherche && tableauxTrouves.length > 0 && titre("Verbs")}
          {!enRecherche && vus.conjugaisons === 0 && <p className="text-[15px] font-bold text-[#9FB4E8]">{tr("Aucun tableau pour l'instant : chacun arrive ici quand sa leçon de grammaire est terminée.")}</p>}
          {tableauxTrouves.map((t) => (
            <section key={t.id} className={`${CARTE} !p-0 overflow-hidden`} data-tableau={t.id}>
              <div className="px-4 pt-3 pb-2">
                <h3 className="titre text-[19px] leading-tight">{t.titreEn} <span className="text-[13px] font-bold text-[#9FB4E8]">· {langue === "es" ? t.titreEs : t.titreFr}</span></h3>
                <p className="text-[14px] font-bold text-[#9FB4E8] leading-snug">{t.note[langue]}</p>
              </div>
              <ul>
                {t.lignes.map((l, i) => (
                  <li key={l.en}>
                    <button type="button" data-ligne={l.en} onClick={() => dire(l.en)} className={`w-full px-4 py-2 flex items-baseline gap-3 text-left ${i % 2 ? "bg-[#0E1730]/40" : "bg-[#0E1730]/80"}`}>
                      <span className="titre text-[17px] flex-1">{l.en}</span>
                      <span className="text-[14px] font-bold text-[#9FB4E8] text-right">{l[langue]}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </>
      )}

      {voir("mots") && (
        <>
          {enRecherche && motsTrouves.length > 0 && titre("Words")}
          {!enRecherche && vus.mots === 0 && <p className="text-[15px] font-bold text-[#9FB4E8]">{tr("Aucun mot pour l'instant : ils arrivent ici dès qu'une leçon de vocabulaire est terminée.")}</p>}
          {motsTrouves.length > 0 && (
            <ul className={`${CARTE} !p-0 overflow-hidden`} data-liste-mots={motsTrouves.length}>
              {motsTrouves.slice(0, MOTS_MONTRES).map((m, i) => (
                <li key={m.en}>
                  <button type="button" data-mot={m.en} onClick={() => dire(m.en)} className={`w-full px-4 py-2 flex items-baseline gap-3 text-left ${i % 2 ? "bg-[#0E1730]/40" : "bg-[#0E1730]/80"}`}>
                    <span className="titre text-[17px] flex-1">{m.en}</span>
                    <span className="text-[14px] font-bold text-[#9FB4E8] text-right">{m[langue]}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {motsTrouves.length > MOTS_MONTRES && <p className="text-[13px] font-bold text-[#9FB4E8]" data-coupe>{tr("{0} mots de plus : tape quelques lettres pour les trouver.", motsTrouves.length - MOTS_MONTRES)}</p>}
        </>
      )}
    </main>
  );
}
