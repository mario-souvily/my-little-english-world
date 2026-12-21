import Link from "next/link";

/** Affiché quand l'adresse d'un enfant ne correspond à aucun enfant de la famille (retiré, ou lien ancien). */
export function EnfantInconnu() {
  return (
    <main className="min-h-screen bg-ciel flex flex-col items-center justify-center gap-5 px-6">
      <p className="titre text-[28px] text-encre text-center">Who&apos;s playing?</p>
      <Link href="/" className="titre h-14 px-10 rounded-full bg-encre text-white text-[20px] flex items-center">
        OK
      </Link>
    </main>
  );
}
