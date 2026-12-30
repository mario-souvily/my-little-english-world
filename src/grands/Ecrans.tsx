"use client";
/**
 * Ecrans.tsx — Les écrans de My English World (9-15 ans, ADR-039) : accueil et inscription, tableau des paliers,
 * une étape, réglages du parent. Habillage sombre, sans compagnon ni étoiles à dépenser : des points et une série
 * de jours. Les données sont rangées comme dans l'appli des petits (stockage.ts) : famille, réglages, Progres.
 * INSCRIPTION : prénom ou surnom et tranche d'âge (9-11 ou 12-15), choisis avec un parent ; rien d'autre n'est demandé.
 */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { SectionSauvegarde } from "@/composants/SectionSauvegarde";
import { MAX_ENFANTS, PRENOM_MAX } from "@/donnees/enfants";
import { ajouterEnfant, ecrireReglagesCommuns, ecrireReglagesEnfant, effacerTout, enregistrerBadges, enregistrerPartie, lireProgres, lireReglagesCommuns, lireReglagesEnfant, retirerEnfant, surChangement, type Progres } from "@/donnees/stockage";
import { useFamille } from "@/donnees/useFamille";
import { useTr } from "@/donnees/useTr";
import { Bilan, Ecoute, Grammaire, Lecture, Parler, QUESTIONS_BILAN, SEUIL_BILAN, Vocab, etoilesBilan, type Resultat } from "@/grands/Activites";
import { BADGES, PALIERS, SECTIONS, badgesGagnes, badgesMerites, etapeDe, etapeOuverte, palierDe, palierOuvert, points, serie, type Section, type Tranche } from "@/grands/contenu";
import { etoilesPour } from "@/metier/jeu";
import { arreter } from "@/metier/voix";

export const FOND = "min-h-screen bg-[#0E1730] text-white flex flex-col items-center px-5 pt-5 pb-10 gap-5 max-w-[520px] mx-auto w-full";
export const CARTE = "w-full rounded-[26px] bg-[#17254A] border border-white/10 p-5";
const TEINTES = ["#4F8CFF", "#FF5E7E", "#19B88A", "#FF9F43"];
export const Retour = ({ vers }: { vers: string }) => <Link href={vers} aria-label="Retour" className="w-[48px] h-[48px] shrink-0 rounded-full bg-[#22346A] flex items-center justify-center text-[22px] titre">←</Link>;
export function useProgres(enfant: string): Progres | null {
  const [p, setP] = useState<Progres | null>(null);
  useEffect(() => { const lire = () => setP(lireProgres(enfant)); lire(); return surChangement(lire); }, [enfant]);
  return p;
}

