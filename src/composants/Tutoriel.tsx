"use client";
/**
 * Tutoriel.tsx — Le mode d'emploi pour le PARENT, en six écrans (ADR-035) : montré une fois au premier lancement
 * (page d'accueil), et à revoir depuis l'espace parent (/tutoriel/). En français ou en espagnol (langue.ts).
 * `onFin` : appelé quand le parent a fini ou touché « Passer » ; l'accueil note alors « tutoriel vu ».
 * Si tu ajoutes une fonction importante à l'appli, ajoute-la ici : c'est le seul mode d'emploi dans l'appli.
 */
import { useState } from "react";
import { t } from "@/metier/langue";
import { useLangue } from "@/donnees/useLangue";

const ECRANS: { emoji: string; fr: [string, string]; es: [string, string] }[] = [
  { emoji: "🌍", fr: ["Bienvenue !", "Dix minutes par jour suffisent. L'enfant écoute, répète et joue ; l'anglais vient comme une langue, pas comme une leçon. Restez à côté de lui les premières fois."], es: ["¡Bienvenidos!", "Bastan diez minutos al día. El niño escucha, repite y juega; el inglés llega como un idioma, no como una lección. Quédese a su lado las primeras veces."] },
  { emoji: "👂", fr: ["Une leçon en trois temps", "1. Écouter le mot et le répéter. 2. Toucher le micro violet pour s'enregistrer et s'écouter (s'il est gris, autorisez le micro dans les réglages du téléphone). 3. Jouer : on entend le mot, on touche le bon dessin. Trois leçons par jour au plus : l'appli propose alors d'arrêter."], es: ["Una lección en tres pasos", "1. Escuchar la palabra y repetirla. 2. Tocar el micro morado para grabarse y escucharse (si está gris, permita el micrófono en los ajustes del teléfono). 3. Jugar: se oye la palabra y se toca el dibujo correcto. Tres lecciones al día como máximo."] },
  { emoji: "🪜", fr: ["Cinq niveaux, dans l'ordre", "1 : les premiers mots. 2 : les petites phrases. 3 : parler, avec des dialogues. 4 : lire et écrire (6-8 ans). 5 : la grammaire, sans règles à apprendre. Chaque niveau s'ouvre quand la moitié du précédent est faite. Votre enfant est plus grand ? Ouvrez tout dans l'espace parent."], es: ["Cinco niveles, en orden", "1: las primeras palabras. 2: las frases cortas. 3: hablar, con diálogos. 4: leer y escribir (6-8 años). 5: la gramática, sin reglas que aprender. Cada nivel se abre cuando está hecha la mitad del anterior. ¿Su hijo es mayor? Ábralo todo en el espacio de padres."] },
  { emoji: "🔊", fr: ["La voix", "Les mots anglais sont dits par une voix enregistrée, la même sur tous les téléphones. Les consignes et les traductions sont dites dans votre langue par la voix du téléphone ; elles passent peu à peu à l'anglais."], es: ["La voz", "Las palabras en inglés las dice una voz grabada, la misma en todos los teléfonos. Las instrucciones y las traducciones se dicen en su idioma con la voz del teléfono; poco a poco pasan al inglés."] },
  { emoji: "🙌", fr: ["À faire ensemble", "« Simon says » se joue debout : faites-le avec lui. Pour tracer les lettres, montrez le geste la première fois : l'appli vérifie la forme, pas le sens du trait. Essayez aussi le jeu à deux, la chasse au trésor et le mode voiture."], es: ["Para hacer juntos", "«Simon says» se juega de pie: hágalo con él. Para trazar las letras, enseñe el gesto la primera vez: la app comprueba la forma, no el sentido del trazo. Prueben también el juego de dos, la búsqueda del tesoro y el modo coche."] },
  { emoji: "🔒", fr: ["L'espace parent", "Le cadenas en bas de l'accueil : progrès de chaque enfant, bilan de la semaine, niveau du jeu, sauvegarde et changement de téléphone, fiches à imprimer. Aucune publicité, aucun compte, rien n'est envoyé sur Internet."], es: ["El espacio de padres", "El candado, abajo en la pantalla de inicio: progreso de cada niño, resumen de la semana, nivel del juego, copia de seguridad y cambio de teléfono, fichas para imprimir. Sin publicidad, sin cuenta, nada se envía por Internet."] },
];

export function Tutoriel({ onFin }: { onFin: () => void }) {
  const [i, setI] = useState(0);
  const langue = useLangue();
  const e = ECRANS[i];
  const [titre, texte] = e[langue];
  const dernier = i + 1 >= ECRANS.length;
  return (
    <main className="min-h-screen bg-ciel flex flex-col items-center px-6 pt-10 pb-8 gap-6 max-w-[520px] mx-auto w-full" data-tutoriel={i}>
      <div className="flex gap-1.5 w-full" aria-label={`${i + 1} / ${ECRANS.length}`}>
        {ECRANS.map((_, k) => <span key={k} className={`h-3 flex-1 rounded-full ${k <= i ? "bg-[#2B6CB0]" : "bg-white"}`} />)}
      </div>
      <div className="flex-1 w-full bg-white rounded-[40px] shadow-[0_10px_0_#CFE3F5] flex flex-col items-center justify-center gap-5 px-6 py-8 text-center">
        <span className="text-[96px] leading-none" aria-hidden="true">{e.emoji}</span>
        <h1 className="titre text-[30px] leading-tight text-encre">{titre}</h1>
        <p className="text-[18px] leading-relaxed text-[#1F3A56]">{texte}</p>
      </div>
      <div className="flex items-center gap-3 w-full">
        <button type="button" disabled={i === 0} onClick={() => setI(i - 1)} aria-label={t("Écran précédent", "Pantalla anterior", langue)} className="titre w-[64px] h-[64px] shrink-0 rounded-full bg-white shadow-[0_6px_0_#CFE3F5] text-encre text-[26px] disabled:opacity-30">←</button>
        <button type="button" data-tutoriel-suite onClick={() => (dernier ? onFin() : setI(i + 1))} className="titre flex-1 h-[64px] rounded-full bg-feuille shadow-[0_7px_0_#1C6646] text-white text-[22px] active:translate-y-1">
          {dernier ? t("C'est parti !", "¡Vamos!", langue) : t("Suivant →", "Siguiente →", langue)}
        </button>
      </div>
      {!dernier && <button type="button" data-tutoriel-passer onClick={onFin} className="text-[15px] font-bold text-[#3D5A78] underline">{t("Passer", "Saltar", langue)}</button>}
    </main>
  );
}
