/**
 * Page d'accueil provisoire (version de test 0.1) : sert à vérifier la chaîne complète
 * (export statique → APK Capacitor → installation sur le téléphone). Les vrais écrans arrivent en phase 2/4
 * (étude de conception, partie « Écrans principaux »).
 */
const MOTS = [
  { en: "Cat", fr: "chat", emoji: "🐱", fond: "bg-amber-200" },
  { en: "Dog", fr: "chien", emoji: "🐶", fond: "bg-sky-200" },
  { en: "Sun", fr: "soleil", emoji: "☀️", fond: "bg-yellow-200" },
];

export default function Accueil() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-sky-100 to-emerald-100 flex flex-col items-center justify-center gap-8 p-6">
      <h1 className="text-4xl font-bold text-sky-900 text-center">My Little English World</h1>
      <div className="flex flex-wrap justify-center gap-6">
        {MOTS.map((m) => (
          <div key={m.en} className={`${m.fond} rounded-3xl shadow-lg w-40 h-48 flex flex-col items-center justify-center gap-2`}>
            <span className="text-7xl" aria-hidden>{m.emoji}</span>
            <span className="text-2xl font-bold text-slate-800">{m.en}</span>
            <span className="text-sm text-slate-600">{m.fr}</span>
          </div>
        ))}
      </div>
      <p className="text-sm text-slate-500">Version de test 0.1 : l&apos;appli arrive bientôt.</p>
    </main>
  );
}
