/**
 * imprimer.ts — Imprime la page affichée (fiches de l'espace parent).
 * - dans l'appli Android : plugin maison « Imprimer » (android/…/ImprimerPlugin.java), qui ouvre le service
 *   d'impression d'Android (imprimantes, ou « Enregistrer en PDF ») ; window.print() n'y fait rien ;
 * - sur PC : window.print() du navigateur.
 * La mise en page d'impression est dans globals.css (@media print) et dans la page /imprimer/.
 */
import { registerPlugin } from "@capacitor/core";
import { estNatif } from "@/metier/voix";

const Imprimer = registerPlugin<{ imprimer(o: { nom: string }): Promise<void> }>("Imprimer");

/** Renvoie false si l'impression n'a pas pu être lancée (on affiche alors un message). */
export async function imprimer(nom: string): Promise<boolean> {
  try {
    if (estNatif()) await Imprimer.imprimer({ nom });
    else window.print();
    return true;
  } catch {
    return false;
  }
}
