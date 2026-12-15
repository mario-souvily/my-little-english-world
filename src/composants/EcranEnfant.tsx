"use client";
/**
 * EcranEnfant.tsx — L'écran de l'enfant après l'accueil : « Hello Alessia! » avec son compagnon.
 * Les leçons ne sont pas encore construites : le bouton le dit, il n'ouvre rien (pas de fonction simulée).
 */
import Link from "next/link";
import { useEffect, useState } from "react";
import { BoutonRetour } from "@/composants/BoutonRetour";
import { Compagnon } from "@/composants/Compagnon";
import { lireCompagnon, surChangement } from "@/donnees/stockage";
import { hexDe, phrase, type ChoixCompagnon } from "@/metier/compagnons";
import { dire } from "@/metier/voix";

export function EcranEnfant({ enfant, prenom }: { enfant: string; prenom: string }) {
  const [choix, setChoix] = useState<ChoixCompagnon | null>(null);
  useEffect(() => {
    const lire = () => setChoix(lireCompagnon(enfant));
    lire();
    return surChangement(lire);
  }, [enfant]);

  return (
    <main className="min-h-screen bg-ciel flex flex-col items-center px-5 pt-5 pb-8 gap-5 max-w-[480px] mx-auto w-full">
      <div className="self-stretch flex items-center justify-between">
        <BoutonRetour vers="/" />
      </div>
      <h1 className="titre text-[44px] leading-none text-encre text-center">Hello {prenom}!</h1>
      <button type="button" onClick={() => dire(`Hello ${prenom}!`)} aria-label="Écouter" className="bg-white rounded-[40px] shadow-[0_10px_0_#CFE3F5] w-full flex flex-col items-center gap-2 py-8">
        {choix ? (
          <>
            <Compagnon animal={choix.animal} couleur={hexDe(choix.couleur)} taille={200} etiquette={`Compagnon de ${prenom}`} />
            <span className="titre text-[26px] text-[#5B3A9E]">{phrase(choix)}</span>
          </>
        ) : (
          <span className="titre text-[24px] text-[#5B3A9E] px-6 text-center">Choose your friend first!</span>
        )}
      </button>
      <Link href={`/compagnon/${enfant}/`} className="titre self-stretch h-[64px] rounded-full bg-[#5B3A9E] shadow-[0_6px_0_#3E2670] text-white text-[22px] flex items-center justify-center">
        Change my friend
      </Link>
      <button type="button" disabled className="titre self-stretch h-[72px] rounded-full bg-[#9AA9B8] text-white text-[26px] opacity-80" aria-describedby="bientot">
        Let&apos;s play!
      </button>
      <p id="bientot" className="text-[15px] text-[#3D5A78] text-center">Les leçons arrivent dans une prochaine version.</p>
    </main>
  );
}
