"use client";
/**
 * Fiches.tsx — « Fiches à imprimer » (espace parent, ADR-035) : pour continuer l'anglais sans écran.
 *   - Cartes de mots : les mots d'une île, une image et le mot anglais par carte, à découper (jeu de memory, loto,
 *     affichage dans la chambre) ;
 *   - Coloriages : les six dessins du jeu de coloriage, avec leurs consignes en anglais ;
 *   - Écriture : les lettres en gris clair, à repasser au crayon.
 * IMPRESSION : bouton « Imprimer » (imprimer.ts : service d'impression d'Android, ou boîte du navigateur sur PC).
 * Mise en page papier : classes « feuille » et « non-imprime », règles @media print de globals.css.
 * Les images sont celles de l'appli (Fluent Emoji, licence MIT : l'impression pour la famille est permise).
 */
import { useState } from "react";
import { BoutonRetour } from "@/composants/BoutonRetour";
import { ImageMot } from "@/composants/ImageMot";
import { COLORIAGES, consigneZone } from "@/contenus/jeux-plus";
import { ILES } from "@/contenus/vocabulaire";
import { imprimer } from "@/metier/imprimer";
import { traduction } from "@/metier/langue";
import { useLangue } from "@/donnees/useLangue";

type Sorte = "cartes" | "coloriages" | "ecriture";
const LETTRES = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const paquets = <T,>(l: T[], n: number): T[][] => Array.from({ length: Math.ceil(l.length / n) }, (_, i) => l.slice(i * n, i * n + n));

export function Fiches() {
  const [sorte, setSorte] = useState<Sorte>("cartes");
  const [ile, setIle] = useState(ILES[1].cle);
  const [echec, setEchec] = useState(false);
  const choisie = ILES.find((i) => i.cle === ile) ?? ILES[0];
  const mots = choisie.lecons.flatMap((l) => l.mots);
  const langue = useLangue();
  const bouton = (s: Sorte, nom: string) => (
    <button type="button" data-fiche={s} onClick={() => setSorte(s)} aria-pressed={sorte === s} className={`flex-1 min-h-12 px-2 rounded-full font-extrabold border-2 ${sorte === s ? "bg-encre text-white border-encre" : "bg-white border-[#9ACFE3]"}`}>{nom}</button>
  );
  return (
    <main className="min-h-screen bg-ciel flex flex-col items-center px-5 pt-5 pb-10 gap-4 max-w-[760px] mx-auto w-full" data-fiches={sorte}>
      <div className="non-imprime self-stretch flex flex-col gap-3">
        <div className="flex items-center gap-4">
          <BoutonRetour vers="/parents/" />
          <h1 className="titre text-[28px]">Fiches à imprimer</h1>
        </div>
        <div className="flex gap-2">{bouton("cartes", "Cartes de mots")}{bouton("coloriages", "Coloriages")}{bouton("ecriture", "Écriture")}</div>
        {sorte === "cartes" && (
          <label className="flex flex-col gap-1 text-[15px] font-bold">
            Île
            <select value={ile} data-choix-ile onChange={(e) => setIle(e.target.value)} className="h-12 px-3 rounded-2xl border-2 border-[#9ACFE3] bg-white text-[16px]">
              {ILES.map((i) => <option key={i.cle} value={i.cle}>{i.titreEn} · {i.titreFr}</option>)}
            </select>
          </label>
        )}
        <button type="button" data-imprimer onClick={async () => setEchec(!(await imprimer(`My Little English World - ${sorte}`)))} className="titre h-14 rounded-full bg-feuille shadow-[0_6px_0_#1C6646] text-white text-[22px] active:translate-y-1">🖨️ Imprimer</button>
        {echec && <p className="text-[15px] font-bold text-corail" role="status">L&apos;impression n&apos;a pas pu être lancée sur cet appareil. Ouvre l&apos;appli sur un ordinateur, ou vérifie qu&apos;un service d&apos;impression est installé.</p>}
        <p className="text-[14px] text-[#3D5A78]">Aperçu ci-dessous. Sur le téléphone, « Enregistrer en PDF » permet d&apos;envoyer la fiche à une imprimante plus tard.</p>
      </div>

      {sorte === "cartes" && paquets(mots, 12).map((page, p) => (
        <section key={p} className="feuille w-full bg-white rounded-[20px] p-4">
          <h2 className="titre text-[20px] text-encre mb-3">{choisie.emoji} {choisie.titreEn} <span className="text-[14px] font-bold text-[#3D5A78]">· {choisie.titreFr} · My Little English World</span></h2>
          <div className="grid grid-cols-3 gap-0">
            {page.map((m) => (
              <div key={m.en} className="carte flex flex-col items-center justify-center gap-1 p-3 border border-dashed border-[#9AA8B8] text-center" style={{ minHeight: 150 }}>
                <ImageMot en={m.en} cat={m.cat} taille={84} />
                <span className="titre text-[19px] leading-tight text-encre">{m.en}</span>
                <span className="text-[12px] text-[#3D5A78]">{traduction(m, langue)}</span>
              </div>
            ))}
          </div>
        </section>
      ))}

      {sorte === "coloriages" && COLORIAGES.map((c) => (
        <section key={c.id} className="feuille w-full bg-white rounded-[20px] p-4 flex flex-col items-center gap-3">
          <h2 className="titre text-[24px] text-encre self-start">{c.titreEn} <span className="text-[14px] font-bold text-[#3D5A78]">· {c.titreFr}</span></h2>
          <svg viewBox="0 0 300 300" className="w-full max-w-[520px]" role="img" aria-label={c.titreFr}>
            {c.zones.map((z) => <g key={z.id} fill="#FFFFFF" stroke="#111111" strokeWidth="3" strokeLinejoin="round">{z.formes.map((d, k) => <path key={k} d={d} />)}</g>)}
          </svg>
          <ol className="self-start text-[17px] leading-relaxed list-decimal pl-6">
            {c.zones.map((z) => <li key={z.id}>{consigneZone(z)} <span className="text-[13px] text-[#3D5A78]">({z[langue]})</span></li>)}
          </ol>
        </section>
      ))}

      {sorte === "ecriture" && paquets(LETTRES, 7).map((groupe, p) => (
        <section key={p} className="feuille w-full bg-white rounded-[20px] p-4 flex flex-col gap-1">
          <h2 className="titre text-[20px] text-encre mb-1">Write the letters <span className="text-[14px] font-bold text-[#3D5A78]">· Repasse sur les lettres, puis écris-les tout seul</span></h2>
          {groupe.map((l) => (
            <div key={l} className="flex items-end gap-3 border-b-2 border-[#9AA8B8] pb-1" style={{ minHeight: 86 }}>
              {[0, 1, 2].map((k) => <span key={k} className="titre leading-none text-[#C9D3DE]" style={{ fontSize: 62 }}>{l}{l.toLowerCase()}</span>)}
            </div>
          ))}
        </section>
      ))}
    </main>
  );
}
