"use client";
/**
 * DireLeMot.tsx — Bouton micro « Say it! » : l'enfant dit le mot, l'appli vérifie sa prononciation.
 *
 * Déroulé : toucher → l'appli se tait et écoute (7 s au plus) → verdict (prononciation.ts, indulgent) :
 *  - bien dit : son joyeux, « Super, c'est bien dit ! » (ou « Well done! »), le bouton devient vert ;
 *  - pas encore : « Presque ! Écoute encore, et réessaie. », puis le mot redit lentement ;
 *  - au 3e essai raté : « On passe au suivant, et on y reviendra plus tard » (on ne bloque JAMAIS la leçon) ;
 *    `onAbandon` prévient la leçon, qui représente le mot à la fin (une fois) et dans les leçons suivantes.
 * Chaque essai est noté (réussi / pas réussi) pour l'espace parent ; aucun son n'est gardé.
 * « J'ai entendu : … » s'affiche en petit, pour le parent qui accompagne.
 * Si le micro est refusé ou absent, le bouton se cache et un message explique quoi faire.
 */
import { useEffect, useState } from "react";
import { enregistrerOral } from "@/donnees/stockage";
import { morceauxConsigne, type ModeConsigne } from "@/metier/consignes";
import { ecouter, ecouteDisponible } from "@/metier/ecoute";
import { evaluer } from "@/metier/prononciation";
import { sonBravo, sonEssaieEncore } from "@/metier/sons";
import { direSuite } from "@/metier/voix";

type Etat = "pret" | "ecoute" | "bien" | "presque" | "abandon" | "indisponible" | "refuse";

export function DireLeMot({ enfant, mot, mode, onAbandon }: { enfant: string; mot: string; mode: ModeConsigne; onAbandon?: () => void }) {
  const [etat, setEtat] = useState<Etat>("pret");
  const [essais, setEssais] = useState(0);
  const [entendu, setEntendu] = useState<string | null>(null);
  const [dispo, setDispo] = useState<boolean | null>(null);
  useEffect(() => {
    void ecouteDisponible().then(setDispo);
  }, []);
  useEffect(() => {
    // Nouveau mot : on repart de zéro.
    setEtat((e) => (e === "refuse" || e === "indisponible" ? e : "pret"));
    setEssais(0);
    setEntendu(null);
  }, [mot]);

  if (dispo === false || etat === "indisponible")
    return <p className="text-[13px] text-[#8A4B14] text-center">Micro indisponible ici : la vérification de la prononciation est désactivée.</p>;
  if (etat === "refuse")
    return <p className="text-[13px] text-[#8A4B14] text-center">Micro refusé. Pour vérifier la prononciation, autorise le micro dans les réglages du téléphone (Applications → My Little English World → Autorisations).</p>;

  async function essayer() {
    setEtat("ecoute");
    setEntendu(null);
    const r = await ecouter();
    if (r.etat === "refuse" || r.etat === "indisponible") return setEtat(r.etat);
    if (r.etat !== "ok") {
      setEtat("pret");
      return void direSuite(morceauxConsigne("rienEntendu", mode));
    }
    const v = evaluer(mot, r.phrases);
    setEntendu(v.entendu);
    enregistrerOral(enfant, mot, v.ok);
    if (v.ok) {
      sonBravo();
      setEtat("bien");
      return void direSuite(morceauxConsigne("bienDit", mode));
    }
    const n = essais + 1;
    setEssais(n);
    sonEssaieEncore();
    if (n >= 3) {
      setEtat("abandon");
      onAbandon?.(); // la leçon remet ce mot plus tard (EcranLecon) : « on y reviendra »
      return void direSuite(morceauxConsigne("continuer", mode));
    }
    setEtat("presque");
    void direSuite([...morceauxConsigne("presque", mode), [mot, "en"]], 0.6);
  }

  const couleur = etat === "bien" ? "bg-feuille shadow-[0_6px_0_#1C6646]" : etat === "ecoute" ? "bg-[#E53935] shadow-[0_6px_0_#9E2420] animate-pulse" : "bg-[#7E57C2] shadow-[0_6px_0_#4E3496]";
  const texte = etat === "ecoute" ? "Je t'écoute…" : etat === "bien" ? "Well done! ⭐" : etat === "presque" ? "Try again!" : etat === "abandon" ? "Later! 👍" : "Say it!";
  return (
    <div className="w-full flex flex-col items-center gap-1">
      <button type="button" disabled={etat === "ecoute"} onClick={() => void essayer()} aria-label="Dire le mot au micro" className={`titre w-full h-[64px] rounded-full text-white text-[24px] flex items-center justify-center gap-3 ${couleur}`}>
        <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 10a7 7 0 0 0 14 0" /><path d="M12 17v5" /></svg>
        {texte}
      </button>
      {entendu && <p className="text-[13px] text-[#8A4B14]">J&apos;ai entendu : « {entendu} »</p>}
    </div>
  );
}
