"use client";
/**
 * Histoires.tsx — Deux écrans (ADR-015) :
 * - ListeHistoires : « Stories and songs », toutes ouvertes dès le début (écouter vient avant savoir dire) ;
 * - LecteurHistoire : lecture CONTINUE, comme un livre audio (ADR-018) : chaque page s'affiche pendant qu'on
 *   l'entend, puis la suivante arrive toute seule. Après une page avec une phrase à répéter (`dire`), un
 *   silence laisse l'enfant la redire (« À toi ! »), sans micro (ADR-017). Boutons : pause / reprendre,
 *   recommencer. Rien n'est noté : c'est un moment de plaisir.
 */
import { useTr } from "@/donnees/useTr";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BoutonRetour } from "@/composants/BoutonRetour";
import { BoutonSon } from "@/composants/BoutonSon";
import { ImageMot } from "@/composants/ImageMot";
import { HISTOIRES, type AudioHistoire, type Histoire, type PageHistoire } from "@/contenus/histoires";
import { lireProgres } from "@/donnees/stockage";
import { modeConsigne, type ModeConsigne } from "@/metier/consignes";
import { jouerMelodie, sonFin } from "@/metier/sons";
import { langueFamille } from "@/metier/langue";
import { arreter, direSuite } from "@/metier/voix";
import { Compagnon } from "@/composants/Compagnon";
import { personnaliser } from "@/contenus/histoires-perso";
import { lireCompagnon, prenomDe } from "@/donnees/stockage";
import { hexDe, type ChoixCompagnon } from "@/metier/compagnons";

export function ListeHistoires({ enfant }: { enfant: string }) {
  const tr = useTr(); // textes dans la langue de la famille (useTr.ts)
  // Prénom et compagnon : pour les titres des histoires personnalisées (« Léa at the farm »).
  const [qui, setQui] = useState<{ prenom: string; compagnon: ChoixCompagnon } | null>(null);
  useEffect(() => {
    setQui({ prenom: prenomDe(enfant) ?? "", compagnon: lireCompagnon(enfant) });
  }, [enfant]);
  useEffect(() => {
    const t = setTimeout(() => direSuite([[tr("Choisis une histoire ou une comptine."), tr.langue], ["Stories and songs!", "en"]]), 400);
    return () => clearTimeout(t);
  }, []);
  const bloc = (sorte: Histoire["sorte"], titre: string, sous: string, fond: string, perso = false) => (
    <section className="self-stretch bg-white rounded-[34px] p-4 flex flex-col gap-3 shadow-[0_8px_0_#E3C9F2]">
      <h2 className="titre text-[26px] text-[#2E1A5C] leading-tight">
        {titre} <span className="text-[15px] font-bold text-[#5B3A9E]">· {sous}</span>
      </h2>
      {HISTOIRES.filter((h) => h.sorte === sorte && !!h.perso === perso).map((h0) => (qui ? personnaliser(h0, qui.prenom, qui.compagnon) : h0)).map((h) => (
        <Link key={h.id} href={`/histoires/${enfant}/${h.id}/`} className="flex items-center gap-3 rounded-[24px] p-3 active:translate-y-1" style={{ background: fond }}>
          <span className="w-[60px] h-[60px] rounded-full bg-white flex items-center justify-center text-[34px] shrink-0">{h.emoji}</span>
          <span className="flex flex-col">
            <span className="titre text-[21px] leading-tight text-encre">{h.titreEn}</span>
            <span className="text-[15px] font-bold text-[#3D5A78]">{h.titreFr}</span>
          </span>
        </Link>
      ))}
    </section>
  );
  return (
    <main className="min-h-screen bg-lilas flex flex-col items-center px-4 pt-5 pb-10 gap-4 max-w-[520px] mx-auto w-full">
      <div className="self-stretch flex items-center gap-4">
        <BoutonRetour vers={`/carte/${enfant}/`} />
        <h1 className="titre text-[28px] text-[#2E1A5C]">Stories and songs</h1>
      </div>
      <Link href={`/voiture/${enfant}/`} className="titre self-stretch h-[64px] rounded-full bg-[#123A63] shadow-[0_6px_0_#0A2440] text-white text-[21px] flex items-center justify-center gap-2 active:translate-y-1">
        🚗 Car mode <span className="text-[14px] font-bold opacity-80">{tr("· écouter sans regarder")}</span>
      </Link>
      {qui && qui.prenom && bloc("histoire", "⭐ My stories", tr("les histoires de {0}", qui.prenom), "#FFF6D6", true)}
      {bloc("histoire", "📖 Stories", "histoires", "#FFF1E2")}
      {bloc("comptine", "🎵 Songs", "comptines", "#EAF6FF")}
    </main>
  );
}