/* ---------- Accueil et inscription ---------- */
function Inscription({ onFait }: { onFait?: () => void }) {
  const tr = useTr();
  const router = useRouter();
  const [prenom, setPrenom] = useState("");
  const [tranche, setTranche] = useState<Tranche>("9-11");
  function creer(e: React.FormEvent) {
    e.preventDefault();
    const profil = ajouterEnfant(prenom);
    if (!profil) return;
    ecrireReglagesEnfant(profil.cle, { niveau: "grand", tranche });
    onFait?.();
    router.push(`/g/${profil.cle}/`);
  }
  return (
    <form onSubmit={creer} className={`${CARTE} flex flex-col gap-4`} data-inscription>
      <label className="flex flex-col gap-1.5 text-[16px] font-bold">
        {tr("Ton prénom ou ton surnom")}
        <input value={prenom} maxLength={PRENOM_MAX} onChange={(e) => setPrenom(e.target.value)} autoComplete="off" className="h-14 rounded-[16px] bg-[#0E1730] border-2 border-[#22346A] px-4 text-[20px] font-bold text-white" />
      </label>
      <fieldset>
        <legend className="text-[16px] font-bold mb-1.5">{tr("Ton âge")}</legend>
        <div className="flex gap-3">
          {(["9-11", "12-15"] as const).map((t) => (
            <button key={t} type="button" data-tranche={t} aria-pressed={tranche === t} onClick={() => setTranche(t)} className={`titre flex-1 h-14 rounded-[16px] text-[19px] ${tranche === t ? "bg-[#4F8CFF] text-white" : "bg-[#22346A] text-[#9FB4E8]"}`}>{t} {tr("ans")}</button>
          ))}
        </div>
      </fieldset>
      <button type="submit" disabled={prenom.trim() === ""} className="titre h-[60px] rounded-[20px] bg-[#19B88A] text-white text-[22px] disabled:opacity-40">Let&apos;s go!</button>
      <p className="text-[13px] text-[#9FB4E8]">{tr("À remplir avec un parent. Le prénom reste sur cet appareil : pas de compte, pas de publicité, rien n'est envoyé.")}</p>
    </form>
  );
}
export function AccueilGrands() {
  const tr = useTr();
  const famille = useFamille();
  const [ajout, setAjout] = useState(false);
  const langue = tr.langue;
  return (
    <main className={FOND} data-accueil-grands>
      <div className="flex flex-col items-center text-center mt-6">
        <p className="titre text-[#FFC53D] text-[16px] tracking-wide">9-15 {tr("ans")}</p>
        <h1 className="titre text-[40px] leading-none">My English World</h1>
        <p className="text-[16px] font-bold text-[#9FB4E8] mt-2">{tr("L'anglais du collège, palier par palier.")}</p>
      </div>
      <div className="flex gap-2" role="group" aria-label="Langue · Idioma">
        {(["fr", "es"] as const).map((l) => (
          <button key={l} type="button" data-langue={l} aria-pressed={langue === l} onClick={() => ecrireReglagesCommuns({ ...lireReglagesCommuns(), langue: l })} className={`h-10 px-4 rounded-full font-extrabold text-[14px] ${langue === l ? "bg-white text-[#0E1730]" : "bg-[#22346A] text-[#9FB4E8]"}`}>{l === "fr" ? "Français" : "Español"}</button>
        ))}
      </div>
      {famille && famille.length === 0 && <Inscription />}
      {famille && famille.length > 0 && (
        <>
          <p className="titre text-[22px] self-start">Who&apos;s playing?</p>
          {famille.map((p, k) => <CarteProfil key={p.cle} cle={p.cle} prenom={p.prenom} teinte={TEINTES[k % TEINTES.length]} />)}
          {ajout ? <Inscription onFait={() => setAjout(false)} /> : famille.length < MAX_ENFANTS && <button type="button" data-ajouter onClick={() => setAjout(true)} className="titre w-full h-[56px] rounded-[20px] bg-[#22346A] text-[#9FB4E8] text-[18px]">+ {tr("Ajouter un joueur")}</button>}
          <Link href="/g/reglages/" className="text-[15px] font-bold text-[#9FB4E8] underline mt-2">⚙️ {tr("Réglages et parents")}</Link>
        </>
      )}
    </main>
  );
}
function CarteProfil({ cle, prenom, teinte }: { cle: string; prenom: string; teinte: string }) {
  const p = useProgres(cle);
  return (
    <Link href={`/g/${cle}/`} data-profil={cle} className={`${CARTE} flex items-center gap-4 active:translate-y-0.5`}>
      <span className="titre w-[60px] h-[60px] rounded-full flex items-center justify-center text-[28px]" style={{ background: teinte }}>{prenom.slice(0, 1).toUpperCase()}</span>
      <span className="flex flex-col flex-1">
        <span className="titre text-[24px] leading-tight">{prenom}</span>
        <span className="text-[14px] font-bold text-[#9FB4E8]">⭐ {p ? points(p.lecons) : 0} pts · 🔥 {p ? serie(p.jours) : 0}</span>
      </span>
      <span className="titre text-[24px] text-[#9FB4E8]">→</span>
    </Link>
  );
}

