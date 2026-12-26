"use client";
/**
 * Enregistreur.tsx — « Je m'enregistre et je m'écoute » (ADR-033) : l'enfant touche le micro, répète le mot,
 * puis entend le MODÈLE suivi de SA voix. Comparer les deux est ce qui fait progresser la prononciation.
 *
 * VIE PRIVÉE (règle du projet : données minimales sur les enfants) : l'enregistrement reste dans la MÉMOIRE de la
 * page ; il n'est ni écrit sur l'appareil, ni envoyé où que ce soit, et il est effacé dès qu'on change de mot ou
 * d'écran. Aucune reconnaissance vocale, aucune note : l'appli ne juge pas la voix de l'enfant.
 * ANDROID : demande la permission « micro » au premier appui (AndroidManifest : RECORD_AUDIO). Si elle est refusée
 * ou si l'appareil n'a pas de micro, le bouton devient gris (l'enfant ne lit pas : pas de message à l'écran ; le
 * tutoriel du parent l'explique) : tout le reste marche.
 * DURÉE : 4 secondes au plus (arrêt automatique), ou un second appui pour arrêter plus tôt.
 * PIÈGE : libère toujours le micro (`piste.stop()`), sinon le témoin d'enregistrement d'Android reste allumé.
 */
import { useEffect, useRef, useState } from "react";
import { arreter, dire } from "@/metier/voix";

const DUREE_MAX = 4000;
type Etat = "repos" | "ecoute" | "relit" | "refuse";

export function Enregistreur({ modele, taille = 72 }: { modele: string; taille?: number }) {
  const [etat, setEtat] = useState<Etat>("repos");
  const magneto = useRef<MediaRecorder | null>(null);
  const flux = useRef<MediaStream | null>(null);
  const adresse = useRef<string | null>(null);
  const minuterie = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lecteur = useRef<HTMLAudioElement | null>(null);

  const liberer = () => {
    if (minuterie.current) clearTimeout(minuterie.current);
    flux.current?.getTracks().forEach((p) => p.stop());
    flux.current = null;
    magneto.current = null;
  };
  const oublier = () => {
    lecteur.current?.pause();
    if (adresse.current) URL.revokeObjectURL(adresse.current);
    adresse.current = null;
  };
  // Changement de mot ou sortie de l'écran : on coupe le micro et on efface l'enregistrement.
  useEffect(() => {
    setEtat((e) => (e === "refuse" ? e : "repos"));
    return () => {
      try { magneto.current?.stop(); } catch { /* déjà arrêté */ }
      liberer();
      oublier();
    };
  }, [modele]);

  async function appui() {
    if (etat === "ecoute") return void magneto.current?.stop();
    if (etat === "relit") return;
    if (typeof MediaRecorder === "undefined" || !navigator.mediaDevices?.getUserMedia) return setEtat("refuse");
    try {
      await arreter();
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      flux.current = s;
      const m = new MediaRecorder(s);
      magneto.current = m;
      const morceaux: Blob[] = [];
      m.ondataavailable = (e) => { if (e.data.size) morceaux.push(e.data); };
      m.onstop = async () => {
        const type = m.mimeType;
        liberer();
        oublier();
        if (!morceaux.length) return setEtat("repos");
        adresse.current = URL.createObjectURL(new Blob(morceaux, { type }));
        setEtat("relit");
        await dire(modele); // d'abord le modèle…
        const a = new Audio(adresse.current ?? undefined); // …puis la voix de l'enfant
        lecteur.current = a;
        const fin = () => setEtat("repos");
        a.onended = fin;
        a.onerror = fin;
        a.play().catch(fin);
      };
      m.start();
      setEtat("ecoute");
      minuterie.current = setTimeout(() => { try { m.stop(); } catch { /* déjà arrêté */ } }, DUREE_MAX);
    } catch {
      liberer();
      setEtat("refuse");
    }
  }

  const fond = etat === "ecoute" ? "#E53935" : etat === "refuse" ? "#B8C4D0" : "#7E57C2";
  return (
    <span className="relative shrink-0 flex flex-col items-center">
      <button type="button" data-micro={etat} onClick={appui} disabled={etat === "refuse"} aria-label={etat === "ecoute" ? "Arrêter l'enregistrement" : etat === "refuse" ? "Micro indisponible : autorise-le dans les réglages du téléphone" : "M'enregistrer et m'écouter"} className={`rounded-full flex items-center justify-center active:translate-y-1 ${etat === "ecoute" ? "animate-pulse" : ""}`} style={{ width: taille, height: taille, background: fond, boxShadow: etat === "refuse" ? "none" : "0 7px 0 rgba(0,0,0,0.25)" }}>
        <svg aria-hidden="true" width={taille / 2} height={taille / 2} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          {etat === "relit" ? <><path d="M3 12h3l4-5v10l-4-5" /><path d="M15 9a4 4 0 0 1 0 6" /><path d="M18 6a8 8 0 0 1 0 12" /></> : <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0" /><path d="M12 18v3" /></>}
        </svg>
      </button>
    </span>
  );
}
