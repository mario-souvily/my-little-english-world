"use client";
/**
 * EspaceParent.tsx — Espace parent, protégé par une barrière (multiplication tirée au hasard) :
 * un enfant de 4-6 ans ne peut pas y entrer par hasard. Ce n'est PAS une sécurité contre un adulte :
 * il n'y a rien de secret ici (tout est sur l'appareil).
 *
 * Contenu : pour chaque enfant, niveau (petit 3-4 ans / grand 5-6 ans), progrès (leçons, mots, étoiles,
 * jours joués), mots les plus ratés, remise à zéro (confirmation en deux temps) ;
 * liste des enfants : ajouter (jusqu'à 4), renommer, retirer (ADR-010) ;
 * réglage commun : dire le français pendant la découverte ; test de la voix ;
 * version installée + bouton « Chercher une mise à jour » (ADR-023).
 */
import { useTr } from "@/donnees/useTr";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BoutonRetour } from "@/composants/BoutonRetour";
import { SectionBilan } from "@/composants/SectionBilan";
import { SectionSauvegarde } from "@/composants/SectionSauvegarde";
import { SectionMesMots } from "@/composants/SectionMesMots";
import { Compagnon } from "@/composants/Compagnon";
import { LECONS } from "@/contenus/vocabulaire";
import { MAX_ENFANTS, PRENOM_MAX, type Niveau } from "@/donnees/enfants";
import {
  ajouterEnfant, ecrireReglagesCommuns, effacerTout, ecrireReglagesEnfant, effacerProgres, lireCompagnon, lireProgres, lireReglagesCommuns, lireReglagesEnfant,
  renommerEnfant, retirerEnfant, surChangement,
} from "@/donnees/stockage";
import { useFamille } from "@/donnees/useFamille";
import { hexDe } from "@/metier/compagnons";
import { SectionPartage } from "@/composants/SectionPartage";
import { EDITION_PUBLIQUE } from "@/metier/edition";
import { direSuite } from "@/metier/voix";
import { chercherMiseAJour, JETON_LECTURE, libelleVersion, PAGE_VERSIONS, type EtatVersion } from "@/metier/version";

/** Version installée + bouton qui ouvre la page des versions (ADR-023). Le parent installe l'APK d'un appui, Android l'impose. */
function MiseAJour() {
  // Avec la clé de lecture dans l'APK, on vérifie tout seul à l'ouverture ; sans clé, on garde le simple bouton (ADR-023).
  const [version, setVersion] = useState<EtatVersion>({ etat: "inconnu" });
  const [verifie, setVerifie] = useState(!JETON_LECTURE);
  useEffect(() => {
    if (!JETON_LECTURE) return;
    let actif = true;
    chercherMiseAJour().then((v) => {
      if (!actif) return;
      setVersion(v);
      setVerifie(true);
    });
    return () => {
      actif = false;
    };
  }, []);
  const lien = version.etat === "disponible" ? version.page : PAGE_VERSIONS;
  return (
    <section className="w-full bg-white rounded-[30px] p-5 flex flex-col gap-3 shadow-[0_6px_0_#CFE3F5]">
      <h2 className="titre text-[22px]">Mise à jour de l’appli</h2>
      <p className="text-[16px] text-[#3D5A78]">
        Version installée : <b>{libelleVersion()}</b>.{" "}
        {!verifie && "Vérification en cours…"}
        {verifie && version.etat === "a-jour" && "✅ Tu as la dernière version."}
        {verifie && version.etat === "disponible" && <b>Une nouvelle version est disponible : test-{version.numero}.</b>}
        {verifie && version.etat === "erreur" && "Impossible de vérifier pour l’instant (pas de connexion ?)."}
        {verifie && version.etat === "inconnu" && "Si la page des versions affiche un numéro plus grand, télécharge le fichier « .apk » le plus récent, puis ouvre-le pour l’installer par-dessus : les enfants et leurs progrès sont conservés."}
      </p>
      <a href={lien} target="_blank" rel="noopener noreferrer" className="titre h-[56px] rounded-full bg-[#3B82F6] shadow-[0_6px_0_#2563C7] text-white text-[20px] flex items-center justify-center">
        {version.etat === "disponible" ? "Télécharger la mise à jour" : "Voir les versions"}
      </a>
    </section>
  );
}

