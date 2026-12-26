"use client";
/**
 * Bienvenue.tsx — Premier lancement de l'édition PUBLIQUE (ADR-028) : aucun enfant n'existe encore, le parent
 * saisit le prénom (ou un surnom) du premier enfant et son âge, puis l'enfant choisit son compagnon.
 * L'âge ne sert qu'à régler le niveau du jeu (« petit » : 2 dessins, « grand » : 3-4 dessins) ; il n'est PAS
 * enregistré. Dans l'édition famille, cet écran n'apparaît pas (la famille de départ existe déjà).
 * D'autres enfants s'ajoutent ensuite dans l'espace parent (4 au plus).
 */
import { useLangue } from "@/donnees/useLangue";
import { t } from "@/metier/langue";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PRENOM_MAX, type Niveau } from "@/donnees/enfants";
import { ajouterEnfant, ecrireReglagesCommuns, ecrireReglagesEnfant, lireReglagesCommuns } from "@/donnees/stockage";

export function Bienvenue() {
  const router = useRouter();
  const [prenom, setPrenom] = useState("");
  const [niveau, setNiveau] = useState<Niveau>("petit");
  const langue = useLangue();
  function commencer() {
    const profil = ajouterEnfant(prenom);
    if (!profil) return;
    ecrireReglagesEnfant(profil.cle, { niveau });
    router.push(`/compagnon/${profil.cle}/`);
  }
  return (
    <main className="min-h-screen bg-ciel flex flex-col items-center px-6 pt-14 pb-8 gap-6 max-w-[520px] mx-auto w-full" data-ecran="bienvenue">
      <div className="flex flex-col items-center gap-2 mt-4 text-center">
        <p className="titre text-[22px] text-[#2B6CB0] tracking-wide">My Little English World</p>
        <h1 className="titre text-[44px] leading-none text-encre">Welcome!</h1>
        <p className="text-[17px] font-bold text-[#3D5A78]">{t("Bienvenue ! Un parent prépare l’appli en dix secondes.", "¡Bienvenidos! Un adulto prepara la app en diez segundos.", langue)}</p>
        {/* Langue de la famille (ADR-035) : consignes et traductions en français ou en espagnol. */}
        <div className="flex gap-2 mt-1" role="group" aria-label="Langue · Idioma">
          {(["fr", "es"] as const).map((l) => (
            <button key={l} type="button" data-langue={l} aria-pressed={langue === l} onClick={() => ecrireReglagesCommuns({ ...lireReglagesCommuns(), langue: l })} className={`h-11 px-5 rounded-full font-extrabold text-[15px] ${langue === l ? "bg-encre text-white" : "bg-white border-2 border-[#9ACFE3]"}`}>
              {l === "fr" ? "Français" : "Español"}
            </button>
          ))}
        </div>
      </div>
      <form className="w-full bg-white rounded-[30px] p-5 flex flex-col gap-4 shadow-[0_8px_0_#CFE3F5]" onSubmit={(e) => { e.preventDefault(); commencer(); }}>
        <label className="flex flex-col gap-1.5 text-[16px] font-bold" htmlFor="prenom-enfant">
          {t("Prénom ou surnom de l’enfant", "Nombre o apodo del niño", langue)}
          <input id="prenom-enfant" value={prenom} maxLength={PRENOM_MAX} autoComplete="off" onChange={(e) => setPrenom(e.target.value)} className="h-14 px-4 rounded-2xl border-2 border-[#9ACFE3] text-[20px]" />
        </label>
        <fieldset className="flex flex-col gap-1.5">
          <legend className="text-[16px] font-bold mb-1.5">{t("Son âge", "Su edad", langue)}</legend>
          <div className="flex gap-3">
            {([["petit", t("3 à 5 ans", "3 a 5 años", langue)], ["grand", t("6 à 8 ans", "6 a 8 años", langue)]] as const).map(([cle, nom]) => (
              <button key={cle} type="button" aria-pressed={niveau === cle} onClick={() => setNiveau(cle)} className={`flex-1 h-14 rounded-full font-extrabold text-[17px] ${niveau === cle ? "bg-encre text-white" : "border-2 border-[#9ACFE3]"}`}>
                {nom}
              </button>
            ))}
          </div>
        </fieldset>
        <button type="submit" disabled={prenom.trim() === ""} className="titre h-[68px] rounded-full bg-feuille shadow-[0_7px_0_#1C6646] text-white text-[28px] disabled:opacity-40 active:translate-y-1">
          Let&apos;s go!
        </button>
      </form>
      <p className="text-[14px] text-[#3D5A78] text-center">
        {t("Le prénom reste sur cet appareil. Aucune donnée n’est envoyée, il n’y a ni compte ni publicité.", "El nombre se queda en este dispositivo. No se envía ningún dato; no hay cuenta ni publicidad.", langue)}{" "}
        <Link href="/confidentialite/" className="underline font-bold">
          {t("Politique de confidentialité", "Política de privacidad (en francés)", langue)}
        </Link>
      </p>
    </main>
  );
}
