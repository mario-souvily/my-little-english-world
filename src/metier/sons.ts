/**
 * sons.ts — Petits sons de jeu (bonne réponse, essaie encore, fin de partie), fabriqués avec WebAudio.
 * Aucun fichier son : rien à télécharger, rien à licencier. Silencieux si WebAudio est indisponible.
 */
let contexte: AudioContext | null = null;

function notes(liste: [number, number][], type: OscillatorType = "sine", volume = 0.18): void {
  try {
    contexte ??= new AudioContext();
    const t0 = contexte.currentTime;
    let t = t0;
    for (const [frequence, duree] of liste) {
      const o = contexte.createOscillator();
      const g = contexte.createGain();
      o.type = type;
      o.frequency.value = frequence;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(volume, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
      o.connect(g).connect(contexte.destination);
      o.start(t);
      o.stop(t + duree + 0.02);
      t += duree * 0.8;
    }
  } catch {
    /* pas de son */
  }
}

export const sonBravo = () => notes([[660, 0.12], [880, 0.2]], "triangle");
export const sonEssaieEncore = () => notes([[330, 0.15], [262, 0.2]], "sine", 0.12);
export const sonFin = () => notes([[523, 0.14], [659, 0.14], [784, 0.14], [1047, 0.35]], "triangle");

/**
 * Joue une petite mélodie (notes = [fréquence en Hz, durée en s]) et rend une promesse résolue à la fin.
 * Sert aux comptines (histoires.ts) : l'air est joué, puis la voix DIT les paroles (la synthèse vocale ne chante pas).
 */
export function jouerMelodie(liste: [number, number][]): Promise<void> {
  notes(liste, "triangle", 0.16);
  const total = liste.reduce((t, [, d]) => t + d * 0.8, 0) + 0.25;
  return new Promise((fini) => setTimeout(fini, total * 1000));
}

/** « Pop » d'un ballon qui éclate : un court bruit blanc qui s'éteint vite. Silencieux si WebAudio est indisponible. */
export function sonPop(): void {
  try {
    contexte ??= new AudioContext();
    const longueur = Math.floor(contexte.sampleRate * 0.09);
    const tampon = contexte.createBuffer(1, longueur, contexte.sampleRate);
    const donnees = tampon.getChannelData(0);
    for (let i = 0; i < longueur; i++) donnees[i] = (Math.random() * 2 - 1) * (1 - i / longueur) ** 3;
    const source = contexte.createBufferSource();
    const g = contexte.createGain();
    g.gain.value = 0.22;
    source.buffer = tampon;
    source.connect(g).connect(contexte.destination);
    source.start();
  } catch {
    /* pas de son */
  }
}
