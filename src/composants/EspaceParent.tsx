"use client";
/**
 * EspaceParent.tsx — Espace parent, protégé par une barrière (multiplication tirée au hasard) :
 * un enfant de 4-6 ans ne peut pas y entrer par hasard. Ce n'est PAS une sécurité contre un adulte :
 * il n'y a rien de secret ici (tout est sur l'appareil).
 *
 * Contenu : pour chaque enfant, niveau (petit 3-4 ans / grand 5-6 ans), progrès (leçons, mots, étoiles,
 * jours joués), mots les plus ratés, remise à zéro (confirmation en deux temps) ;
 * réglage commun : dire le français pendant la découverte ; test de la voix.
 */
import { useEffect, useState } from "react";
import { BoutonRetour } from "@/composants/BoutonRetour";
import { Compagnon } from "@/composants/Compagnon";
import { LECONS } from "@/contenus/vocabulaire";
import { ENFANTS, type Niveau } from "@/donnees/enfants";
import {
  ecrireReglagesCommuns, ecrireReglagesEnfant, effacerProgres, lireCompagnon, lireProgres, lireReglagesCommuns, lireReglagesEnfant, surChangement,
} from "@/donnees/stockage";
import { hexDe } from "@/metier/compagnons";
import { SectionPartage } from "@/composants/SectionPartage";
import { direSuite } from "@/metier/voix";

function Barriere({ onOk }: { onOk: () => void }) {
  const [q, setQ] = useState<[number, number] | null>(null);
  const [rep, setRep] = useState("");
  const [faux, setFaux] = useState(false);
  useEffect(() => setQ([3 + Math.floor(Math.random() * 7), 3 + Math.floor(Math.random() * 7)]), []);
  if (!q) return null;
  return (
    <form
      className="w-full bg-white rounded-[30px] p-6 flex flex-col gap-4 items-center shadow-[0_6px_0_#CFE3F5]"
      onSubmit={(e) => {
        e.preventDefault();
        if (Number(rep) === q[0] * q[1]) onOk();
        else {
          setFaux(true);
          setRep("");
          setQ([3 + Math.floor(Math.random() * 7), 3 + Math.floor(Math.random() * 7)]);
        }
      }}
    >
      <p className="text-[18px] font-bold text-center">Espace réservé aux parents</p>
      <label className="text-[22px] font-extrabold" htmlFor="rep">
        Combien font {q[0]} × {q[1]} ?
      </label>
      <input id="rep" inputMode="numeric" autoComplete="off" value={rep} onChange={(e) => setRep(e.target.value.replace(/\D/g, ""))} className="w-32 h-14 text-center text-[26px] rounded-2xl border-2 border-[#9ACFE3]" />
      {faux && <p className="text-corail font-bold">Ce n&apos;est pas ça, réessaie.</p>}
      <button type="submit" className="titre h-14 px-10 rounded-full bg-encre text-white text-[20px]">Entrer</button>
    </form>
  );
}

function FicheEnfant({ cle, prenom }: { cle: string; prenom: string }) {
  const [, setVersion] = useState(0);
  const [confirmer, setConfirmer] = useState(false);
  useEffect(() => surChangement(() => setVersion((v) => v + 1)), []);
  const p = lireProgres(cle);
  const niveau = lireReglagesEnfant(cle).niveau;
  const c = lireCompagnon(cle);
  const faites = LECONS.filter((l) => p.lecons[l.id]);
  const mots = faites.reduce((n, l) => n + l.mots.length, 0);
  const etoiles = Object.values(p.lecons).reduce((a, b) => a + b, 0);
  const aDire = Object.entries(p.oral ?? {}).filter(([, s]) => s.ko > s.ok).sort((a, b) => b[1].ko - a[1].ko).slice(0, 8).map(([m]) => m);
  const bienDits = Object.values(p.oral ?? {}).filter((s) => s.ok > 0).length;
  const rates = Object.entries(p.mots).filter(([, s]) => s.ko > s.ok).sort((a, b) => b[1].ko - a[1].ko).slice(0, 6).map(([m]) => m);
  const choisir = (n: Niveau) => ecrireReglagesEnfant(cle, { niveau: n });

  return (
    <section className="w-full bg-white rounded-[30px] p-5 flex flex-col gap-3 shadow-[0_6px_0_#CFE3F5]">
      <div className="flex items-center gap-3">
        <Compagnon animal={c.animal} couleur={hexDe(c.couleur)} taille={56} />
        <h2 className="titre text-[26px]">{prenom}</h2>
      </div>
      <p className="text-[16px]">
        <b>{faites.length}</b> leçon{faites.length > 1 ? "s" : ""} sur {LECONS.length} · <b>{mots}</b> mots · <b>{etoiles}</b> ★ · <b>{p.jours.length}</b> jour{p.jours.length > 1 ? "s" : ""} de jeu
        {p.jours.length > 0 && <> (dernier : {p.jours[p.jours.length - 1].split("-").reverse().join("/")})</>}
      </p>
      {rates.length > 0 && <p className="text-[15px]">À revoir : {rates.join(", ")}</p>}
      {(bienDits > 0 || aDire.length > 0) && (
        <p className="text-[15px]">
          Prononciation : {bienDits} mot{bienDits > 1 ? "s" : ""} bien dit{bienDits > 1 ? "s" : ""}
          {aDire.length > 0 && <> · à travailler : {aDire.join(", ")}</>}
        </p>
      )}
      <div className="flex flex-col gap-1">
        <span className="text-[15px] font-bold">Niveau du jeu</span>
        <div className="flex gap-2">
          {(["petit", "grand"] as Niveau[]).map((n) => (
            <button key={n} type="button" onClick={() => choisir(n)} aria-pressed={niveau === n} className={`flex-1 h-12 rounded-full font-extrabold border-2 ${niveau === n ? "bg-encre text-white border-encre" : "bg-white border-[#9ACFE3]"}`}>
              {n === "petit" ? "Petit · 2 images" : "Grand · 3-4 images"}
            </button>
          ))}
        </div>
      </div>
      {!confirmer ? (
        <button type="button" onClick={() => setConfirmer(true)} className="self-start text-[15px] text-corail underline">
          Remettre les progrès à zéro…
        </button>
      ) : (
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-[15px] font-bold">Effacer tous les progrès de {prenom} ? (irréversible)</span>
          <button type="button" onClick={() => { effacerProgres(cle); setConfirmer(false); }} className="h-10 px-4 rounded-full bg-corail text-white font-bold">Oui, effacer</button>
          <button type="button" onClick={() => setConfirmer(false)} className="h-10 px-4 rounded-full border-2 border-[#9ACFE3] font-bold">Annuler</button>
        </div>
      )}
    </section>
  );
}

