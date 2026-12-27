"use client";
/**
 * Maison.tsx — « My house » : la maison du compagnon (ADR-027).
 * - EN HAUT : la pièce, avec les meubles déjà offerts et le compagnon habillé. Le compagnon GRANDIT avec le total
 *   d'étoiles gagnées (recompenses.ts, AGES) ; une barre montre ce qui manque pour l'âge suivant.
 * - EN BAS : la boutique. Deux rayons : « Clothes » (accessoires à porter) et « Home » (meubles).
 *   Toucher un cadeau qu'on peut payer l'achète (son joyeux, le mot anglais est dit) ; pas assez d'étoiles :
 *   la carte tremble et la voix dit combien il en manque ; déjà acheté : un accessoire se met / s'enlève,
 *   un meuble dit son mot.
 * Les étoiles dépensées ne font PAS rapetisser le compagnon. Il n'y a pas de remboursement (voulu : simple).
 */
import { useTr } from "@/donnees/useTr";
import { useCallback, useEffect, useState } from "react";
import { BoutonRetour } from "@/composants/BoutonRetour";
import { CompagnonHabille } from "@/composants/CompagnonHabille";
import { EnfantInconnu } from "@/composants/EnfantInconnu";
import { lireCompagnon, lireProgres, surChangement, type Progres } from "@/donnees/stockage";
import { useProfil } from "@/donnees/useFamille";
import { hexDe, type ChoixCompagnon } from "@/metier/compagnons";
import { modeConsigne, morceauxConsigne } from "@/metier/consignes";
import { ACCESSOIRES, TOUS_LES_MEUBLES, accessible, accessoiresPortes, acheterCadeau, ageDe, basculerAccessoire, solde, totalEtoiles, type Cadeau } from "@/metier/recompenses";
import { sonBravo, sonEssaieEncore } from "@/metier/sons";
import { direSuite } from "@/metier/voix";

