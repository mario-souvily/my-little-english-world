"use client";
/**
 * Aujourdhui.tsx — Le rituel du jour, à l'entrée de l'enfant (maquette « Calendrier ») :
 * « Hello Alessia! Today is Tuesday », la date, le mois, la saison, et « What's the weather like? »
 * (l'enfant touche le temps qu'il fait ; la phrase est dite). Puis « Let's play! » ouvre la carte.
 * Montre aussi la série de jours joués (motivation) et le compagnon.
 */
import { langueFamille } from "@/metier/langue";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BoutonRetour } from "@/composants/BoutonRetour";
import { ImageMot } from "@/composants/ImageMot";
import { motDuJour } from "@/metier/motDuJour";
import { BoutonSon } from "@/composants/BoutonSon";
import { Compagnon } from "@/composants/Compagnon";
import { EnfantInconnu } from "@/composants/EnfantInconnu";
import { lireCompagnon, lireProgres } from "@/donnees/stockage";
import { useProfil } from "@/donnees/useFamille";
import { hexDe, type ChoixCompagnon } from "@/metier/compagnons";
import { modeConsigne, morceauxConsigne, type ModeConsigne, sousTitre } from "@/metier/consignes";
import { direSuite, type Langue } from "@/metier/voix";

const JOURS_FR = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const MOIS_FR = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const SAISONS_FR: Record<string, string> = { Winter: "l'hiver", Spring: "le printemps", Summer: "l'été", Autumn: "l'automne" };
const METEO_FR: Record<string, string> = { sunny: "Il fait beau !", cloudy: "Il y a des nuages !", rainy: "Il pleut !", snowy: "Il neige !" };
// Langue de la famille (ADR-035) : les mêmes textes en espagnol.
const JOURS_ES = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MOIS_ES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const SAISONS_ES: Record<string, string> = { Winter: "el invierno", Spring: "la primavera", Summer: "el verano", Autumn: "el otoño" };
const METEO_ES: Record<string, string> = { sunny: "¡Hace sol!", cloudy: "¡Hay nubes!", rainy: "¡Llueve!", snowy: "¡Nieva!" };
const JOURS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MOIS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const SAISONS: [string, string][] = [["Winter", "❄️"], ["Spring", "🌷"], ["Summer", "☀️"], ["Autumn", "🍂"]];
const METEO: [string, string, string][] = [["sunny", "☀️", "Sunny"], ["cloudy", "☁️", "Cloudy"], ["rainy", "🌧️", "Rainy"], ["snowy", "❄️", "Snowy"]];

function saison(d: Date): [string, string] {
  // Saisons « des enfants » (par mois) : décembre, janvier, février = hiver, etc.
  const m = d.getMonth() + 1;
  if (m >= 3 && m <= 5) return SAISONS[1];
  if (m >= 6 && m <= 8) return SAISONS[2];
  if (m >= 9 && m <= 11) return SAISONS[3];
  return SAISONS[0];
}

/** Entrée de l'enfant : le prénom vient de la liste enregistrée sur l'appareil (ADR-010). */
export function Aujourdhui({ enfant }: { enfant: string }) {
  const profil = useProfil(enfant);
  if (profil === undefined) return <main className="min-h-screen bg-ciel" />;
  if (profil === null) return <EnfantInconnu />;
  return <AujourdhuiPour enfant={enfant} prenom={profil.prenom} />;
}

