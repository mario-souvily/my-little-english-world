"use client";
/**
 * Memo.tsx — « My memo » : le MÉMO de l'appli des petits, consultable à tout moment hors des leçons (ADR-041, 30/12/2026,
 * demande de Mario : « un mémo consultable hors leçon : conjugaisons et règles déjà vues, avec recherche d'un mot »).
 * Adresse : /memo/<enfant>/. Contenu calculé par metier/memo.ts : uniquement ce que l'enfant a DÉJÀ VU.
 *
 * DEUX ONGLETS :
 *   - « Words »   : les mots des leçons faites, île par île, avec leur dessin ; toucher un mot le fait entendre ;
 *   - « Grammar » : pour chaque île de grammaire commencée, la règle en une phrase (dans la langue de la famille),
 *     des exemples à écouter (le mot important en rouge) et le tableau de conjugaison quand il y en a un.
 * RECHERCHE : le champ du haut cherche dans les deux onglets à la fois, en anglais ou dans la langue de la famille,
 * sans tenir compte des majuscules ni des accents. C'est le SEUL endroit de l'appli où l'on tape au clavier : il sert
 * aux enfants qui savent lire et aux parents ; tout le reste du mémo s'utilise en touchant.
 * POURQUOI les règles sont écrites ici alors que les leçons du niveau 5 n'en montrent jamais (ADR-038) : pendant la
 * leçon l'enfant devine ; le mémo, lui, est un aide-mémoire qu'on vient consulter, souvent avec un parent.
 * La traduction est TOUJOURS montrée, même pour un enfant passé en mode « tout anglais » : c'est un aide-mémoire, et
 * la recherche se fait aussi dans la langue de la famille.
 * Rien n'est noté ni gagné ici.
 */
import { useTr } from "@/donnees/useTr";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BoutonRetour } from "@/composants/BoutonRetour";
import { EnfantInconnu } from "@/composants/EnfantInconnu";
import { ImageMot } from "@/composants/ImageMot";
import type { ExerciceGrammaire } from "@/contenus/grammaire";
import { lireProgres, lireReglagesEnfant, type Progres } from "@/donnees/stockage";
import { useProfil } from "@/donnees/useFamille";
import { modeConsigne, morceauxConsigne, sousTitre } from "@/metier/consignes";
import { correspond, grammaireVue, motsVus } from "@/metier/memo";
import { dire, direSuite } from "@/metier/voix";

/** La phrase d'exemple, avec le mot important en rouge (première fois où il apparaît comme un mot entier). */
function Exemple({ e }: { e: ExerciceGrammaire }) {
  const m = new RegExp(`(^|[^A-Za-z'])(${e.trou.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})($|[^A-Za-z'])`).exec(e.phrase);
  const debut = m ? m.index + m[1].length : 0;
  return <>{e.phrase.slice(0, debut)}<span className="text-[#EF5350]">{e.trou}</span>{e.phrase.slice(debut + e.trou.length)}</>;
}

