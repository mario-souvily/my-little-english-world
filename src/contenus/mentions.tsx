/**
 * mentions.tsx — Textes légaux de l'appli (ADR-028) : politique de confidentialité et crédits.
 * UNE SEULE SOURCE pour l'appli (pages /confidentialite/ et /credits/). La page publique exigée par Google Play
 * (store/politique-de-confidentialite.html) est une COPIE de ce texte : si tu changes l'un, change l'autre et
 * la date DATE_POLITIQUE (edition.ts).
 * My English World, l'autre appli du dépôt, a son propre texte : src/grands/Politique.tsx (ADR-039).
 * Ce texte décrit l'édition PUBLIQUE (aucun envoi de données). Si un jour des données sortent du téléphone
 * (partage, statistiques, comptes), ce texte devient faux : réécris-le AVANT de publier.
 */
import { TextePolitiqueGrands } from "@/grands/Politique";
import { APPLI_GRANDS } from "@/metier/appli";
import { CONTACT, DATE_POLITIQUE, EDITEUR } from "@/metier/edition";

export function TextePolitique() {
  // My English World (9-15 ans) a sa propre politique, plus courte : elle n'a ni compagnon, ni photos, ni espace parent fermé.
  if (APPLI_GRANDS) return <TextePolitiqueGrands />;
  const contact = CONTACT || "l'adresse indiquée sur la fiche de l'appli dans Google Play";
  return (
    <>
      <p className="text-[14px] text-[#3D5A78]">Dernière mise à jour : {DATE_POLITIQUE}. Éditeur : {EDITEUR}.</p>
      <h2>En bref</h2>
      <p>
        My Little English World est une appli pour apprendre l’anglais aux jeunes enfants. <b>Elle ne collecte aucune donnée, ne contient aucune publicité et aucun traceur.</b> Tout ce que vous y
        saisissez reste sur votre appareil.
      </p>
      <h2>Ce qui est enregistré, et où</h2>
      <p>Pour fonctionner, l’appli enregistre sur votre appareil, et nulle part ailleurs :</p>
      <ul>
        <li>le prénom ou le surnom que vous donnez à chaque enfant (4 au plus) ;</li>
        <li>le compagnon choisi, le niveau de jeu et les réglages ;</li>
        <li>les progrès : leçons terminées, mots réussis ou à revoir, étoiles, jours de jeu, cadeaux du compagnon ;</li>
        <li>les « mots de la famille » que vous ajoutez, avec leurs photos.</li>
      </ul>
      <p>Ces informations ne sont pas envoyées à l’éditeur ni à qui que ce soit. L’éditeur ne peut pas les voir. Il n’y a ni compte, ni inscription, ni adresse e-mail demandée.</p>
      <h2>Ce que l’appli ne fait pas</h2>
      <ul>
        <li>pas de publicité, pas d’achat dans l’appli ;</li>
        <li>pas de mesure d’audience, pas de traceur, pas d’identifiant publicitaire ;</li>
        <li>pas d’accès à la position ni aux contacts ; le micro ne sert que si l’enfant touche le bouton « micro » pour s’enregistrer et s’écouter : l’enregistrement reste dans la mémoire de l’appli le temps de l’écoute, il n’est ni conservé ni envoyé ; l’appareil photo et la galerie ne servent que si vous choisissez vous-même une photo pour un « mot de la famille » ;</li>
        <li>pas de lien vers l’extérieur dans l’espace des enfants ; l’espace parent est protégé par une question.</li>
      </ul>
      <h2>Autorisation « Internet »</h2>
      <p>L’appli déclare l’autorisation Internet parce que son moteur d’affichage en a besoin pour démarrer. Elle n’envoie aucune donnée et fonctionne sans connexion.</p>
      <h2>Voix et sauvegarde du téléphone</h2>
      <p>
        Les mots sont prononcés par la synthèse vocale de votre appareil (par exemple « Services vocaux Google »), qui suit ses propres règles. Si la sauvegarde Android est activée sur votre
        appareil, les données de l’appli peuvent être copiées dans votre propre compte Google, comme pour vos autres applis : c’est vous qui la réglez dans les paramètres du téléphone.
      </p>
      <h2>Enfants</h2>
      <p>
        L’appli est destinée aux enfants, sous la responsabilité d’un parent. Elle respecte le règlement européen sur la protection des données (RGPD), la loi américaine COPPA et les règles
        « Familles » de Google Play : aucune donnée personnelle d’enfant n’est collectée ni transmise.
      </p>
      <h2>Supprimer les données</h2>
      <p>
        Dans l’espace parent, vous pouvez remettre à zéro les progrès d’un enfant, retirer un enfant, retirer un mot de la famille, ou tout effacer d’un coup (« Effacer toutes les données »).
        Désinstaller l’appli efface aussi tout.
      </p>
      <h2>Contact</h2>
      <p>Une question sur cette politique : {contact}.</p>
      <h2 lang="en">Summary in English</h2>
      <p lang="en">
        My Little English World collects no data, shows no ads and contains no trackers. Children’s first names, progress, settings and the family photos a parent may add are stored on the device
        only and are never sent to the publisher or to anyone else. There is no account. A parent can erase everything from the parent area or by uninstalling the app. Contact: {contact}.
      </p>
    </>
  );
}

/** Œuvres et outils utilisés, avec leur licence. Ajoute une ligne à chaque nouvelle source (images, sons, polices). */
export const CREDITS: { quoi: string; source: string; licence: string }[] = [
  { quoi: "Voix anglaise des mots, des phrases, des dialogues et des histoires", source: "Voix de synthèse Piper « en_GB-aru-medium » (projet Rhasspy / Open Home Foundation), entraînée sur le corpus de parole ARU de l’université de Liverpool (Acoustics Research Unit)", licence: "Logiciel : licence MIT · voix : Creative Commons Attribution 4.0 (CC BY 4.0)" },
  { quoi: "Histoires, dialogues et consignes", source: `${EDITEUR}, écrits pour cette appli`, licence: "Tous droits réservés" },
  { quoi: "Comptines et chansons", source: "LibriVox : « The Baby’s Songbook » (Carol Stripling), « The Baby’s Opera » (Jenn Broda), « Christmas Carol Collection » 2009 et 2010", licence: "Domaine public" },
  { quoi: "Images dessinées des mots et de la maison", source: "Fluent Emoji, Microsoft", licence: "Licence MIT" },
  { quoi: "Polices d’écriture", source: "Baloo 2 (Ek Type) et Nunito (Vernon Adams et contributeurs)", licence: "SIL Open Font License 1.1" },
  { quoi: "Compagnons, décors, jeux et textes des leçons", source: `${EDITEUR}, créés pour cette appli`, licence: "Tous droits réservés" },
  { quoi: "Programme", source: "Next.js, React, Tailwind CSS, Capacitor", licence: "Licence MIT" },
];
