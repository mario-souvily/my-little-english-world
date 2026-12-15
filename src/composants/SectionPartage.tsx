"use client";
/**
 * SectionPartage.tsx — Dans l'espace parent : relier cet appareil aux autres (code famille, partage.ts).
 * Premier appareil : « Créer un code famille ». Autres appareils : taper ce code dans « J'ai déjà un code ».
 */
import { useEffect, useState } from "react";
import { afficherCode, creerCode, lireCode, lireEtat, normaliserCode, partageConfigure, synchroniser, utiliserCode, type EtatPartage } from "@/donnees/partage";

export function SectionPartage() {
  const [code, setCode] = useState<string | null>(null);
  const [etat, setEtat] = useState<EtatPartage>({ derniere: null, erreur: null });
  const [saisie, setSaisie] = useState("");
  const [occupe, setOccupe] = useState(false);
  const [arret, setArret] = useState(false);
  useEffect(() => {
    const lire = () => {
      setCode(lireCode());
      setEtat(lireEtat());
    };
    lire();
    window.addEventListener("mlew-partage", lire);
    return () => window.removeEventListener("mlew-partage", lire);
  }, []);
  const agir = async (f: () => Promise<void>) => {
    setOccupe(true);
    try {
      await f();
    } finally {
      setOccupe(false);
      setCode(lireCode());
      setEtat(lireEtat());
    }
  };

  return (
    <section className="w-full bg-white rounded-[30px] p-5 flex flex-col gap-3 shadow-[0_6px_0_#CFE3F5]">
      <h2 className="titre text-[22px]">Partager entre appareils</h2>
      {!partageConfigure() ? (
        <p className="text-[15px]">Le partage (téléphone, PC, Clara) arrive dans la prochaine version : la base de données n&apos;est pas encore branchée. En attendant, chaque appareil garde ses propres progrès.</p>
      ) : code ? (
        <>
          <p className="text-[15px]">Code famille de cet appareil (à taper sur les autres appareils, dans cet écran) :</p>
          <p className="titre text-[22px] tracking-wider bg-[#F4EEFF] rounded-2xl px-4 py-3 text-center select-all">{afficherCode(code)}</p>
          <p className="text-[14px] text-[#3D5A78]">
            {etat.erreur
              ? `Dernier essai raté (${etat.erreur}) : vérifie Internet, on réessaie tout seul.`
              : etat.derniere
                ? `Partagé à ${new Date(etat.derniere).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}.`
                : "Pas encore partagé."}
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={occupe} onClick={() => agir(synchroniser)} className="h-11 px-5 rounded-full bg-encre text-white font-extrabold disabled:opacity-50">
              {occupe ? "…" : "Partager maintenant"}
            </button>
            {!arret ? (
              <button type="button" onClick={() => setArret(true)} className="h-11 px-4 text-[14px] underline text-corail">Arrêter le partage ici…</button>
            ) : (
              <button type="button" onClick={() => agir(() => utiliserCode(null)).then(() => setArret(false))} className="h-11 px-4 rounded-full bg-corail text-white font-bold">
                Oui, arrêter sur cet appareil
              </button>
            )}
          </div>
          <p className="text-[13px] text-[#3D5A78]">Garde ce code pour toi : il donne accès aux progrès des enfants. Les progrès restent aussi sur cet appareil.</p>
        </>
      ) : (
        <>
          <p className="text-[15px]">Sur le premier appareil, crée le code. Sur les autres, tape ce même code.</p>
          <button type="button" disabled={occupe} onClick={() => agir(() => utiliserCode(creerCode()))} className="self-start h-12 px-5 rounded-full bg-feuille text-white font-extrabold disabled:opacity-50">
            Créer un code famille
          </button>
          <form
            className="flex flex-wrap gap-2 items-center"
            onSubmit={(e) => {
              e.preventDefault();
              if (normaliserCode(saisie).length >= 20) void agir(() => utiliserCode(saisie));
            }}
          >
            <label htmlFor="code" className="text-[15px] font-bold">J&apos;ai déjà un code :</label>
            <input id="code" autoComplete="off" autoCapitalize="characters" value={saisie} onChange={(e) => setSaisie(e.target.value)} placeholder="ABCD-EFGH-…" className="flex-1 min-w-[200px] h-11 px-3 rounded-xl border-2 border-[#9ACFE3] uppercase" />
            <button type="submit" disabled={occupe || normaliserCode(saisie).length < 20} className="h-11 px-5 rounded-full bg-encre text-white font-extrabold disabled:opacity-40">Relier</button>
          </form>
        </>
      )}
    </section>
  );
}