/** Silences entre les pages (ms) : assez pour souffler, et pour répéter quand la page le demande. */
const PAUSE_PAGE = 700;
const PAUSE_REPETER = 2600;
const PAUSE_LIGNE_COMPTINE = 250;

const attendre = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Choisit le lecteur : vraie voix enregistrée (conte) ou synthèse vocale du téléphone (comptines). */
export function LecteurHistoire({ enfant, histoire: brute }: { enfant: string; histoire: Histoire }) {
  // Histoire personnalisée : on attend le prénom et le compagnon (lus sur l'appareil) avant de lire.
  const [qui, setQui] = useState<{ prenom: string; compagnon: ChoixCompagnon } | null>(null);
  useEffect(() => {
    setQui({ prenom: prenomDe(enfant) ?? "", compagnon: lireCompagnon(enfant) });
  }, [enfant]);
  if (brute.perso && !qui) return <main className="min-h-screen bg-lilas" />;
  const histoire = brute.perso && qui ? personnaliser(brute, qui.prenom, qui.compagnon) : brute;
  return histoire.audio ? <LecteurConte enfant={enfant} histoire={histoire} audio={histoire.audio} /> : <LecteurSynthese enfant={enfant} histoire={histoire} compagnon={qui?.compagnon} />;
}

/**
 * LecteurConte — lit un enregistrement humain (ADR-019) avec une balise audio. La page affichée suit le temps
 * de lecture (`debut` de chaque page). Boutons : pause / reprendre, recommencer ; toucher une barre de
 * progression saute à la page. Si le téléphone refuse de lancer le son tout seul, le bouton Play reste à toucher.
 */
