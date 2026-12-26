/**
 * outils-robot.mjs — Ce que partagent les robots (robot-nouveautes, robot-parcours, robot-public).
 *
 * FAUSSE VOIX : dans le robot il n'y a pas de son. On remplace :
 *   - la synthèse du navigateur (speechSynthesis) : chaque phrase est notée dans window.__dit ;
 *   - les VOIX ENREGISTRÉES (new Audio("/voix/<nom>.mp3"), voix.ts) : le TEXTE du fichier est noté dans
 *     window.__dit (retrouvé par la table voix-enregistrees.json), et le nom du fichier dans window.__joue.
 *     Les autres sons (chansons, mode voiture) sont notés dans window.__joue seulement.
 * Les tests peuvent ainsi vérifier CE QUI EST DIT sans savoir si c'est un enregistrement ou la synthèse, et
 * vérifier à part que les enregistrements sont bien utilisés (window.__joue).
 */
import { readFileSync } from "node:fs";

const table = JSON.parse(readFileSync(new URL("../src/contenus/voix-enregistrees.json", import.meta.url), "utf8"));
/** nom de fichier → texte (sans le préfixe « m| » de la voix de Max) */
export const VOIX = Object.fromEntries(Object.entries(table).map(([texte, nom]) => [nom, texte.replace(/^m\|/, "")]));
export const NOMBRE_DE_VOIX = Object.keys(table).length;

export function FAUSSE_VOIX(voix) {
  window.__dit = [];
  window.__joue = [];
  window.speechSynthesis.speak = (u) => { window.__dit.push(u.text); setTimeout(() => u.onend?.(), 30); };
  window.speechSynthesis.cancel = () => {};
  window.Audio = function (src) {
    const a = { src, playbackRate: 1, currentTime: 0, onended: null, onerror: null, onpause: null,
      play() {
        const nom = (String(src).match(/\/voix\/([0-9a-f]+)\.mp3$/) ?? [])[1];
        window.__joue.push(String(src));
        if (nom && voix[nom]) window.__dit.push(voix[nom]);
        setTimeout(() => a.onended?.(), 40);
        return Promise.resolve();
      },
      pause() { a.onpause?.(); },
      addEventListener(type, f) { a["on" + type] = f; }, removeEventListener() {} };
    return a;
  };
}