/** Confidentialité, crédits et effacement complet (ADR-028). L'effacement demande une confirmation en deux temps. */
function APropos() {
  const tr = useTr(); // textes dans la langue de la famille (useTr.ts)
  const [confirme, setConfirme] = useState(false);
  return (
    <section className="w-full bg-white rounded-[30px] p-5 flex flex-col gap-3 shadow-[0_6px_0_#CFE3F5]" data-section="apropos">
      <h2 className="titre text-[22px]">{tr("Vie privée et à propos")}</h2>
      <p className="text-[15px] text-[#3D5A78]">{tr("Aucune donnée ne quitte cet appareil : pas de compte, pas de publicité, pas de traceur.")}</p>
      <div className="flex flex-wrap gap-3">
        <Link href="/confidentialite/" className="h-12 px-5 rounded-full border-2 border-[#9ACFE3] font-bold flex items-center">{tr("Politique de confidentialité")}</Link>
        <Link href="/credits/" className="h-12 px-5 rounded-full border-2 border-[#9ACFE3] font-bold flex items-center">{tr("Crédits et licences")}</Link>
      </div>
      {!confirme ? (
        <button type="button" onClick={() => setConfirme(true)} className="self-start text-[15px] font-bold text-corail underline">
          {tr("Effacer toutes les données de l’appli…")}
        </button>
      ) : (
        <div className="rounded-2xl bg-[#FFF1EC] p-3 flex flex-col gap-2" role="alert">
          <p className="text-[15px] font-bold">{tr("Tout sera effacé sur cet appareil : enfants, progrès, étoiles, maison, mots de la famille et leurs photos. C’est définitif.")}</p>
          <div className="flex gap-3">
            <button type="button" onClick={() => { effacerTout(); /* rechargement complet voulu : tous les écrans repartent de zéro */ window.location.assign( `${process.env.NEXT_PUBLIC_BASE ?? ""}/`); }} className="h-12 px-5 rounded-full bg-corail text-white font-extrabold">
              {tr("Oui, tout effacer")}
            </button>
            <button type="button" onClick={() => setConfirme(false)} className="h-12 px-5 rounded-full border-2 border-[#9ACFE3] font-bold">
              {tr("Annuler")}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

function Barriere({ onOk }: { onOk: () => void }) {
  const tr = useTr(); // textes dans la langue de la famille (useTr.ts)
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
      <p className="text-[18px] font-bold text-center">{tr("Espace réservé aux parents")}</p>
      <label className="text-[22px] font-extrabold" htmlFor="rep">
        {tr("Combien font {0} × {1} ?", q[0], q[1])}
      </label>
      <input id="rep" inputMode="numeric" autoComplete="off" value={rep} onChange={(e) => setRep(e.target.value.replace(/\D/g, ""))} className="w-32 h-14 text-center text-[26px] rounded-2xl border-2 border-[#9ACFE3]" />
      {faux && <p className="text-corail font-bold">{tr("Ce n'est pas ça, réessaie.")}</p>}
      <button type="submit" className="titre h-14 px-10 rounded-full bg-encre text-white text-[20px]">{tr("Entrer")}</button>
    </form>
  );
}

function FicheEnfant({ cle, prenom, peutRetirer }: { cle: string; prenom: string; peutRetirer: boolean }) {
  const tr = useTr(); // textes dans la langue de la famille (useTr.ts)
  const [, setVersion] = useState(0);
  const [confirmer, setConfirmer] = useState(false);
  const [retrait, setRetrait] = useState(false);
  const [nom, setNom] = useState(prenom); // la fiche est recréée quand le prénom change (clé de FicheEnfant)
  useEffect(() => surChangement(() => setVersion((v) => v + 1)), []);
  const p = lireProgres(cle);
  const niveau = lireReglagesEnfant(cle).niveau;
  const c = lireCompagnon(cle);
  const faites = LECONS.filter((l) => p.lecons[l.id]);
  const mots = faites.reduce((n, l) => n + l.mots.length, 0);
  const etoiles = Object.values(p.lecons).reduce((a, b) => a + b, 0);
  const rates = Object.entries(p.mots).filter(([, s]) => s.ko > s.ok).sort((a, b) => b[1].ko - a[1].ko).slice(0, 6).map(([m]) => m);
  const reglages = lireReglagesEnfant(cle);
  const choisir = (n: Niveau) => ecrireReglagesEnfant(cle, { ...reglages, niveau: n });

  return (
    <section className="w-full bg-white rounded-[30px] p-5 flex flex-col gap-3 shadow-[0_6px_0_#CFE3F5]">
      <div className="flex items-center gap-3">
        <Compagnon animal={c.animal} couleur={hexDe(c.couleur)} taille={56} />
        <h2 className="titre text-[26px]">{prenom}</h2>
      </div>
      <p className="text-[16px]">
        <b>{faites.length}</b> {tr(faites.length > 1 || (tr.langue === "es" && faites.length === 0) ? "leçons sur" : "leçon sur")} {LECONS.length} · <b>{mots}</b> {tr("mots")} · <b>{etoiles}</b> ★ · <b>{p.jours.length}</b> {tr(p.jours.length > 1 || (tr.langue === "es" && p.jours.length === 0) ? "jours de jeu" : "jour de jeu")}
        {p.jours.length > 0 && <> (dernier : {p.jours[p.jours.length - 1].split("-").reverse().join("/")})</>}
      </p>
      {rates.length > 0 && <p className="text-[15px]">À revoir : {rates.join(", ")}</p>}
      <div className="flex flex-col gap-1">
        <span className="text-[15px] font-bold">{tr("Niveau du jeu")}</span>
        <div className="flex gap-2">
          {(["petit", "grand"] as Niveau[]).map((n) => (
            <button key={n} type="button" onClick={() => choisir(n)} aria-pressed={niveau === n} className={`flex-1 h-12 rounded-full font-extrabold border-2 ${niveau === n ? "bg-encre text-white border-encre" : "bg-white border-[#9ACFE3]"}`}>
              {n === "petit" ? tr("Petit · 2 images") : tr("Grand · 3-4 images")}
            </button>
          ))}
        </div>
      </div>
      <label className="flex items-start gap-3 text-[15px]">
        <input type="checkbox" className="w-6 h-6 shrink-0 mt-0.5" data-tout-ouvert={cle} checked={!!reglages.toutOuvert} onChange={(e) => ecrireReglagesEnfant(cle, { ...reglages, toutOuvert: e.target.checked })} />
        <span>
          <b>{tr("Ouvrir tous les niveaux")}</b> {tr("(phrases, dialogues, lire et écrire). Sans cette case, chaque niveau s'ouvre quand la moitié du précédent est faite.")}
        </span>
      </label>
      <form className="flex gap-2 items-center" onSubmit={(e) => { e.preventDefault(); renommerEnfant(cle, nom); }}>
        <label className="sr-only" htmlFor={`nom-${cle}`}>{tr("Prénom")}</label>
        <input id={`nom-${cle}`} value={nom} maxLength={PRENOM_MAX} onChange={(e) => setNom(e.target.value)} className="flex-1 min-w-0 h-11 px-3 rounded-2xl border-2 border-[#9ACFE3] text-[16px]" />
        <button type="submit" disabled={nom.trim() === "" || nom.trim() === prenom} className="h-11 px-4 rounded-full border-2 border-[#9ACFE3] font-bold disabled:opacity-40">{tr("Changer le prénom")}</button>
      </form>
      {!confirmer ? (
        <button type="button" onClick={() => setConfirmer(true)} className="self-start text-[15px] text-corail underline">
          {tr("Remettre les progrès à zéro…")}
        </button>
      ) : (
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-[15px] font-bold">{tr("Effacer tous les progrès de {0} ? (irréversible)", prenom)}</span>
          <button type="button" onClick={() => { effacerProgres(cle); setConfirmer(false); }} className="h-10 px-4 rounded-full bg-corail text-white font-bold">{tr("Oui, effacer")}</button>
          <button type="button" onClick={() => setConfirmer(false)} className="h-10 px-4 rounded-full border-2 border-[#9ACFE3] font-bold">{tr("Annuler")}</button>
        </div>
      )}
      {peutRetirer && (!retrait ? (
        <button type="button" onClick={() => setRetrait(true)} className="self-start text-[15px] text-corail underline">
          {tr("Retirer {0} de l'appli…", prenom)}
        </button>
      ) : (
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-[15px] font-bold">{tr("Retirer {0} et effacer ses progrès ? (irréversible)", prenom)}</span>
          <button type="button" onClick={() => { retirerEnfant(cle); setRetrait(false); }} className="h-10 px-4 rounded-full bg-corail text-white font-bold">{tr("Oui, retirer")}</button>
          <button type="button" onClick={() => setRetrait(false)} className="h-10 px-4 rounded-full border-2 border-[#9ACFE3] font-bold">{tr("Annuler")}</button>
        </div>
      ))}
    </section>
  );
}

/** Ajout d'un enfant : jusqu'à MAX_ENFANTS ; seul le prénom est demandé. */
function AjoutEnfant({ nombre }: { nombre: number }) {
  const tr = useTr(); // textes dans la langue de la famille (useTr.ts)
  const [nom, setNom] = useState("");
  const plein = nombre >= MAX_ENFANTS;
  return (
    <section className="w-full bg-white rounded-[30px] p-5 flex flex-col gap-3 shadow-[0_6px_0_#CFE3F5]">
      <h2 className="titre text-[22px]">{tr("Ajouter un enfant")}</h2>
      {plein ? (
        <p className="text-[15px]">{tr("Les {0} places sont prises. Retire un enfant pour en ajouter un autre.", MAX_ENFANTS)}</p>
      ) : (
        <form className="flex gap-2 items-center" onSubmit={(e) => { e.preventDefault(); if (ajouterEnfant(nom)) setNom(""); }}>
          <label className="sr-only" htmlFor="nouveau-prenom">{tr("Prénom du nouvel enfant")}</label>
          <input id="nouveau-prenom" value={nom} maxLength={PRENOM_MAX} placeholder={tr("Prénom")} onChange={(e) => setNom(e.target.value)} className="flex-1 min-w-0 h-12 px-3 rounded-2xl border-2 border-[#9ACFE3] text-[17px]" />
          <button type="submit" disabled={nom.trim() === ""} className="titre h-12 px-6 rounded-full bg-encre text-white text-[18px] disabled:opacity-40">{tr("Ajouter")}</button>
        </form>
      )}
      <p className="text-[14px] text-[#3D5A78]">{tr(nombre > 1 ? "{0} enfants sur {1}." : "{0} enfant sur {1}.", nombre, MAX_ENFANTS)} {tr("Seul le prénom est enregistré, avec les progrès. Le niveau et le compagnon se règlent ensuite.")}</p>
    </section>
  );
}

export function EspaceParent() {
  const tr = useTr(); // textes dans la langue de la famille (useTr.ts)
  const [ouvert, setOuvert] = useState(false);
  const [direFr, setDireFr] = useState(true);
  const [langue, setLangue] = useState<"fr" | "es">("fr");
  const famille = useFamille() ?? [];
  useEffect(() => {
    const r = lireReglagesCommuns();
    setDireFr(r.direFrancais);
    setLangue(r.langue);
  }, []);
  return (
    <main className="min-h-screen bg-ciel flex flex-col items-center px-5 pt-5 pb-10 gap-4 max-w-[560px] mx-auto w-full">
      <div className="self-stretch flex items-center gap-4">
        <BoutonRetour vers="/" />
        <h1 className="titre text-[30px]">{tr("Espace parent")}</h1>
      </div>
      {!ouvert && <Barriere onOk={() => setOuvert(true)} />}
      {ouvert && (
        <>
          <SectionBilan famille={famille} />
          {famille.map((e) => <FicheEnfant key={`${e.cle}-${e.prenom}`} cle={e.cle} prenom={e.prenom} peutRetirer={famille.length > 1} />)}
          <AjoutEnfant nombre={famille.length} />
          <SectionMesMots />
          <SectionSauvegarde />
          <section className="w-full bg-white rounded-[30px] p-5 flex flex-col gap-3 shadow-[0_6px_0_#CFE3F5]">
            <h2 className="titre text-[22px]">{tr("Sans écran")}</h2>
            <p className="text-[15px] text-[#3D5A78]">{tr("Des cartes de mots à découper, des coloriages avec leurs consignes en anglais et des lignes d'écriture, à imprimer.")}</p>
            <Link href="/imprimer/" data-lien-fiches className="titre self-start h-12 px-6 rounded-full bg-encre text-white text-[18px] flex items-center">{tr("🖨️ Fiches à imprimer")}</Link>
          </section>
          {/* Édition publique (Google Play) : ni partage ni mise à jour hors Play (edition.ts, ADR-028). */}
          {!EDITION_PUBLIQUE && <SectionPartage />}
          {!EDITION_PUBLIQUE && <MiseAJour />}
          <section className="w-full bg-white rounded-[30px] p-5 flex flex-col gap-3 shadow-[0_6px_0_#CFE3F5]">
            <h2 className="titre text-[22px]">{tr("Réglages")}</h2>
            <label className="flex items-center gap-3 text-[16px] font-bold">
              <input type="checkbox" className="w-6 h-6" checked={direFr} onChange={(e) => { setDireFr(e.target.checked); ecrireReglagesCommuns({ ...lireReglagesCommuns(), direFrancais: e.target.checked }); }} />
              {tr("Dire aussi le mot dans la langue de la famille pendant la découverte")}
            </label>
            <div className="flex flex-col gap-1">
              <span className="text-[15px] font-bold">{tr("Langue de la famille (consignes et traductions)")}</span>
              <div className="flex gap-2">
                {(["fr", "es"] as const).map((l) => (
                  <button key={l} type="button" data-langue={l} aria-pressed={langue === l} onClick={() => { setLangue(l); ecrireReglagesCommuns({ ...lireReglagesCommuns(), langue: l }); }} className={`flex-1 h-12 rounded-full font-extrabold border-2 ${langue === l ? "bg-encre text-white border-encre" : "bg-white border-[#9ACFE3]"}`}>
                    {l === "fr" ? "Français" : "Español"}
                  </button>
                ))}
              </div>
              <span className="text-[13px] text-[#3D5A78]">{tr("Les consignes, les traductions et les écrans passent dans cette langue. Les deux pages légales restent en français.")}</span>
            </div>
            <Link href="/tutoriel/" data-lien-tutoriel className="self-start h-12 px-5 rounded-full border-2 border-[#9ACFE3] font-bold flex items-center">{tr("📘 Revoir le tutoriel")}</Link>
            <button type="button" onClick={() => direSuite([[tr("Bonjour !"), tr.langue], ["Hello! How are you?", "en"]])} className="self-start h-12 px-5 rounded-full bg-corail text-white font-extrabold">
              {tr("🔊 Tester la voix")}
            </button>
            <p className="text-[14px] text-[#3D5A78]">
              {tr("Les consignes ne sont pas dites ? Réglages Android → Accessibilité → Synthèse vocale : choisis « Services vocaux Google » et installe la voix de ta langue. Les mots anglais, eux, sont enregistrés dans l'appli.")}{" "}
              {tr("Les progrès sont enregistrés sur cet appareil")}{EDITION_PUBLIQUE ? "." : " ; pour les retrouver sur un autre appareil, utilise « Partager entre appareils »."}
            </p>
          </section>
          <APropos />
        </>
      )}
    </main>
  );
}