function LecteurConte({ enfant, histoire, audio }: { enfant: string; histoire: Histoire; audio: AudioHistoire }) {
  const tr = useTr(); // textes dans la langue de la famille (useTr.ts)
  const lecteur = useRef<HTMLAudioElement>(null);
  const [i, setI] = useState(0);
  const [enLecture, setEnLecture] = useState(false);
  const [fini, setFini] = useState(false);
  const [francais, setFrancais] = useState(true);
  /** KARAOKÉ (ADR-034) : part de la ligne déjà chantée (0 à 1), pour allumer les mots au fil de la musique */
  const [part, setPart] = useState(0);
  const src = `${process.env.NEXT_PUBLIC_BASE ?? ""}${audio.fichier}`;
  useEffect(() => {
    void arreter(); // coupe la voix de la liste (« Choisis une histoire »)
    const a = lecteur.current;
    a?.play().catch(() => {}); // refusé par le téléphone : le bouton Play reste disponible
    return () => a?.pause();
  }, []);

  const page = histoire.pages[Math.min(i, histoire.pages.length - 1)];
  const surTemps = () => {
    const t = lecteur.current?.currentTime ?? 0;
    let k = 0;
    histoire.pages.forEach((p, n) => {
      if ((p.debut ?? 0) <= t + 0.05) k = n;
    });
    setI(k);
    // Karaoké : on ne connaît que le début de chaque ligne ; les mots s'allument à vitesse régulière jusqu'à la ligne suivante.
    const debut = histoire.pages[k].debut ?? 0;
    const suite = histoire.pages[k + 1]?.debut ?? lecteur.current?.duration ?? debut + 4;
    setPart(Math.min(1, Math.max(0, (t - debut) / Math.max(0.5, suite - debut))));
  };
  const aller = (k: number) => {
    const a = lecteur.current;
    if (!a) return;
    a.currentTime = histoire.pages[k].debut ?? 0;
    setFini(false);
    setI(k);
    void a.play().catch(() => {});
  };
  const liste = `/histoires/${enfant}/`;
  return (
    <main className="min-h-screen bg-lilas flex flex-col items-center px-5 pt-5 pb-8 gap-4 max-w-[520px] mx-auto w-full">
      <audio
        ref={lecteur}
        src={src}
        preload="auto"
        onPlay={() => { setEnLecture(true); setFini(false); }}
        onPause={() => setEnLecture(false)}
        onTimeUpdate={surTemps}
        onEnded={() => { setEnLecture(false); setFini(true); sonFin(); }}
      />
      <div className="self-stretch flex items-center justify-between gap-3">
        <BoutonRetour vers={liste} />
        <span className="titre text-[19px] text-[#5B3A9E] text-center leading-tight">
          {histoire.emoji} {histoire.titreEn}
        </span>
        <span className="w-[52px]" />
      </div>
      {!fini && (
        <>
          <div className="flex gap-1.5 w-full">
            {histoire.pages.map((_, k) => (
              <button key={k} type="button" aria-label={`Page ${k + 1}`} onClick={() => aller(k)} className="h-5 flex-1 flex items-center">
                <span className={`h-3 w-full rounded-full ${k <= i ? "bg-[#7E57C2]" : "bg-[#DCCFF5]"}`} />
              </button>
            ))}
          </div>
          <div className="w-full bg-white rounded-[40px] shadow-[0_10px_0_#DCCFF5] flex flex-col items-center gap-3 py-6 px-4">
            <span key={i} className="h-[130px] flex items-center justify-center gap-3 saute">
              {page.images.map(([mot, cat], k) => (
                <ImageMot key={`${mot}${k}`} en={mot} cat={cat} taille={page.images.length > 2 ? 80 : page.images.length > 1 ? 105 : 130} />
              ))}
            </span>
            {histoire.sorte === "comptine" ? (
              <span className="titre text-[clamp(22px,6.5vw,28px)] leading-tight text-center" data-karaoke>
                {page.affiche.split(" ").map((mot, k, tous) => (
                  <span key={k} className={k < Math.round(part * tous.length + 0.5) ? "text-[#7E57C2]" : "text-[#C9BDE6]"}>{mot} </span>
                ))}
              </span>
            ) : (
              <span className="titre text-[25px] leading-tight text-encre text-center">{page.affiche}</span>
            )}
            {histoire.sorte === "comptine" && <span className="text-[14px] font-bold text-[#5B3A9E]">🎤 Sing along! · {tr("Chante avec la musique")}</span>}
          </div>
          <div className="w-full bg-white/70 rounded-[26px] px-4 py-3 flex flex-col gap-2 max-h-[200px] overflow-y-auto">
            <p lang="en" className="text-[16px] leading-snug text-encre">{page.anglais}</p>
            {francais && page.francais && <p lang="fr" className="text-[14px] leading-snug text-[#3D5A78]">{page.francais}</p>}
          </div>
          <label className="flex items-center gap-2 self-start text-[14px] font-bold text-[#5B3A9E]">
            <input type="checkbox" className="w-5 h-5" checked={francais} onChange={(e) => setFrancais(e.target.checked)} />
            {tr("Résumé en français")}
          </label>
          <div className="flex items-center gap-4 w-full">
            <button type="button" aria-label="Page précédente" onClick={() => aller(Math.max(i - 1, 0))} className="w-[72px] h-[72px] shrink-0 rounded-full bg-white shadow-[0_6px_0_#DCCFF5] text-[32px] flex items-center justify-center active:translate-y-1">
              ⏮
            </button>
            <button
              type="button"
              onClick={() => (enLecture ? lecteur.current?.pause() : void lecteur.current?.play().catch(() => {}))}
              className={`titre flex-1 h-[72px] rounded-full text-white text-[24px] active:translate-y-1 active:shadow-none ${enLecture ? "bg-[#7E57C2] shadow-[0_7px_0_#4B2F86]" : "bg-feuille shadow-[0_7px_0_#1C6646]"}`}
            >
              {enLecture ? "⏸ Pause" : "▶ Play"}
            </button>
            <button type="button" aria-label="Page suivante" disabled={i + 1 >= histoire.pages.length} onClick={() => aller(i + 1)} className="w-[72px] h-[72px] shrink-0 rounded-full bg-white shadow-[0_6px_0_#DCCFF5] text-[32px] flex items-center justify-center active:translate-y-1 disabled:opacity-30">
              ⏭
            </button>
          </div>
        </>
      )}
      {fini && (
        <div className="flex flex-col items-center gap-5 mt-6 w-full">
          <span className="text-[90px] saute">{histoire.emoji}</span>
          <h2 className="titre text-[44px] text-[#2E1A5C]">The end!</h2>
          <button type="button" onClick={() => aller(0)} className="titre w-full h-[72px] rounded-full bg-feuille shadow-[0_7px_0_#1C6646] text-white text-[28px]">
            🔁 Again!
          </button>
          <Link href={liste} className="titre w-full h-[64px] rounded-full bg-white shadow-[0_6px_0_#DCCFF5] text-[#5B3A9E] text-[24px] flex items-center justify-center">
            📖 More stories
          </Link>
          <p className="text-[13px] text-[#5B3A9E] text-center">{histoire.sorte === "comptine" ? "Sung" : "Read"} by {audio.lecteur} · public domain recording</p>
        </div>
      )}
    </main>
  );
}