/* ---------- Tableau des paliers ---------- */
export function Hub({ enfant }: { enfant: string }) {
  const tr = useTr();
  const p = useProgres(enfant);
  const famille = useFamille();
  const [toutOuvert, setToutOuvert] = useState(false);
  useEffect(() => setToutOuvert(!!lireReglagesEnfant(enfant).toutOuvert), [enfant]);
  const langue = tr.langue;
  if (!p) return <main className={FOND} />;
  const prenom = famille?.find((f) => f.cle === enfant)?.prenom ?? "";
  return (
    <main className={FOND} data-hub>
      <div className="self-stretch flex items-center gap-3">
        <Retour vers="/" />
        <span className="titre text-[24px] flex-1 truncate">{prenom}</span>
        <span className="titre text-[16px] bg-[#17254A] rounded-full px-3 py-1.5" data-points={points(p.lecons)}>⭐ {points(p.lecons)}</span>
        <span className="titre text-[16px] bg-[#17254A] rounded-full px-3 py-1.5">🔥 {serie(p.jours)}</span>
      </div>
      {/* Hors parcours (ADR-041) : s'entraîner sur ce qui est déjà fait, et le mémo des règles, conjugaisons et mots vus. */}
      <div className="grid grid-cols-2 gap-3 w-full">
        <Link href={`/g/${enfant}/training/`} data-vers="training" className="titre h-[60px] rounded-[20px] bg-[#FF5E7E] text-white text-[19px] flex items-center justify-center gap-2 active:translate-y-0.5">💪 Training</Link>
        <Link href={`/g/${enfant}/memo/`} data-vers="memo" className="titre h-[60px] rounded-[20px] bg-[#4F8CFF] text-white text-[19px] flex items-center justify-center gap-2 active:translate-y-0.5">📒 Memo</Link>
      </div>
      <details className={`${CARTE} !py-3`} data-badges={badgesGagnes(p.lecons).length}>
        <summary className="titre text-[17px] cursor-pointer list-none flex items-center gap-2">
          <span aria-hidden="true">🏅</span>
          <span className="flex-1">Badges <span className="text-[13px] font-bold text-[#9FB4E8]">{badgesGagnes(p.lecons).length}/{BADGES.length}</span></span>
          <span className="text-[20px] tracking-tight" aria-hidden="true">{BADGES.filter((b) => p.lecons[`badge-${b.id}`]).slice(-5).map((b) => b.emoji).join("")}</span>
        </summary>
        <ul className="grid grid-cols-2 gap-2 mt-3">
          {BADGES.map((b) => {
            const gagne = (p.lecons[`badge-${b.id}`] ?? 0) > 0;
            return (
              <li key={b.id} data-badge={b.id} data-gagne={gagne ? "1" : "0"} className={`rounded-[14px] px-3 py-2 flex items-center gap-2 text-[13px] font-bold leading-tight ${gagne ? "bg-[#22346A] text-white" : "bg-[#0E1730] text-[#9FB4E8]/60"}`}>
                <span className="text-[22px]" aria-hidden="true">{gagne ? b.emoji : "🔒"}</span>
                {b[langue]}
              </li>
            );
          })}
        </ul>
      </details>
      {PALIERS.map((palier) => {
        const ouvert = palierOuvert(palier.n, p.lecons, toutOuvert);
        const vide = palier.etapes.length === 0;
        const faites = palier.etapes.filter((e) => p.lecons[e.id]).length;
        const reussi = (p.lecons[`p${palier.n}-bilan`] ?? 0) > 0;
        return (
          <section key={palier.n} data-palier={palier.n} data-ouvert={ouvert && !vide ? "1" : "0"} className={`${CARTE} flex flex-col gap-3 ${ouvert && !vide ? "" : "opacity-60"}`}>
            <div className="flex items-center gap-3">
              <span className="titre w-[52px] h-[52px] rounded-[16px] bg-[#22346A] flex items-center justify-center text-[22px]">{reussi ? "🏆" : ouvert && !vide ? palier.n : "🔒"}</span>
              <span className="flex flex-col flex-1">
                <span className="titre text-[23px] leading-tight">{palier.nom} <span className="text-[14px] text-[#FFC53D]">{palier.cadre}</span></span>
                <span className="text-[14px] font-bold text-[#9FB4E8]">{palier[langue]}</span>
              </span>
              {!vide && <span className="text-[13px] font-bold text-[#9FB4E8]">{faites}/{palier.etapes.length}</span>}
            </div>
            {vide && <p className="text-[14px] font-bold text-[#9FB4E8]">{tr("Bientôt disponible.")}</p>}
            {!vide && !ouvert && <p className="text-[14px] font-bold text-[#9FB4E8]">{tr("Réussis le bilan du palier {0} pour ouvrir celui-ci.", palier.n - 1)}</p>}
            {!vide && ouvert && (
              <>
                {palier.n === 1 && !reussi && <p className="text-[14px] font-bold text-[#9FB4E8]">{tr("Tu connais déjà les bases ? Passe le bilan tout en bas : s'il est réussi, le palier 2 s'ouvre.")}</p>}
                {(Object.keys(SECTIONS) as Section[]).map((s) => {
                  const etapes = palier.etapes.filter((e) => e.section === s);
                  if (!etapes.length) return null;
                  const n = etapes.filter((e) => p.lecons[e.id]).length;
                  // On montre les étapes ouvertes et les deux cadenas suivants ; le reste est résumé (« + 30 autres »).
                  const premierFerme = etapes.findIndex((e) => !etapeOuverte(e.id, p.lecons, toutOuvert));
                  const montrees = premierFerme === -1 ? etapes : etapes.slice(0, premierFerme + 2);
                  return (
                    <details key={s} data-section={s} className="rounded-[18px] bg-[#0E1730] border border-white/5" open={n < etapes.length}>
                      <summary className="titre text-[18px] px-4 py-3 cursor-pointer flex items-center gap-2 list-none">
                        <span aria-hidden="true">{SECTIONS[s].emoji}</span>
                        <span className="flex-1">{SECTIONS[s].en} <span className="text-[13px] font-bold text-[#9FB4E8]">· {SECTIONS[s][langue]}</span></span>
                        <span className="text-[13px] font-bold" style={{ color: SECTIONS[s].couleur }}>{n}/{etapes.length}</span>
                      </summary>
                      <div className="flex flex-col gap-2 px-3 pb-3">
                        {montrees.map((e) => {
                          const libre = etapeOuverte(e.id, p.lecons, toutOuvert);
                          const etoiles = p.lecons[e.id] ?? 0;
                          const contenu = (
                            <>
                              <span className="text-[20px] w-7 text-center" aria-hidden="true">{libre ? e.emoji : "🔒"}</span>
                              <span className="flex-1 leading-tight"><span className="titre text-[17px]">{e.titreEn}</span><span className="block text-[13px] font-bold text-[#9FB4E8]">{langue === "es" ? e.titreEs : e.titreFr}</span></span>
                              <span className="text-[14px] text-[#FFC53D]">{"★".repeat(etoiles)}</span>
                            </>
                          );
                          return libre ? <Link key={e.id} href={`/g/${enfant}/${e.id}/`} data-etape={e.id} className="flex items-center gap-2 rounded-[14px] bg-[#17254A] px-3 py-2.5 active:translate-y-0.5" style={{ borderLeft: `4px solid ${SECTIONS[s].couleur}` }}>{contenu}</Link> : <span key={e.id} className="flex items-center gap-2 rounded-[14px] bg-[#17254A]/50 px-3 py-2.5 opacity-50">{contenu}</span>;
                        })}
                        {montrees.length < etapes.length && <p className="text-[13px] font-bold text-[#9FB4E8] px-2">+ {tr("{0} autres leçons ensuite", etapes.length - montrees.length)}</p>}
                      </div>
                    </details>
                  );
                })}
                <Link href={`/g/${enfant}/p${palier.n}-bilan/`} data-etape={`p${palier.n}-bilan`} className={`titre h-[56px] rounded-[18px] flex items-center justify-center text-[19px] ${reussi ? "bg-[#22346A] text-[#FFC53D]" : "bg-[#FFC53D] text-[#0E1730]"}`}>🏁 {reussi ? tr("Bilan réussi : le refaire") : tr("Passer le bilan du palier")}</Link>
              </>
            )}
          </section>
        );
      })}
    </main>
  );
}

