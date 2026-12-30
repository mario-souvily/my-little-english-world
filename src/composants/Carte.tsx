"use client";
/**
 * Carte.tsx — « Where to? » : les îles (catégories) et leurs leçons.
 * Une leçon s'ouvre quand la précédente a au moins une étoile (vocabulaire.ts, estOuverte) :
 * l'enfant avance du plus facile au plus difficile. Les leçons faites peuvent être refaites.
 * La prochaine leçon à faire est mise en avant et la carte défile jusqu'à elle.
 * EN HAUT : les huit « coins » de l'enfant, dont « Training » (entraînement libre) et « Memo » (ADR-041).
 * EN BAS de chaque niveau : la carte du BILAN de fin de niveau (ADR-041) : cadenas tant que la moitié du niveau n'est
 * pas faite, bouton jaune quand il peut être passé, coupe et étoiles quand il est réussi. Règles : parcours.ts.
 */
import { useLangue } from "@/donnees/useLangue";
import { t } from "@/metier/langue";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BoutonRetour } from "@/composants/BoutonRetour";
import { CompagnonHabille } from "@/composants/CompagnonHabille";
import { GROUPES, NIVEAUX, QUESTIONS_BILAN, bilanDisponible, bilanQuiOuvre, bilanReussi, estDeSaison, estOuverte, idBilan, lienEtape, niveauDe, niveauOuvert, prochaineEtape, resteAvantBilan } from "@/contenus/parcours";
import { LECONS } from "@/contenus/vocabulaire";
import { lireCompagnon, lireProgres, lireReglagesEnfant, surChangement, type Progres } from "@/donnees/stockage";
import { hexDe, type ChoixCompagnon } from "@/metier/compagnons";
import { modeConsigne, morceauxConsigne, sousTitre } from "@/metier/consignes";
import { allureDe, imageMaison, maisonDe, solde, totalEtoiles } from "@/metier/recompenses";
import { dire, direSuite } from "@/metier/voix";

