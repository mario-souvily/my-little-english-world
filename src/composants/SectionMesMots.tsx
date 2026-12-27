"use client";
/**
 * SectionMesMots.tsx — Espace parent : « Les mots de la famille » (ADR-027). Le parent ajoute un mot anglais,
 * sa traduction et une PHOTO (le chat, mamie, la chambre…) ; les enfants les retrouvent dans « Games ».
 *
 * PHOTO : choisie dans la galerie ou prise avec l'appareil photo (champ fichier ordinaire, sans permission
 * spéciale), puis RÉDUITE ici à 320 px de côté (carré centré, JPEG) avant d'être enregistrée : une photo de
 * téléphone ferait plusieurs Mo et remplirait le stockage de l'appli.
 * VIE PRIVÉE : les photos restent sur CET appareil. Elles ne sont jamais envoyées au partage entre appareils
 * (stockage.ts : clé mlew.mesmots, hors instantané). Ne les ajoute pas au partage sans décision de Mario.
 */
import { useTr } from "@/donnees/useTr";
import { useEffect, useRef, useState } from "react";
import { MAX_MES_MOTS, ajouterMonMot, lireMesMots, retirerMonMot, surMesMots, type MonMot } from "@/donnees/stockage";
import { direSuite } from "@/metier/voix";

const COTE = 320;

