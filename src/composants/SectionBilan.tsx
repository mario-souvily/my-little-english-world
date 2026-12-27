"use client";
/**
 * SectionBilan.tsx — Espace parent : « Bilan de la semaine » de chaque enfant (ADR-027, calcul dans bilan.ts).
 * Pour les 7 derniers jours : jours joués, leçons finies, mots acquis, mots qui bloquent, et trois phrases
 * anglaises à dire à la maison (avec bouton pour les écouter). Texte en français : c'est pour le parent.
 */
import { traduction } from "@/metier/langue";
import { useTr } from "@/donnees/useTr";
import { useEffect, useState } from "react";
import type { Profil } from "@/donnees/enfants";
import { lireProgres, surChangement } from "@/donnees/stockage";
import { bilanSemaine, type Bilan } from "@/metier/bilan";
import { direSuite } from "@/metier/voix";

export function SectionBilan({ famille }: { famille: Profil[] }) {
  const tr = useTr(); // textes dans la langue de la famille (useTr.ts)
  const [bilans, setBilans] = useState<Record<string, Bilan>>({});
  useEffect(() => {
    // Calculé une fois à l'ouverture (et si les progrès changent) : les phrases ne changent pas à chaque rendu.
    const lire = () => setBilans(Object.fromEntries(famille.map((e) => [e.cle, bilanSemaine(lireProgres(e.cle))])));
    lire();
    return surChangement(lire);
  }, [famille]);
  const liste = (mots: { en: string; fr: string; es?: string }[]) => mots.map((m) => `${m.en} (${traduction(m, tr.langue)})`).join(", ");
  return (
    <section className="w-full bg-white rounded-[30px] p-5 flex flex-col gap-4 shadow-[0_6px_0_#CFE3F5]" data-section="bilan">
      <h2 className="titre text-[22px]">{tr("Bilan de la semaine")}</h2>
      {famille.map((e) => {
        const b = bilans[e.cle];
        if (!b) return null;
        const rien = b.jours === 0 && b.acquis.length === 0 && b.bloquent.length === 0;
        return (
          <div key={e.cle} className="flex flex-col gap-1.5 border-t-2 border-[#EAF2FA] pt-3 first:border-0 first:pt-0" data-bilan={e.cle}>
            <h3 className="titre text-[19px] text-[#2B6CB0]">{e.prenom}</h3>
            {rien ? (
              <p className="text-[15px] text-[#3D5A78]">{tr("Pas encore de partie ces 7 derniers jours.")}</p>
            ) : (
              <>
                <p className="text-[15px]">
                  <b>{b.jours}</b> {tr(b.jours > 1 ? "jours de jeu sur 7" : "jour de jeu sur 7")} · <b>{b.lecons}</b> {tr(b.lecons > 1 ? "leçons finies" : "leçon finie")}
                </p>
                <p className="text-[15px]">
                  ✅ <b>{tr("Mots acquis")} ({b.acquis.length})</b> : {b.acquis.length ? liste(b.acquis) : tr("aucun pour l'instant")}
                </p>
                <p className="text-[15px]">
                  🔁 <b>{tr("Mots à revoir")} ({b.bloquent.length})</b> : {b.bloquent.length ? liste(b.bloquent) : tr("aucun, bravo !")}
                </p>
              </>
            )}
            {b.phrases.length > 0 && (
              <div className="flex flex-col gap-1.5 mt-1">
                <p className="text-[15px] font-bold">{tr("💬 À dire à la maison cette semaine :")}</p>
                {b.phrases.map((ph) => (
                  <button key={ph.en} type="button" onClick={() => direSuite([[ph.en, "en"]])} className="text-left rounded-2xl bg-[#EAF6FF] px-3 py-2 flex items-start gap-2 active:translate-y-0.5">
                    <span aria-hidden="true">🔊</span>
                    <span className="flex flex-col">
                      <span lang="en" className="text-[16px] font-extrabold text-encre">{ph.en}</span>
                      <span className="text-[14px] text-[#3D5A78]">{tr.langue === "es" ? ph.es : ph.fr}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      })}
      <p className="text-[13px] text-[#3D5A78]">{tr("Le bilan se remplit au fil des parties jouées sur cet appareil (et sur les appareils reliés par le partage).")}</p>
    </section>
  );
}