export function EspaceParent() {
  const [ouvert, setOuvert] = useState(false);
  const [direFr, setDireFr] = useState(true);
  const [micro, setMicro] = useState(true);
  useEffect(() => {
    const r = lireReglagesCommuns();
    setDireFr(r.direFrancais);
    setMicro(r.verifierPrononciation);
  }, []);
  return (
    <main className="min-h-screen bg-ciel flex flex-col items-center px-5 pt-5 pb-10 gap-4 max-w-[560px] mx-auto w-full">
      <div className="self-stretch flex items-center gap-4">
        <BoutonRetour vers="/" />
        <h1 className="titre text-[30px]">Espace parent</h1>
      </div>
      {!ouvert && <Barriere onOk={() => setOuvert(true)} />}
      {ouvert && (
        <>
          {ENFANTS.map((e) => <FicheEnfant key={e.cle} cle={e.cle} prenom={e.prenom} />)}
          <SectionPartage />
          <section className="w-full bg-white rounded-[30px] p-5 flex flex-col gap-3 shadow-[0_6px_0_#CFE3F5]">
            <h2 className="titre text-[22px]">Réglages</h2>
            <label className="flex items-center gap-3 text-[16px] font-bold">
              <input type="checkbox" className="w-6 h-6" checked={direFr} onChange={(e) => { setDireFr(e.target.checked); ecrireReglagesCommuns({ direFrancais: e.target.checked, verifierPrononciation: micro }); }} />
              Dire aussi le mot en français pendant la découverte
            </label>
            <label className="flex items-center gap-3 text-[16px] font-bold">
              <input type="checkbox" className="w-6 h-6" checked={micro} onChange={(e) => { setMicro(e.target.checked); ecrireReglagesCommuns({ direFrancais: direFr, verifierPrononciation: e.target.checked }); }} />
              Vérifier la prononciation au micro (« Say it! »)
            </label>
            <p className="text-[13px] text-[#3D5A78]">
              Le micro utilise la reconnaissance vocale du téléphone (Google) ou du navigateur : la voix de l&apos;enfant peut être envoyée à ce service pour être transcrite. L&apos;appli ne garde aucun son, seulement « bien dit / pas encore » par mot. Décoche pour ne jamais utiliser le micro.
            </p>
            <button type="button" onClick={() => direSuite([["Bonjour !", "fr"], ["Hello! How are you?", "en"]])} className="self-start h-12 px-5 rounded-full bg-corail text-white font-extrabold">
              🔊 Tester la voix
            </button>
            <p className="text-[14px] text-[#3D5A78]">
              Pas de son sur le téléphone ? Réglages Android → Accessibilité → Synthèse vocale : choisis « Services vocaux Google » et installe la voix anglaise (Royaume-Uni).
              Les progrès sont enregistrés sur cet appareil ; pour les retrouver sur un autre appareil, utilise « Partager entre appareils ».
            </p>
          </section>
        </>
      )}
    </main>
  );
}