function LecteurSynthese({ enfant, histoire, compagnon }: { enfant: string; histoire: Histoire; compagnon?: ChoixCompagnon }) {
  const tr = useTr(); // textes dans la langue de la famille (useTr.ts)
  const [i, setI] = useState(0);
  const [enLecture, setEnLecture] = useState(true);
  const [aToi, setAToi] = useState(false);
  const [mode, setMode] = useState<ModeConsigne>("fr");
  const fin = i >= histoire.pages.length;
  const page: PageHistoire | null = fin ? null : histoire.pages[i];
  const tour = useRef(0); // numéro de lecture : une lecture plus ancienne (pause, retour) s'arrête d'elle-même
  useEffect(() => {
    setMode(modeConsigne(lireProgres(enfant)));
  }, [enfant]);

  // Lit la page i, puis passe toute seule à la suivante. Se relance quand la page ou l'état pause change.
  useEffect(() => {
    const moi = ++tour.current;
    const encore = () => moi === tour.current;
    setAToi(false);
    if (!enLecture) return;
    void (async () => {
      await attendre(350);
      if (!encore()) return;
      if (!page) {
        sonFin();
        await direSuite([[tr("C'est fini ! Bravo !"), tr.langue], ["The end!", "en"]]);
        return;
      }
      if (page.notes) await jouerMelodie(page.notes);
      if (!encore()) return;
      // Famille hispanophone (ADR-035) : la traduction espagnole de la page remplace le français.
      const es = langueFamille() === "es" && page.espagnol;
      await direSuite(es ? page.morceaux.map(([t, l]) => (l === "fr" ? [es, "es"] : [t, l])) : page.morceaux, histoire.sorte === "comptine" ? 0.6 : 0.65);
      if (!encore()) return;
      if (page.dire) {
        setAToi(true);
        await attendre(PAUSE_REPETER);
      } else await attendre(histoire.sorte === "comptine" && !page.notes ? PAUSE_LIGNE_COMPTINE : PAUSE_PAGE);
      if (encore()) setI((x) => x + 1);
    })();
    return () => {
      tour.current += 1;
      void arreter();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- relancer seulement sur la page et la pause
  }, [i, enLecture]);

  const liste = `/histoires/${enfant}/`;
  const recommencer = () => {
    setI(0);
    setEnLecture(true);
  };
  return (
    <main className="min-h-screen bg-lilas flex flex-col items-center px-5 pt-5 pb-8 gap-5 max-w-[520px] mx-auto w-full">
      <div className="self-stretch flex items-center justify-between gap-3">
        <BoutonRetour vers={liste} />
        <span className="titre text-[19px] text-[#5B3A9E] text-center leading-tight">
          {histoire.emoji} {histoire.titreEn}
        </span>
        <span className="w-[52px]" />
      </div>
      {page && (
        <>
          <div className="flex gap-1.5 w-full">
            {histoire.pages.map((_, k) => (
              <span key={k} className={`h-3 flex-1 rounded-full ${k <= i ? "bg-[#7E57C2]" : "bg-[#DCCFF5]"}`} />
            ))}
          </div>
          <div className="w-full bg-white rounded-[40px] shadow-[0_10px_0_#DCCFF5] flex flex-col items-center gap-4 py-8 px-4">
            <span key={i} className="h-[150px] flex items-center justify-center gap-4 saute">
              {page.images.map(([mot, cat]) => {
                const t = page.images.length > 3 ? 68 : page.images.length > 2 ? 90 : page.images.length > 1 ? 120 : 150;
                // « @ami » : le compagnon de l'enfant (histoires personnalisées).
                return mot === "@ami" ? <Compagnon key="@ami" animal={(compagnon ?? { animal: "cat" }).animal} couleur={hexDe(compagnon?.couleur ?? "pink")} taille={t} /> : <ImageMot key={mot + (cat ?? "")} en={mot} cat={cat} taille={t} />;
              })}
            </span>
            <span className="titre text-[26px] leading-tight text-encre text-center">{page.affiche}</span>
            {page.francais && mode !== "en" && <span className="text-[16px] font-bold text-[#5B3A9E] text-center -mt-2">{page.francais}</span>}
          </div>
          <p className={`titre text-[24px] text-[#5B3A9E] h-8 transition-opacity ${aToi ? "opacity-100 saute" : "opacity-0"}`}>
            {mode === "en" ? "Your turn!" : tr("À toi ! Répète !")}
          </p>
          <div className="flex items-center gap-4 w-full">
            <button type="button" aria-label="Recommencer" onClick={recommencer} className="w-[72px] h-[72px] rounded-full bg-white shadow-[0_6px_0_#DCCFF5] text-[32px] flex items-center justify-center active:translate-y-1">
              ⏮
            </button>
            <button
              type="button"
              onClick={() => setEnLecture(!enLecture)}
              className={`titre flex-1 h-[72px] rounded-full text-white text-[24px] active:translate-y-1 active:shadow-none ${enLecture ? "bg-[#7E57C2] shadow-[0_7px_0_#4B2F86]" : "bg-feuille shadow-[0_7px_0_#1C6646]"}`}
            >
              {enLecture ? "⏸ Pause" : "▶ Play"}
            </button>
          </div>
        </>
      )}
      {fin && (
        <div className="flex flex-col items-center gap-5 mt-6 w-full">
          <span className="text-[90px] saute">{histoire.emoji}</span>
          <h2 className="titre text-[44px] text-[#2E1A5C]">The end!</h2>
          <button type="button" onClick={recommencer} className="titre w-full h-[72px] rounded-full bg-feuille shadow-[0_7px_0_#1C6646] text-white text-[28px]">
            🔁 Again!
          </button>
          <Link href={liste} className="titre w-full h-[64px] rounded-full bg-white shadow-[0_6px_0_#DCCFF5] text-[#5B3A9E] text-[24px] flex items-center justify-center">
            📖 More stories
          </Link>
        </div>
      )}
    </main>
  );
}
