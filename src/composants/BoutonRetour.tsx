import Link from "next/link";

/** Bouton rond « retour » (52 px), commun à tous les écrans enfant. */
export function BoutonRetour({ vers }: { vers: string }) {
  return (
    <Link href={vers} aria-label="Retour" className="w-[52px] h-[52px] rounded-full bg-white flex items-center justify-center shadow-[0_4px_0_#DCCFF5]">
      <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#123A63" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
    </Link>
  );
}