export function Carte({ enfant }: { enfant: string }) {
  const [progres, setProgres] = useState<Progres | null>(null);
  const [compagnon, setCompagnon] = useState<ChoixCompagnon | null>(null);
  const cible = useRef<HTMLAnchorElement | null>(null);
  const [toutOuvert, setToutOuvert] = useState(false);
  const langue = useLangue();
  /** onglet choisi : 1 à 4 = niveau, 0 = îles de saison ; null = pas encore choisi (on montre le niveau de la prochaine leçon) */
  const [onglet, setOnglet] = useState<number | null>(null);
  useEffect(() => {
    const lire = () => {
      setProgres(lireProgres(enfant));
      setCompagnon(lireCompagnon(enfant));
      setToutOuvert(!!lireReglagesEnfant(enfant).toutOuvert);
    };
    lire();
    return surChangement(lire);
  }, [enfant]);
  useEffect(() => {
    if (progres) cible.current?.scrollIntoView({ block: "center" });
  }, [progres, onglet]);
  const dejaDit = useRef(false);
  useEffect(() => {
    if (!progres || dejaDit.current) return;
    dejaDit.current = true; // la consigne n'est dite qu'à l'arrivée sur la carte, pas à chaque mise à jour
    const t = setTimeout(() => direSuite(morceauxConsigne("carte", modeConsigne(progres))), 500);
    return () => clearTimeout(t);
  }, [progres]);

  if (!progres) return <main className="min-h-screen bg-[#BFE6F5]" />;
  const prochaine = prochaineEtape(progres.lecons, toutOuvert);
  const niveauVu = onglet ?? (prochaine ? niveauDe(prochaine.id) : 1);
  const saison = GROUPES.filter((g) => estDeSaison(g));
  const groupes = GROUPES.filter((g) => (niveauVu === 0 ? g.bonus : !g.bonus && g.niveau === niveauVu));
  const niveauFerme = niveauVu > 0 && !niveauOuvert(niveauVu, progres.lecons, toutOuvert);
  const st = sousTitre("carte", modeConsigne(progres));
  const motsAppris = LECONS.filter((l) => progres.lecons[l.id]).reduce((n, l) => n + l.mots.length, 0);

  return (
    <main className="min-h-screen bg-[#BFE6F5] flex flex-col items-center px-4 pt-5 pb-10 gap-4 max-w-[520px] mx-auto w-full">
      <div className="self-stretch flex items-center justify-between sticky top-[env(safe-area-inset-top)] z-10 bg-[#BFE6F5]/90 py-2">
        <BoutonRetour vers={`/enfant/${enfant}/`} />
        <h1 className="titre text-[32px] text-encre">Where to?</h1>
        <Link href={`/compagnon/${enfant}/`} aria-label="Changer de compagnon" className="w-[56px] h-[56px] rounded-full bg-white flex items-center justify-center shadow-[0_4px_0_#9ACFE3]">
          {compagnon && <CompagnonHabille animal={compagnon.animal} couleur={hexDe(compagnon.couleur)} taille={46} {...allureDe(progres)} />}
        </Link>
      </div>

      {st && <p className="text-[16px] font-bold text-[#1F4E6B] -mt-2 text-center">{st}</p>}
      {/* Les huit « coins » de l'enfant (ADR-027, ADR-030, ADR-041) : histoires, jeux, entraînement, mémo, chasse au trésor, maison, album, défis. */}
      <div className="grid grid-cols-4 gap-2 self-stretch" data-coins>
        {(
          [
            [`/histoires/${enfant}/`, "📖", "Stories", "#7E57C2", "#4E3496"],
            [`/jeux/${enfant}/`, "🎮", "Games", "#F08A3C", "#B85F1C"],
            [`/revision/${enfant}/`, "💪", "Training", "#EF5350", "#B93A38"],
            [`/memo/${enfant}/`, "📝", "Memo", "#0E9F9A", "#0A7672"],
            [`/chasse/${enfant}/`, "🔎", "Treasure hunt", "#E0A100", "#A87900"],
            [`/maison/${enfant}/`, "🏠", "My house", "#26875C", "#1C6646"],
            [`/album/${enfant}/`, "📒", "Stickers", "#EC407A", "#AD1457"],
            [`/defis/${enfant}/`, "🏅", "Challenges", "#3B82F6", "#2563C7"],
          ] as const
        ).map(([vers, emoji, nom, fond, ombre]) => (
          <Link key={vers} href={vers} className="titre h-[80px] rounded-[22px] px-0.5 text-white flex flex-col items-center justify-center gap-1 active:translate-y-1" style={{ background: fond, boxShadow: `0 6px 0 ${ombre}` }}>
            {nom === "My house" ? (
              // La maison vue de dehors grandit avec les étoiles gagnées (ADR-040, M5) : cabane, maison, maison avec jardin, château.
              // eslint-disable-next-line @next/next/no-img-element -- export statique : dessin déjà à la bonne taille
              <img src={imageMaison(maisonDe(totalEtoiles(progres)).maison.id)} alt="" draggable={false} className="w-[36px] h-[36px] -my-1 select-none" data-maison={maisonDe(totalEtoiles(progres)).rang} />
            ) : (
              <span className="text-[28px] leading-none">{emoji}</span>
            )}
            <span className="text-[clamp(11px,3.3vw,14px)] leading-[1.05] text-center">{nom}</span>
          </Link>
        ))}
      </div>
      <p className="titre text-[18px] text-[#1F4E6B] -mb-2" data-etoiles={solde(progres)}>
        ⭐ {solde(progres)} · {motsAppris} words
      </p>

      {/* Les niveaux (ADR-032) : un onglet par niveau, plus les îles de saison. */}
      <div className="self-stretch grid grid-cols-3 gap-1.5" role="tablist" aria-label="Niveaux">
        {[...NIVEAUX.map((n) => ({ n: n.n as number, emoji: n.emoji, nom: n.titreEn })), { n: 0, emoji: saison[0]?.emoji ?? "🎉", nom: "Seasons" }].map((n) => {
          const ferme = n.n > 0 && !niveauOuvert(n.n, progres.lecons, toutOuvert);
          return (
            <button key={n.n} type="button" role="tab" aria-selected={niveauVu === n.n} data-niveau={n.n} onClick={() => setOnglet(n.n)} className={`titre min-h-[64px] rounded-[18px] px-1 py-1.5 flex flex-col items-center justify-center gap-0.5 leading-none ${niveauVu === n.n ? "bg-[#123A63] text-white shadow-[0_4px_0_#0B2743]" : "bg-white text-encre shadow-[0_4px_0_#9ACFE3]"} ${n.n === 0 && saison.length ? "ring-2 ring-[#F5C842]" : ""}`}>
              <span className="text-[22px]">{ferme ? "🔒" : n.emoji}</span>
              <span className="text-[11px] text-center">{n.n > 0 ? `${n.n}. ` : ""}{n.nom}{n.n > 0 && bilanReussi(n.n, progres.lecons) ? " 🏆" : ""}</span>
            </button>
          );
        })}
      </div>
      <p className="text-[15px] font-bold text-[#1F4E6B] text-center -my-1" data-titre-niveau>
        {niveauVu === 0 ? t("Les îles de saison : toujours ouvertes", "Las islas de temporada: siempre abiertas", langue) : langue === "es" ? NIVEAUX[niveauVu - 1].titreEs : NIVEAUX[niveauVu - 1].titreFr}
      </p>
      {niveauFerme && (
        <div className="self-stretch rounded-[24px] bg-white/80 p-4 flex flex-col items-center gap-3 text-[16px] font-bold text-[#3D5A78] text-center" data-niveau-ferme>
          <p>
            🔒 {niveauVu === 4 ? t("Ce niveau s'ouvre quand l'île « ABC » est terminée.", "Este nivel se abre cuando la isla «ABC» está terminada.", langue) : t(`Ce niveau s'ouvre quand le bilan du niveau ${bilanQuiOuvre(niveauVu)} est réussi.`, `Este nivel se abre cuando se supera la prueba del nivel ${bilanQuiOuvre(niveauVu)}.`, langue)} {t("Un parent peut l'ouvrir tout de suite dans l'espace parent.", "Un adulto puede abrirlo ahora mismo en el espacio de padres.", langue)}
          </p>
          {bilanQuiOuvre(niveauVu) > 0 && bilanDisponible(bilanQuiOuvre(niveauVu), progres.lecons, toutOuvert) && (
            <Link href={`/bilan/${enfant}/${bilanQuiOuvre(niveauVu)}/`} data-vers-bilan={bilanQuiOuvre(niveauVu)} className="titre h-[60px] px-6 rounded-full bg-[#F5C842] text-encre text-[20px] flex items-center shadow-[0_5px_0_#C99B14] active:translate-y-1">🏁 Level test · {bilanQuiOuvre(niveauVu)}</Link>
          )}
        </div>
      )}
      {groupes.map((ile) => {
        const ouverteIle = estOuverte(ile.etapes[0].id, progres.lecons, toutOuvert) || ile.etapes.some((l) => estOuverte(l.id, progres.lecons, toutOuvert));
        const faites = ile.etapes.filter((l) => progres.lecons[l.id]).length;
        return (
          <section key={ile.cle} data-ile={ile.cle} className={`self-stretch rounded-[34px] p-4 flex flex-col gap-3 ${ouverteIle ? "bg-white shadow-[0_8px_0_#9ACFE3]" : "bg-white/55"} ${estDeSaison(ile) ? "ring-4 ring-[#F5C842]" : ""}`}>
            <button type="button" onClick={() => ouverteIle && dire(ile.titreEn)} className="flex items-center gap-3 text-left">
              <span className="w-[64px] h-[64px] rounded-full flex items-center justify-center text-[34px] shrink-0" style={{ background: ouverteIle ? ile.couleur : "#D5DEE8" }}>
                {ouverteIle ? ile.emoji : "💤"}
              </span>
              <span className="flex flex-col">
                <span className="titre text-[26px] leading-tight text-encre">{ile.titreEn}</span>
                <span className="text-[15px] font-bold text-[#3D5A78]">
                  {langue === "es" ? ile.titreEs : ile.titreFr} · {faites}/{ile.etapes.length}
                </span>
              </span>
            </button>
            <div className="flex flex-wrap gap-3">
              {ile.etapes.map((l) => {
                const ouverte = estOuverte(l.id, progres.lecons, toutOuvert);
                const etoiles = progres.lecons[l.id] ?? 0;
                const estProchaine = prochaine?.id === l.id;
                if (!ouverte)
                  return (
                    <span key={l.id} aria-label={`Leçon ${l.numero} fermée`} className="w-[74px] h-[74px] rounded-[22px] bg-[#E6ECF2] flex items-center justify-center text-[26px] opacity-70">
                      🔒
                    </span>
                  );
                return (
                  <Link
                    key={l.id}
                    ref={estProchaine ? cible : undefined}
                    href={lienEtape(enfant, l)}
                    data-etape={l.id}
                    aria-label={`Leçon ${l.numero}${etoiles ? `, ${etoiles} étoiles` : ""}`}
                    className={`w-[74px] h-[74px] rounded-[22px] flex flex-col items-center justify-center text-white ${estProchaine ? "saute ring-4 ring-[#F5C842]" : ""}`}
                    style={{ background: ile.couleur, boxShadow: "0 5px 0 rgba(0,0,0,0.18)" }}
                  >
                    <span className="titre text-[28px] leading-none">{estProchaine ? "▶" : l.numero}</span>
                    <span className="text-[13px] leading-none mt-1">{etoiles ? "★".repeat(etoiles) : " "}</span>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}
      {/* Le bilan de fin de niveau (ADR-041) : toujours la dernière carte du niveau. */}
      {niveauVu > 0 && !niveauFerme && (() => {
        const reussi = bilanReussi(niveauVu, progres.lecons);
        const pret = bilanDisponible(niveauVu, progres.lecons, toutOuvert);
        const reste = resteAvantBilan(niveauVu, progres.lecons);
        const contenu = (
          <>
            <span className="w-[64px] h-[64px] rounded-full flex items-center justify-center text-[34px] shrink-0" style={{ background: pret ? "#F5C842" : "#D5DEE8" }}>{reussi ? "🏆" : pret ? "🏁" : "🔒"}</span>
            <span className="flex flex-col flex-1">
              <span className="titre text-[26px] leading-tight text-encre">Level test</span>
              <span className="text-[15px] font-bold text-[#3D5A78]">
                {reussi
                  ? `${t("Bilan réussi", "Prueba superada", langue)} ${"★".repeat(progres.lecons[idBilan(niveauVu)] ?? 0)}`
                  : pret
                    ? t(`Le bilan du niveau : ${QUESTIONS_BILAN} questions`, `La prueba del nivel: ${QUESTIONS_BILAN} preguntas`, langue)
                    : t(`Encore ${reste} leçons de ce niveau avant le bilan`, `Faltan ${reste} lecciones de este nivel para la prueba`, langue)}
              </span>
            </span>
            {pret && <span className="titre text-[30px] text-encre" aria-hidden="true">›</span>}
          </>
        );
        const classe = `self-stretch rounded-[34px] p-4 flex items-center gap-3 text-left ${pret ? "bg-white shadow-[0_8px_0_#9ACFE3] ring-4 ring-[#F5C842] active:translate-y-1" : "bg-white/55"}`;
        return pret ? <Link href={`/bilan/${enfant}/${niveauVu}/`} data-bilan-carte={niveauVu} data-etat={reussi ? "reussi" : "pret"} className={classe}>{contenu}</Link> : <div data-bilan-carte={niveauVu} data-etat="ferme" className={classe}>{contenu}</div>;
      })()}
      {!prochaine && <p className="titre text-[24px] text-encre text-center">You finished everything! 🎉</p>}
    </main>
  );
}
