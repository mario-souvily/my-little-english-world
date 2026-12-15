/**
 * voix.ts — Dire un mot en anglais (PROVISOIRE).
 *
 * Utilise la synthèse vocale du navigateur quand elle existe (Chrome sur PC). La WebView Android ne la
 * fournit souvent pas : alors rien n'est dit, sans erreur. Les vrais sons (fichiers Piper, voix britannique)
 * remplaceront cette fonction en phase 4 (étude, « Technologies audio »).
 */
export function dire(texte: string): void {
  try {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(texte);
    u.lang = "en-GB";
    u.rate = 0.85;
    window.speechSynthesis.speak(u);
  } catch {
    /* pas de voix disponible : l'écran reste utilisable */
  }
}