export function Maison({ enfant }: { enfant: string }) {
  const tr = useTr(); // textes dans la langue de la famille (useTr.ts)
  const profil = useProfil(enfant);
  const [progres, setProgres] = useState<Progres | null>(null);
  const [compagnon, setCompagnon] = useState<ChoixCompagnon | null>(null);
  const [rayon, setRayon] = useState<"habits" | "meubles">("habits");
  const [refuse, setRefuse] = useState<string | null>(null);
  const lire = useCallback(() => {
    setProgres(lireProgres(enfant));
    setCompagnon(lireCompagnon(enfant));
  }, [enfant]);
  useEffect(() => {
    lire();
    return surChangement(lire);
  }, [lire]);
  useEffect(() => {
    const t = setTimeout(() => direSuite(morceauxConsigne("maison", modeConsigne(lireProgres(enfant)))), 400);
    return () => clearTimeout(t);
  }, [enfant]);
  if (profil === undefined || !progres || !compagnon) return <main className="min-h-screen bg-[#FFF6D6]" />;
  if (profil === null) return <EnfantInconnu />;

  const mode = modeConsigne(progres);
  const total = totalEtoiles(progres);
  const reste = solde(progres);
  const { age, rang, manque, avancement } = ageDe(total);
  const achats = progres.achats ?? [];
  const portes = accessoiresPortes(progres);
  const direMot = (c: Cadeau) => direSuite(mode === "en" ? [[c.en, "en"]] : [[tr(c.fr), tr.langue], [c.en, "en"]]);

  function toucher(c: Cadeau) {
    if (achats.includes(c.id)) {
      if ("endroit" in c) basculerAccessoire(enfant, c.id);
      return void direMot(c);
    }
    if (acheterCadeau(enfant, c.id)) {
      sonBravo();
      return void direMot(c);
    }
    sonEssaieEncore();
    setRefuse(c.id);
    setTimeout(() => setRefuse(null), 450);
    if ("medailles" in c && c.medailles) return void direSuite([[tr("C'est un cadeau rare. Réussis tes défis de la semaine pour gagner des médailles !"), tr.langue]]);
    const n = c.prix - reste;
    void direSuite([[tr(n > 1 ? "Il te manque {0} étoiles. Joue pour en gagner !" : "Il te manque {0} étoile. Joue pour en gagner !", n), tr.langue]]);
  }

  const liste: Cadeau[] = rayon === "habits" ? ACCESSOIRES : TOUS_LES_MEUBLES; // les cadeaux rares (médailles des défis) sont à la fin
  return (
    <main className="min-h-screen bg-[#FFF6D6] flex flex-col items-center px-4 pt-5 pb-8 gap-4 max-w-[520px] mx-auto w-full">
      <div className="self-stretch flex items-center justify-between">
        <BoutonRetour vers={`/carte/${enfant}/`} />
        <h1 className="titre text-[30px] text-encre">My house</h1>
        <span className="titre h-[52px] px-4 rounded-full bg-white shadow-[0_4px_0_#F1DFA0] text-[22px] text-encre flex items-center gap-1" aria-label={`${reste} étoiles à dépenser`} data-solde={reste}>
          ⭐ {reste}
        </span>
      </div>

      {/* La pièce : mur, sol, tapis ; meubles posés à leurs repères ; compagnon au milieu. */}
      <div className="relative w-full aspect-[4/3] rounded-[30px] overflow-hidden shadow-[0_8px_0_#F1DFA0] bg-[#D9EEFB]">
        {/* Pièce illustrée (ADR-029, choix « 4B ») : papier peint rayé, plinthe, parquet, tapis. Dessin original.
            Le mur s'arrête à 63 % de la hauteur : les repères des meubles (recompenses.ts) en dépendent. */}
        <svg viewBox="0 0 160 120" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 w-full h-full">
          <rect width="160" height="76" fill="#D9EEFB" />
          <g fill="#C7E4F6">
            {[8, 32, 56, 80, 104, 128, 152].map((x) => (
              <rect key={x} x={x} width="8" height="76" />
            ))}
          </g>
          <rect y="72" width="160" height="5" fill="#fff" />
          <rect y="77" width="160" height="43" fill="#E6C08A" />
          <g stroke="#D3A96E" strokeWidth="1.2">
            <path d="M0 88h160M0 100h160M0 111h160" />
            <path d="M30 77v11M90 77v11M130 77v11M60 88v12M110 88v12M20 100v11M80 100v11M140 100v11M50 111v9M120 111v9" />
          </g>
          <ellipse cx="80" cy="106" rx="34" ry="9" fill="#A77BE0" />
          <ellipse cx="80" cy="106" rx="26" ry="6.5" fill="#C9A7F5" />
          <ellipse cx="80" cy="106" rx="16" ry="4" fill="#F4EEFF" />
        </svg>
        {TOUS_LES_MEUBLES.filter((m) => achats.includes(m.id)).map((m) => (
          <button key={m.id} type="button" aria-label={m.fr} onClick={() => direMot(m)} className="absolute leading-none" style={{ left: `${m.x}%`, top: `${m.y}%`, fontSize: `min(${m.taille}vw, ${(m.taille * 520) / 100}px)`, transform: "translate(-50%, -50%)" }}>
            {m.emoji}
          </button>
        ))}
        <span className="absolute left-1/2 bottom-[6%] -translate-x-1/2 saute" data-age={rang}>
          <CompagnonHabille animal={compagnon.animal} couleur={hexDe(compagnon.couleur)} taille={Math.round(150 * age.echelle)} accessoires={portes} etiquette={`Ton ami, ${age.fr}`} />
        </span>
      </div>

      <div className="w-full bg-white rounded-[24px] px-4 py-3 flex flex-col gap-1.5 shadow-[0_5px_0_#F1DFA0]">
        <div className="flex items-baseline justify-between gap-x-3 flex-wrap">
          <span className="titre text-[22px] text-encre">{age.en}</span>
          <span className="text-[14px] font-bold text-[#8A6A00]">
            {manque === null ? tr("Ton ami est un champion !") : tr("{0} · encore {1} ⭐ pour grandir", tr(age.fr), manque)}
          </span>
        </div>
        <div className="h-4 rounded-full bg-[#F6ECC4] overflow-hidden" role="progressbar" aria-valuenow={Math.round(avancement * 100)} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full rounded-full bg-[#F5C842]" style={{ width: `${Math.max(6, avancement * 100)}%` }} />
        </div>
      </div>

      <div className="flex gap-3 w-full">
        {([["habits", "🎀 Clothes"], ["meubles", "🛋️ Home"]] as const).map(([cle, nom]) => (
          <button key={cle} type="button" onClick={() => setRayon(cle)} aria-pressed={rayon === cle} className={`titre flex-1 h-[56px] rounded-full text-[20px] ${rayon === cle ? "bg-encre text-white" : "bg-white text-encre shadow-[0_4px_0_#F1DFA0]"}`}>
            {nom}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-3 w-full">
        {liste.map((c) => {
          const achete = achats.includes(c.id);
          const porte = portes.some((a) => a.id === c.id);
          const payable = accessible(progres, c);
          const rare = "medailles" in c && c.medailles ? c.medailles : 0;
          return (
            <button
              key={c.id}
              type="button"
              data-cadeau={c.id}
              data-etat={achete ? (porte ? "porte" : "achete") : payable ? "payable" : "cher"}
              aria-label={`${c.fr}${achete ? ", déjà à toi" : rare ? `, cadeau rare : ${rare} médailles` : `, ${c.prix} étoiles`}`}
              onClick={() => toucher(c)}
              className={`h-[118px] rounded-[24px] flex flex-col items-center justify-center gap-0.5 border-4 active:translate-y-1 ${refuse === c.id ? "animate-[secoue_0.4s]" : ""} ${
                porte ? "bg-[#DFF5E8] border-feuille" : achete ? "bg-white border-[#CFE3F5]" : payable ? "bg-white border-[#F5C842] shadow-[0_5px_0_#F1DFA0]" : "bg-white/60 border-transparent"
              }`}
            >
              <span className={`text-[40px] leading-none ${!achete && !payable ? "opacity-50" : ""}`}>{c.emoji}</span>
              <span className="text-[13px] font-extrabold text-encre leading-tight text-center px-1">{c.en}</span>
              <span className="titre text-[16px] leading-none text-[#8A6A00]">{achete ? (porte ? "✓ on" : "✓") : rare ? (payable ? "🎁 free" : `🏅 ${rare}`) : `⭐ ${c.prix}`}</span>
            </button>
          );
        })}
      </div>
      {mode !== "en" && <p className="text-[14px] font-bold text-[#8A6A00] text-center">{tr("Gagne des étoiles dans les leçons et les jeux, puis touche un cadeau pour l'offrir à ton ami.")}</p>}
    </main>
  );
}
