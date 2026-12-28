"use client";
/**
 * Navigation.tsx — Comportements communs à TOUS les écrans ; n'affiche rien. Monté une fois dans layout.tsx.
 *
 * 1. COUPE LA VOIX à chaque changement d'écran et quand l'appli passe en arrière-plan.
 *    POURQUOI (Mario, 25/12/2026) : en changeant d'enfant, l'appli finissait de dire « Bonjour <l'autre prénom> »
 *    pendant quelques secondes. Les écrans n'arrêtaient que leur minuterie, pas la phrase déjà commencée.
 * 2. BOUTON RETOUR D'ANDROID (touche ou geste du téléphone) : Capacitor seul ne le gère pas, le geste fermait
 *    l'appli. Ici il fait comme le bouton rond « retour » de l'écran : il remonte à l'écran parent (`parentDe`).
 *    Sur l'accueil, il range l'appli (minimizeApp) sans la tuer.
 * 3. PRÉCHAUFFE la voix du téléphone au démarrage (sinon la première phrase arrive en retard).
 * NE DÉPLACE PAS l'arrêt de la voix dans chaque écran : un oubli suffit pour que le bug revienne.
 */
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { ECRAN_PARENTS } from "@/metier/appli";
import { arreter, estNatif, prechaufferVoix } from "@/metier/voix";

/** Écran parent d'une adresse (sans le sous-dossier d'hébergement). `null` = on est sur l'accueil. */
export function parentDe(chemin: string): string | null {
  const p = chemin.split("/").filter(Boolean); // "/lecon/alessia/animaux-1/" → ["lecon","alessia","animaux-1"]
  if (p.length === 0) return null;
  const [ecran, enfant, detail] = p;
  // My English World (src/app/g) : /g/<joueur>/<étape>/ remonte au tableau du joueur, le reste à l'accueil.
  if (ecran === "g") return p.length >= 3 ? `/g/${p[1]}/` : "/";
  if (["confidentialite", "credits", "tutoriel", "imprimer"].includes(ecran)) return ECRAN_PARENTS;
  if (!enfant) return "/"; // /parents/, /duo/
  if (ecran === "enfant") return "/";
  if (ecran === "carte" || ecran === "compagnon") return `/enfant/${enfant}/`;
  if (ecran === "mesmots" || ecran === "revision") return `/jeux/${enfant}/`;
  if (ecran === "voiture") return `/histoires/${enfant}/`;
  if (ecran === "diplome") return `/album/${enfant}/`;
  if ((ecran === "histoires" || ecran === "jeux") && detail) return `/${ecran}/${enfant}/`; // une histoire, un jeu → leur liste
  return `/carte/${enfant}/`; // leçon, révision, listes (histoires, jeux), maison, album
}

export function Navigation() {
  const chemin = usePathname();
  const router = useRouter();
  const cheminActuel = useRef(chemin);
  useEffect(() => {
    cheminActuel.current = chemin;
    return () => void arreter(); // on quitte cet écran : plus un mot de l'ancien écran
  }, [chemin]);

  useEffect(() => {
    prechaufferVoix();
    const cache = () => {
      if (document.visibilityState === "hidden") void arreter();
    };
    document.addEventListener("visibilitychange", cache);
    let retirer: (() => void) | undefined;
    let actif = true;
    if (estNatif()) {
      void import("@capacitor/app").then(async ({ App }) => {
        const ecoute = await App.addListener("backButton", () => {
          const parent = parentDe(cheminActuel.current);
          if (parent === null) void App.minimizeApp();
          else router.push(parent);
        });
        if (actif) retirer = () => void ecoute.remove();
        else void ecoute.remove();
      }).catch(() => {});
    }
    return () => {
      actif = false;
      document.removeEventListener("visibilitychange", cache);
      retirer?.();
    };
  }, [router]);
  return null;
}