/* ---------- Une étape ---------- */
export function EcranEtape({ enfant, id }: { enfant: string; id: string }) {
  const tr = useTr();
  const etape = etapeDe(id)!;
  const palier = palierDe(id)!;
  const [tranche, setTranche] = useState<Tranche | null>(null);
  const [fin, setFin] = useState<{ etoiles: number; note?: [number, number]; badges: string[] } | null>(null);
  const [partie, setPartie] = useState(0);
  useEffect(() => setTranche(lireReglagesEnfant(enfant).tranche ?? "9-11"), [enfant]);
  useEffect(() => () => void arreter(), []);
  const hub = `/g/${enfant}/`;
  const suivante = useMemo(() => { const memes = palier.etapes.filter((e) => e.section === etape.section); return memes[memes.findIndex((e) => e.id === id) + 1]; }, [palier, etape, id]);
  const reserve = useMemo(() => palier.etapes.flatMap((e) => e.mots ?? []), [palier]);
  /** Note les badges que les progrès viennent de faire gagner, et rend ceux qui sont nouveaux (pour les montrer). */
  function nouveauxBadges(): string[] {
    const p = lireProgres(enfant);
    const nouveaux = badgesMerites(p.lecons, p.jours).filter((b) => !p.lecons[`badge-${b}`]);
    enregistrerBadges(enfant, nouveaux);
    return nouveaux;
  }
  function terminer({ resultats, erreurs }: Resultat) {
    const etoiles = etoilesPour(erreurs);
    enregistrerPartie(enfant, resultats, { id, etoiles });
    setFin({ etoiles, badges: nouveauxBadges() });
  }
  function terminerBilan(note: number, total: number) {
    const etoiles = etoilesBilan(note, total);
    if (etoiles > 0) enregistrerPartie(enfant, [], { id, etoiles }); // un bilan raté n'est pas enregistré : le palier suivant reste fermé
    setFin({ etoiles, note: [note, total], badges: etoiles > 0 ? nouveauxBadges() : [] });
  }
  return (
    <main className={FOND} data-etape-grands={etape.section}>
      <div className="self-stretch flex items-center gap-3">
        <Retour vers={hub} />
        <span className="titre text-[19px] flex-1 leading-tight">{etape.emoji} {etape.titreEn}<span className="block text-[13px] font-bold text-[#9FB4E8]">{palier.nom} · {etape.section === "bilan" ? `${QUESTIONS_BILAN} questions` : SECTIONS[etape.section].en}</span></span>
      </div>
      {!fin && tranche && (
        <div key={partie} className="w-full flex flex-col items-center">
          {etape.section === "v" && etape.mots && <Vocab mots={etape.mots} reserve={reserve} tranche={tranche} onFin={terminer} />}
          {etape.section === "g" && etape.regle && etape.trous && <Grammaire regle={etape.regle} trous={etape.trous} tranche={tranche} onFin={terminer} />}
          {etape.section === "e" && etape.dialogue && <Ecoute dialogue={etape.dialogue} tranche={tranche} onFin={terminer} />}
          {etape.section === "l" && etape.texte && etape.questions && <Lecture texte={etape.texte} questions={etape.questions} onFin={terminer} />}
          {etape.section === "s" && etape.phrases && <Parler phrases={etape.phrases} onFin={terminer} />}
          {etape.section === "bilan" && <Bilan palier={palier} onFin={terminerBilan} />}
        </div>
      )}
      {fin && (
        <div className={`${CARTE} flex flex-col items-center gap-4 text-center`} data-fin={fin.etoiles}>
          <span className="text-[64px] leading-none" aria-hidden="true">{fin.etoiles > 0 ? "🎉" : "💪"}</span>
          <p className="titre text-[30px] leading-tight">{fin.etoiles === 3 ? "Excellent!" : fin.etoiles > 0 ? "Well done!" : "Try again!"}</p>
          {fin.note && <p className="text-[18px] font-bold text-[#9FB4E8]">{fin.note[0]} / {fin.note[1]} · {fin.etoiles > 0 ? tr("Bilan réussi ! Le palier suivant est ouvert.") : tr("Il faut {0} bonnes réponses. Revois les leçons et recommence.", SEUIL_BILAN)}</p>}
          {fin.etoiles > 0 && <p className="titre text-[26px] text-[#FFC53D]" aria-label={`${fin.etoiles} étoiles`}>{"★".repeat(fin.etoiles)}<span className="text-white/20">{"★".repeat(3 - fin.etoiles)}</span> <span className="text-[18px] text-white">+{fin.etoiles * 10} pts</span></p>}
          {fin.badges.map((b) => {
            const badge = BADGES.find((x) => x.id === b)!;
            return <p key={b} data-nouveau-badge={b} className="titre text-[17px] bg-[#22346A] rounded-[16px] px-4 py-2">{badge.emoji} {tr("Nouveau badge :")} {badge[tr.langue]}</p>;
          })}
          <div className="flex gap-3 w-full">
            <button type="button" data-rejouer onClick={() => { setFin(null); setPartie(partie + 1); }} className="titre flex-1 h-[56px] rounded-[18px] bg-[#22346A] text-white text-[18px]">↺ Again</button>
            <Link href={suivante && fin.etoiles > 0 ? `/g/${enfant}/${suivante.id}/` : hub} data-continuer className="titre flex-1 h-[56px] rounded-[18px] bg-[#19B88A] text-white text-[18px] flex items-center justify-center">{suivante && fin.etoiles > 0 ? "Next →" : "Menu"}</Link>
          </div>
        </div>
      )}
    </main>
  );
}

