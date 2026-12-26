"use client";
/**
 * SectionSauvegarde.tsx — Espace parent : sauvegarder les progrès ou les passer sur un autre téléphone, sans
 * serveur (sauvegarde.ts, ADR-035). Deux gestes : « Créer le code » (à copier ou à envoyer) et « Restaurer »
 * (coller le code reçu). Restaurer FUSIONNE : rien n'est perdu sur l'appareil qui reçoit.
 */
import { useState } from "react";
import { creerCode, restaurerCode } from "@/metier/sauvegarde";

export function SectionSauvegarde() {
  const [code, setCode] = useState("");
  const [colle, setColle] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const partageable = typeof navigator !== "undefined" && typeof navigator.share === "function";
  async function copier() {
    try {
      await navigator.clipboard.writeText(code);
      setMessage("Code copié. Colle-le dans un message, un e-mail ou une note pour le garder ou l'envoyer.");
    } catch {
      setMessage("Copie impossible ici : sélectionne le code à la main (appui long), puis « Copier ».");
    }
  }
  async function restaurer() {
    const n = await restaurerCode(colle);
    setMessage(n === null ? "Ce code n'est pas valable. Vérifie qu'il est entier : il commence par « MLEW »." : `C'est fait : les progrès de ${n} enfant${n > 1 ? "s" : ""} ont été ajoutés à cet appareil.`);
    if (n !== null) setColle("");
  }
  return (
    <section className="w-full bg-white rounded-[30px] p-5 flex flex-col gap-3 shadow-[0_6px_0_#CFE3F5]" data-sauvegarde>
      <h2 className="titre text-[22px]">Sauvegarde et changement de téléphone</h2>
      <p className="text-[15px] text-[#3D5A78]">
        Les progrès sont enregistrés sur cet appareil seulement. Pour les garder en lieu sûr, ou les passer sur un autre téléphone ou une tablette : crée un code ici, puis colle-le dans l&apos;appli de l&apos;autre appareil. Aucun compte, aucun serveur.
      </p>
      <button type="button" data-creer-code onClick={async () => { setCode(await creerCode()); setMessage(null); }} className="titre self-start h-12 px-6 rounded-full bg-encre text-white text-[18px]">Créer le code de sauvegarde</button>
      {code && (
        <>
          <textarea readOnly value={code} data-code aria-label="Code de sauvegarde" onFocus={(e) => e.currentTarget.select()} className="w-full h-28 p-3 rounded-2xl border-2 border-[#9ACFE3] text-[12px] font-mono break-all select-text" />
          <div className="flex gap-2 flex-wrap">
            <button type="button" onClick={copier} className="h-11 px-5 rounded-full border-2 border-[#9ACFE3] font-bold">Copier le code</button>
            {partageable && <button type="button" onClick={() => navigator.share({ title: "My Little English World", text: code }).catch(() => {})} className="h-11 px-5 rounded-full border-2 border-[#9ACFE3] font-bold">Envoyer…</button>}
          </div>
        </>
      )}
      <label className="text-[15px] font-bold mt-1" htmlFor="code-recu">Restaurer : colle ici un code reçu</label>
      <textarea id="code-recu" value={colle} data-code-recu onChange={(e) => setColle(e.target.value)} placeholder="MLEW1.…" className="w-full h-24 p-3 rounded-2xl border-2 border-[#9ACFE3] text-[12px] font-mono break-all" />
      <button type="button" data-restaurer disabled={colle.trim() === ""} onClick={restaurer} className="self-start h-11 px-5 rounded-full border-2 border-[#9ACFE3] font-bold disabled:opacity-40">Restaurer sur cet appareil</button>
      {message && <p className="text-[15px] font-bold text-[#1F4E6B]" role="status" data-message-sauvegarde>{message}</p>}
      <p className="text-[13px] text-[#3D5A78]">Le code contient les prénoms et les progrès, pas les photos des « mots de la famille ». Restaurer ne supprime rien : pour chaque leçon, le meilleur résultat est gardé.</p>
    </section>
  );
}