export function Memo({ enfant }: { enfant: string }) {
  const tr = useTr(); // textes dans la langue de la famille (useTr.ts)
  const profil = useProfil(enfant);
  const [progres, setProgres] = useState<Progres | null>(null);
  const [toutOuvert, setToutOuvert] = useState(false);
  const [onglet, setOnglet] = useState<"mots" | "grammaire">("mots");
  const [cherche, setCherche] = useState("");
  useEffect(() => {
    setProgres(lireProgres(enfant));
    setToutOuvert(!!lireReglagesEnfant(enfant).toutOuvert);
    const t = setTimeout(() => direSuite(morceauxConsigne("memo", modeConsigne(lireProgres(enfant)))), 400);
    return () => clearTimeout(t);
  }, [enfant]);
  const langue = tr.langue;
  const groupes = useMemo(() => (progres ? motsVus(progres.lecons) : []), [progres]);
  const fiches = useMemo(() => (progres ? grammaireVue(progres.lecons, toutOuvert) : []), [progres, toutOuvert]);
  if (profil === undefined || !progres) return <main className="min-h-screen bg-[#EAF6FF]" />;
  if (profil === null) return <EnfantInconnu />;

  const mode = modeConsigne(progres);
  const enRecherche = cherche.trim() !== "";
  const motsTrouves = groupes.map((g) => ({ ...g, mots: g.mots.filter((m) => correspond(cherche, m.en, m.fr, m.es)) })).filter((g) => g.mots.length > 0);
  const fichesTrouvees = fiches
    .map((f) => {
      const tout = correspond(cherche, f.ile.titreEn, f.ile.titreFr, f.ile.titreEs, f.regle[langue]);
      return { ...f, exemples: tout ? f.exemples : f.exemples.filter((e) => correspond(cherche, e.phrase, e[langue])), tableaux: tout ? f.tableaux : f.tableaux.map((t) => ({ ...t, lignes: t.lignes.filter((l) => correspond(cherche, l.en, l[langue])) })).filter((t) => t.lignes.length > 0), tout };
    })
    .filter((f) => f.tout || f.exemples.length > 0 || f.tableaux.length > 0);
  const nMots = groupes.reduce((n, g) => n + g.mots.length, 0);
  const voirMots = enRecherche || onglet === "mots";
  const voirGrammaire = enRecherche || onglet === "grammaire";
  const rienTrouve = enRecherche && motsTrouves.length === 0 && fichesTrouvees.length === 0;

  return (
    <main className="min-h-screen bg-[#EAF6FF] flex flex-col items-center px-4 pt-5 pb-10 gap-4 max-w-[520px] mx-auto w-full" data-memo data-mots={nMots} data-fiches={fiches.length}>
      <div className="self-stretch flex items-center justify-between">
        <BoutonRetour vers={`/carte/${enfant}/`} />
        <h1 className="titre text-[30px] text-encre">📒 My memo</h1>
        <span className="w-[52px]" />
      </div>
      {mode !== "en" && <p className="text-[15px] font-bold text-[#3D5A78] text-center -mt-2">{sousTitre("memo", mode, langue)}</p>}

      <label className="relative w-full">
        <span className="sr-only">{tr("Chercher un mot")}</span>
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[22px]" aria-hidden="true">🔎</span>
        <input type="search" value={cherche} onChange={(e) => setCherche(e.target.value)} placeholder={tr("Chercher un mot")} autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="search" data-recherche
          className="w-full h-[58px] rounded-full bg-white border-4 border-[#CFE3F5] pl-[52px] pr-5 text-[20px] font-bold text-encre placeholder:text-[#8FA9C4] focus:border-[#5BA8F0] outline-none" />
      </label>

      {!enRecherche && (
        <div className="grid grid-cols-2 gap-2.5 w-full" role="tablist">
          {([["mots", "📚 Words", nMots], ["grammaire", "🧠 Grammar", fiches.length]] as const).map(([cle, nom, n]) => (
            <button key={cle} type="button" role="tab" aria-selected={onglet === cle} data-onglet={cle} onClick={() => setOnglet(cle)} className={`titre h-[54px] rounded-full text-[20px] ${onglet === cle ? "bg-encre text-white" : "bg-white text-encre shadow-[0_4px_0_#CFE3F5]"}`}>
              {nom} <span className="text-[14px] opacity-70">{n}</span>
            </button>
          ))}
        </div>
      )}

      {nMots === 0 && fiches.length === 0 && (
        <p className="text-[18px] text-center">
          {tr("Fais d'abord une leçon !")} <Link href={`/carte/${enfant}/`} className="underline">{tr("Retour à la carte")}</Link>
        </p>
      )}
      {rienTrouve && <p className="text-[17px] font-bold text-[#3D5A78] text-center" data-rien>{tr("Rien trouvé dans ce que tu as déjà appris.")}</p>}

      {voirMots && motsTrouves.map((g) => (
        <section key={g.cle} className="w-full flex flex-col gap-2" data-groupe={g.cle}>
          <h2 className="titre text-[20px] text-encre px-1">{g.emoji} {g.titreEn}<span className="text-[14px] font-bold text-[#3D5A78]"> · {langue === "es" ? g.titreEs : g.titreFr}</span></h2>
          <div className="grid grid-cols-3 gap-2.5">
            {g.mots.map((m) => (
              <button key={m.en} type="button" data-mot={m.en} onClick={() => dire(m.en)} className="bg-white rounded-[22px] shadow-[0_5px_0_#CFE3F5] px-1.5 py-2.5 flex flex-col items-center gap-1 active:translate-y-1">
                <ImageMot en={m.en} cat={m.cat} taille={64} />
                <span className="titre text-[15px] leading-tight text-encre text-center break-words">{m.en}</span>
                <span className="text-[12px] font-bold leading-tight text-[#3D5A78] text-center">{langue === "es" ? (m.es ?? m.fr) : m.fr}</span>
              </button>
            ))}
          </div>
        </section>
      ))}

      {voirGrammaire && !enRecherche && fiches.length === 0 && nMots > 0 && <p className="text-[16px] font-bold text-[#3D5A78] text-center">{tr("Les règles arriveront ici quand tu commenceras le niveau 5, « My first grammar ».")}</p>}
      {voirGrammaire && fichesTrouvees.map((f) => (
        <section key={f.ile.cle} className="w-full bg-white rounded-[26px] shadow-[0_6px_0_#CFE3F5] px-4 py-4 flex flex-col gap-3" data-fiche={f.ile.cle}>
          <h2 className="titre text-[22px] leading-tight text-encre">{f.ile.emoji} {f.ile.titreEn}<span className="block text-[14px] font-bold text-[#3D5A78]">{langue === "es" ? f.ile.titreEs : f.ile.titreFr}</span></h2>
          <p className="text-[16px] font-bold leading-snug text-encre bg-[#FFF6D6] rounded-[16px] px-3 py-2.5" data-regle>{f.regle[langue]}</p>
          {f.exemples.length > 0 && (
            <ul className="flex flex-col gap-1.5">
              {f.exemples.map((e) => (
                <li key={e.phrase}>
                  <button type="button" data-exemple={e.phrase} onClick={() => dire(e.phrase)} className="w-full rounded-[16px] bg-[#EAF6FF] px-3 py-2 flex items-center gap-2 text-left active:translate-y-0.5">
                    <span aria-hidden="true">🔊</span>
                    <span className="flex-1 leading-tight"><span className="titre text-[18px] text-encre"><Exemple e={e} /></span><span className="block text-[13px] font-bold text-[#3D5A78]">{e[langue]}</span></span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {f.tableaux.map((t) => (
            <div key={t.id} className="rounded-[18px] border-4 border-[#CFE3F5] overflow-hidden" data-tableau={t.id}>
              <p className="titre text-[17px] text-white bg-[#5BA8F0] px-3 py-1.5">{t.titreEn} <span className="text-[13px] font-bold opacity-90">· {langue === "es" ? t.titreEs : t.titreFr}</span></p>
              <ul>
                {t.lignes.map((l, i) => (
                  <li key={l.en}>
                    <button type="button" data-ligne={l.en} onClick={() => dire(l.en)} className={`w-full px-3 py-2 flex items-baseline gap-3 text-left ${i % 2 ? "bg-[#F4FAFF]" : "bg-white"}`}>
                      <span className="titre text-[18px] text-encre flex-1">{l.en}</span>
                      <span className="text-[14px] font-bold text-[#3D5A78]">{l[langue]}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ))}
    </main>
  );
}