/* ---------- Réglages et parents ---------- */
export function ReglagesGrands() {
  const tr = useTr();
  const famille = useFamille() ?? [];
  const [, rafraichir] = useState(0);
  const [aRetirer, setARetirer] = useState<string | null>(null);
  const [effacer, setEffacer] = useState(false);
  useEffect(() => surChangement(() => rafraichir((n) => n + 1)), []);
  return (
    <main className={FOND} data-reglages-grands>
      <div className="self-stretch flex items-center gap-3"><Retour vers="/" /><h1 className="titre text-[26px]">{tr("Réglages et parents")}</h1></div>
      {famille.map((f) => {
        const r = lireReglagesEnfant(f.cle);
        return (
          <section key={f.cle} className={`${CARTE} flex flex-col gap-3`} data-reglages={f.cle}>
            <h2 className="titre text-[22px]">{f.prenom}</h2>
            <div className="flex gap-2">
              {(["9-11", "12-15"] as const).map((t) => <button key={t} type="button" aria-pressed={(r.tranche ?? "9-11") === t} onClick={() => ecrireReglagesEnfant(f.cle, { ...r, tranche: t })} className={`titre flex-1 h-12 rounded-[14px] text-[16px] ${(r.tranche ?? "9-11") === t ? "bg-[#4F8CFF]" : "bg-[#22346A] text-[#9FB4E8]"}`}>{t} {tr("ans")}</button>)}
            </div>
            <label className="flex items-start gap-3 text-[15px]">
              <input type="checkbox" className="w-6 h-6 shrink-0 mt-0.5" data-tout-ouvert={f.cle} checked={!!r.toutOuvert} onChange={(e) => ecrireReglagesEnfant(f.cle, { ...r, toutOuvert: e.target.checked })} />
              <span>{tr("Ouvrir tous les paliers et toutes les leçons, sans passer les bilans.")}</span>
            </label>
            {famille.length > 1 && (aRetirer === f.cle
              ? <div className="flex gap-2"><button type="button" onClick={() => { retirerEnfant(f.cle); setARetirer(null); }} className="titre flex-1 h-11 rounded-[14px] bg-[#FF5E7E] text-[15px]">{tr("Oui, retirer")}</button><button type="button" onClick={() => setARetirer(null)} className="titre flex-1 h-11 rounded-[14px] bg-[#22346A] text-[15px]">{tr("Annuler")}</button></div>
              : <button type="button" onClick={() => setARetirer(f.cle)} className="self-start text-[14px] font-bold text-[#FF8FA6] underline">{tr("Retirer {0} de l'appli…", f.prenom)}</button>)}
          </section>
        );
      })}
      <div className="w-full text-[#123A63]"><SectionSauvegarde /></div>
      <section className={`${CARTE} flex flex-col gap-3 text-[15px]`} data-effacer>
        <h2 className="titre text-[20px]">{tr("Effacer toutes les données")}</h2>
        <p>{tr("Efface les joueurs, les progrès et les réglages de cet appareil. C'est définitif.")}</p>
        {/* Après l'effacement, on RECHARGE la page d'accueil (window.location, pas le routeur) : tous les écrans
            gardent en mémoire la famille et les réglages lus au démarrage, il faut repartir de zéro. */}
        {effacer
          ? <div className="flex gap-2"><button type="button" data-effacer-oui onClick={() => { effacerTout(); window.location.href = `${process.env.NEXT_PUBLIC_BASE ?? ""}/`; }} className="titre flex-1 h-12 rounded-[14px] bg-[#FF5E7E] text-[15px]">{tr("Oui, tout effacer")}</button><button type="button" onClick={() => setEffacer(false)} className="titre flex-1 h-12 rounded-[14px] bg-[#22346A] text-[15px]">{tr("Annuler")}</button></div>
          : <button type="button" data-effacer-demande onClick={() => setEffacer(true)} className="self-start text-[15px] font-bold text-[#FF8FA6] underline">{tr("Effacer toutes les données…")}</button>}
      </section>
      <section className={`${CARTE} flex flex-col gap-2 text-[15px]`}>
        <p>{tr("Aucune donnée ne quitte cet appareil : pas de compte, pas de publicité, pas de traceur.")}</p>
        <p>{tr("Le micro ne sert qu'à se réécouter : l'enregistrement n'est ni gardé ni envoyé.")}</p>
        <Link href="/confidentialite/" className="underline font-bold text-[#9FB4E8]">{tr("Politique de confidentialité")}</Link>
        <Link href="/credits/" className="underline font-bold text-[#9FB4E8]">{tr("Crédits et licences")}</Link>
      </section>
    </main>
  );
}