function AujourdhuiPour({ enfant, prenom }: { enfant: string; prenom: string }) {
  const [compagnon, setCompagnon] = useState<ChoixCompagnon | null>(null);
  const [date, setDate] = useState<Date | null>(null);
  const [jours, setJours] = useState(0);
  const [meteo, setMeteo] = useState<string | null>(null);
  const [mode, setMode] = useState<ModeConsigne>("fr");
  useEffect(() => {
    setCompagnon(lireCompagnon(enfant));
    setDate(new Date());
    const p = lireProgres(enfant);
    setJours(p.jours.length);
    setMode(modeConsigne(p));
  }, [enfant]);
  const jour = date ? JOURS[date.getDay()] : "";
  useEffect(() => {
    if (!jour) return;
    // Le jour est du vocabulaire : en français puis en anglais tant que l'enfant débute, puis anglais seul.
    const d = new Date();
    const fr: [string, Langue][] = [langueFamille() === "es" ? [`¡Hola, ${prenom}! Hoy es ${JOURS_ES[d.getDay()]}.`, "es"] : [`Bonjour ${prenom} ! Aujourd'hui, c'est ${JOURS_FR[d.getDay()]}.`, "fr"]];
    const en: [string, Langue][] = [[`Hello ${prenom}! Today is ${jour}.`, "en"]];
    const t = setTimeout(() => direSuite([...(mode === "en" ? [] : fr), ...en, ...morceauxConsigne("meteo", mode)]), 400);
    return () => clearTimeout(t);
  }, [jour, prenom, mode]);
  if (!date) return <main className="min-h-screen bg-ciel" />;
  const [nomSaison, emojiSaison] = saison(date);
  const mot = motDuJour(date);

  return (
    <main className="min-h-screen bg-ciel flex flex-col items-center px-5 pt-5 pb-8 gap-4 max-w-[520px] mx-auto w-full">
      <div className="self-stretch flex items-center justify-between">
        <BoutonRetour vers="/" />
        <Link href={`/compagnon/${enfant}/`} aria-label="Changer de compagnon" className="flex items-center gap-2">
          {compagnon && <Compagnon animal={compagnon.animal} couleur={hexDe(compagnon.couleur)} taille={60} />}
        </Link>
        <BoutonSon onClick={() => direSuite([[`Today is ${jour}.`, "en"], [`${date.getDate()} ${MOIS[date.getMonth()]}.`, "en"], [`It's ${nomSaison}.`, "en"]])} />
      </div>
      <h1 className="titre text-[38px] leading-none text-encre text-center">Hello {prenom}!</h1>
      <div className="w-full bg-white rounded-[36px] shadow-[0_8px_0_#CFE3F5] flex flex-col items-center py-5 gap-1">
        <span className="text-[18px] font-bold text-[#3D5A78]">Today is…</span>
        <span className="titre text-[44px] leading-none text-corail">{jour}</span>
        {mode !== "en" && <span className="text-[16px] font-bold text-[#3D5A78]">{langueFamille() === "es" ? `Hoy es ${JOURS_ES[date.getDay()]} ${date.getDate()} de ${MOIS_ES[date.getMonth()]} (${SAISONS_ES[nomSaison]})` : `Aujourd'hui, c'est ${JOURS_FR[date.getDay()]} ${date.getDate()} ${MOIS_FR[date.getMonth()]} (${SAISONS_FR[nomSaison]})`}</span>}
        <div className="flex items-center gap-4 mt-2">
          <span className="titre w-[78px] h-[78px] rounded-[22px] bg-[#FFF1E2] flex items-center justify-center text-[44px] text-encre">{date.getDate()}</span>
          <span className="flex flex-col">
            <span className="titre text-[26px] text-encre leading-tight">{MOIS[date.getMonth()]}</span>
            <span className="titre text-[22px] text-[#2B6CB0]">
              {emojiSaison} {nomSaison}
            </span>
          </span>
        </div>
      </div>
      {/* Mot du jour (ADR-030) : le même que sur le widget de l'écran d'accueil du téléphone. */}
      <button type="button" data-mot-du-jour={mot.en} onClick={() => direSuite(mode === "en" ? [[mot.en, "en"]] : [[mot.fr, "fr"], [mot.en, "en"]]) /* le mot du jour vient du fichier du widget : en français */} className="w-full bg-white rounded-[28px] shadow-[0_6px_0_#CFE3F5] flex items-center gap-4 px-4 py-3 active:translate-y-1">
        <ImageMot en={mot.en} cat={mot.cat} taille={72} />
        <span className="flex flex-col items-start min-w-0">
          <span className="text-[15px] font-bold text-[#3D5A78]">Word of the day{mode !== "en" && " · le mot du jour"}</span>
          <span className="titre text-[30px] leading-none text-encre truncate max-w-full">{mot.en}</span>
          {mode !== "en" && <span className="text-[15px] font-bold text-[#3D5A78]">{mot.fr}</span>}
        </span>
        <span aria-hidden="true" className="ml-auto text-[26px]">🔊</span>
      </button>
      <p className="titre text-[22px] text-encre">What&apos;s the weather like?</p>
      {mode !== "en" && <p className="text-[16px] font-bold text-[#3D5A78] -mt-3">{sousTitre("meteo", mode)}</p>}
      <div className="grid grid-cols-4 gap-2 w-full">
        {METEO.map(([cle, emoji, nom]) => (
          <button
            key={cle}
            type="button"
            onClick={() => {
              setMeteo(cle);
              direSuite(mode === "en" ? [[`It's ${cle}!`, "en"]] : [langueFamille() === "es" ? [METEO_ES[cle], "es"] : [METEO_FR[cle], "fr"], [`It's ${cle}!`, "en"]]);
            }}
            className={`rounded-[22px] bg-white py-2 flex flex-col items-center border-4 ${meteo === cle ? "border-[#2B6CB0]" : "border-transparent"} shadow-[0_5px_0_#CFE3F5]`}
          >
            <span className="text-[36px]">{emoji}</span>
            <span className="text-[14px] font-extrabold text-encre">{nom}</span>
          </button>
        ))}
      </div>
      {jours > 0 && <p className="text-[16px] font-bold text-[#3D5A78]">🔥 {jours} jour{jours > 1 ? "s" : ""} de jeu</p>}
      <Link href={`/carte/${enfant}/`} className="titre w-full h-[76px] rounded-full bg-feuille shadow-[0_7px_0_#1C6646] text-white text-[30px] flex items-center justify-center mt-1">
        Let&apos;s play!
      </Link>
    </main>
  );
}