/** Réduit une image à un carré de COTE px (recadrage centré) et la renvoie en JPEG « data URL ». */
export function reduirePhoto(fichier: Blob): Promise<string> {
  return new Promise((ok, erreur) => {
    const url = URL.createObjectURL(fichier);
    const img = new Image();
    img.onload = () => {
      try {
        const c = document.createElement("canvas");
        c.width = COTE;
        c.height = COTE;
        const cote = Math.min(img.naturalWidth, img.naturalHeight);
        c.getContext("2d")!.drawImage(img, (img.naturalWidth - cote) / 2, (img.naturalHeight - cote) / 2, cote, cote, 0, 0, COTE, COTE);
        ok(c.toDataURL("image/jpeg", 0.8));
      } catch (e) {
        erreur(e);
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      erreur(new Error("image illisible"));
    };
    img.src = url;
  });
}

export function SectionMesMots() {
  const tr = useTr(); // textes dans la langue de la famille (useTr.ts)
  const [mots, setMots] = useState<MonMot[]>([]);
  const [en, setEn] = useState("");
  const [fr, setFr] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const champ = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const lire = () => setMots(lireMesMots());
    lire();
    return surMesMots(lire);
  }, []);
  const plein = mots.length >= MAX_MES_MOTS;

  async function choisir(fichier: File | undefined) {
    setMessage(null);
    if (!fichier) return;
    try {
      setPhoto(await reduirePhoto(fichier));
    } catch {
      setPhoto(null);
      setMessage(tr("Cette image n'a pas pu être lue. Essaie avec une autre photo."));
    }
  }
  function ajouter() {
    if (!photo) return;
    if (mots.some((m) => m.en.toLowerCase() === en.trim().toLowerCase())) return setMessage(tr("Ce mot est déjà dans la liste."));
    if (!ajouterMonMot(en, fr, photo)) return setMessage(tr("Le mot n'a pas pu être enregistré (stockage plein ?). Retire un mot et réessaie."));
    setEn("");
    setFr("");
    setPhoto(null);
    setMessage(null);
    if (champ.current) champ.current.value = "";
  }

  return (
    <section className="w-full bg-white rounded-[30px] p-5 flex flex-col gap-3 shadow-[0_6px_0_#CFE3F5]" data-section="mesmots">
      <h2 className="titre text-[22px]">{tr("Les mots de la famille")}</h2>
      <p className="text-[14px] text-[#3D5A78]">
        {tr("Ajoute vos mots à vous, avec une photo : le chat, mamie, le doudou… Les enfants les retrouvent dans « Games » → « My family words » et dans leur album. Les photos restent sur cet appareil.")}
      </p>
      {mots.length > 0 && (
        <ul className="flex flex-col gap-2">
          {mots.map((m) => (
            <li key={m.id} className="flex items-center gap-3 rounded-2xl bg-[#EAF6FF] p-2" data-mot={m.en}>
              {/* eslint-disable-next-line @next/next/no-img-element -- photo enregistrée sur l'appareil (data URL) */}
              <img src={m.photo} alt="" className="w-14 h-14 rounded-xl object-cover" />
              <span className="flex-1 min-w-0 flex flex-col">
                <span className="titre text-[18px] leading-tight truncate">{m.en}</span>
                <span className="text-[14px] text-[#3D5A78] truncate">{m.fr}</span>
              </span>
              <button type="button" aria-label={`Écouter ${m.en}`} onClick={() => direSuite([[m.en, "en"]])} className="w-11 h-11 rounded-full bg-corail text-white text-[18px]">
                🔊
              </button>
              <button type="button" aria-label={`Retirer ${m.en}`} onClick={() => retirerMonMot(m.id)} className="w-11 h-11 rounded-full border-2 border-[#9ACFE3] text-[18px]">
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
      {plein ? (
        <p className="text-[15px]">{tr("La liste est pleine ({0} mots). Retire un mot pour en ajouter un autre.", MAX_MES_MOTS)}</p>
      ) : (
        <form className="flex flex-col gap-2" onSubmit={(e) => { e.preventDefault(); ajouter(); }}>
          <div className="flex gap-2">
            <label className="sr-only" htmlFor="mot-en">{tr("Mot en anglais")}</label>
            <input id="mot-en" value={en} maxLength={30} placeholder={tr("Mot en anglais (cat)")} onChange={(e) => setEn(e.target.value)} className="flex-1 min-w-0 h-12 px-3 rounded-2xl border-2 border-[#9ACFE3] text-[16px]" />
            <label className="sr-only" htmlFor="mot-fr">{tr("Traduction en français")}</label>
            <input id="mot-fr" value={fr} maxLength={30} placeholder={tr("En français (le chat)")} onChange={(e) => setFr(e.target.value)} className="flex-1 min-w-0 h-12 px-3 rounded-2xl border-2 border-[#9ACFE3] text-[16px]" />
          </div>
          <div className="flex items-center gap-3">
            <label className="h-12 px-4 rounded-full border-2 border-[#9ACFE3] font-bold flex items-center gap-2 cursor-pointer">
              📷 {photo ? tr("Changer la photo") : tr("Choisir une photo")}
              <input ref={champ} type="file" accept="image/*" className="sr-only" onChange={(e) => void choisir(e.target.files?.[0])} />
            </label>
            {/* eslint-disable-next-line @next/next/no-img-element -- aperçu de la photo choisie (data URL) */}
            {photo && <img src={photo} alt="Aperçu de la photo" className="w-14 h-14 rounded-xl object-cover" />}
            <button type="submit" disabled={!photo || en.trim() === ""} className="titre ml-auto h-12 px-6 rounded-full bg-encre text-white text-[18px] disabled:opacity-40">
              {tr("Ajouter")}
            </button>
          </div>
          {en.trim() !== "" && (
            <button type="button" onClick={() => direSuite([[en.trim(), "en"]])} className="self-start text-[14px] font-bold text-[#2B6CB0] underline">
              {tr("🔊 Écouter comment l'appli dira « {0} »", en.trim())}
            </button>
          )}
        </form>
      )}
      {message && <p role="alert" className="text-[15px] font-bold text-corail">{message}</p>}
      <p className="text-[13px] text-[#3D5A78]">{tr(mots.length > 1 ? "{0} mots sur {1}." : "{0} mot sur {1}.", mots.length, MAX_MES_MOTS)} {tr("Il faut au moins 2 mots pour que le jeu s'ouvre.")}</p>
    </section>
  );
}
