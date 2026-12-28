/**
 * Politique.tsx — Politique de confidentialité de MY ENGLISH WORLD (9-15 ans), affichée par /confidentialite/
 * quand l'appli construite est celle des grands (mentions.tsx, ADR-039).
 * CHAQUE PHRASE DOIT RESTER VRAIE : si tu ajoutes une fonction qui enregistre ou envoie quelque chose, corrige ce
 * texte ET sa copie publique store/my-english-world/politique-de-confidentialite.html, puis change la date
 * (DATE_POLITIQUE ci-dessous, et celle de la page publique). Même contenu que la page publique, à tenir identiques.
 */
import { CONTACT, EDITEUR } from "@/metier/edition";

/** Date de la dernière modification de CE texte (celle de l'appli des petits est dans edition.ts). */
const DATE_POLITIQUE = "28 décembre 2026";

export function TextePolitiqueGrands() {
  return (
    <>
      <p className="text-[14px] text-[#3D5A78]">Dernière mise à jour : {DATE_POLITIQUE}. Éditeur : {EDITEUR}.</p>
      <h2>En bref</h2>
      <p>
        My English World est une appli pour apprendre l’anglais, destinée aux enfants et aux adolescents de 9 à 15 ans. <b>Elle ne collecte aucune donnée, ne contient aucune publicité et aucun traceur.</b> Tout ce qui y est saisi reste sur l’appareil.
      </p>
      <h2>Ce qui est enregistré, et où</h2>
      <p>Pour fonctionner, l’appli enregistre sur l’appareil, et nulle part ailleurs :</p>
      <ul>
        <li>le prénom ou le surnom de chaque joueur (4 au plus) ;</li>
        <li>la tranche d’âge choisie à l’inscription (9-11 ans ou 12-15 ans), la langue de l’appli et les réglages ;</li>
        <li>les progrès : leçons terminées, mots réussis ou à revoir, étoiles, points, badges, jours de jeu.</li>
      </ul>
      <p>Ces informations ne sont pas envoyées à l’éditeur ni à qui que ce soit. L’éditeur ne peut pas les voir. Il n’y a ni compte, ni adresse e-mail demandée, ni date de naissance.</p>
      <h2>Ce que l’appli ne fait pas</h2>
      <ul>
        <li>pas de publicité, pas d’achat dans l’appli ;</li>
        <li>pas de mesure d’audience, pas de traceur, pas d’identifiant publicitaire ;</li>
        <li>pas de messagerie, pas de profil public, aucun échange avec d’autres joueurs ;</li>
        <li>pas d’accès à la position, aux contacts, à l’appareil photo ni aux photos ;</li>
        <li>pas de lien vers l’extérieur.</li>
      </ul>
      <h2>Le micro</h2>
      <p>
        Le micro ne sert que si le joueur touche le bouton « micro » pour répéter une phrase et se réécouter. L’enregistrement reste dans la mémoire de l’appli le temps de l’écoute : il n’est ni conservé, ni envoyé, ni analysé. L’appli fonctionne aussi sans autoriser le micro.
      </p>
      <h2>Autorisation « Internet »</h2>
      <p>L’appli déclare l’autorisation Internet parce que son moteur d’affichage en a besoin pour démarrer. Elle n’envoie aucune donnée et fonctionne sans connexion.</p>
      <h2>Voix et sauvegarde du téléphone</h2>
      <p>
        L’anglais est dit par des voix enregistrées dans l’appli. Les rares textes sans enregistrement sont dits par la synthèse vocale de l’appareil (par exemple « Services vocaux Google »), qui suit ses propres règles. Si la sauvegarde Android est activée sur l’appareil, les données de l’appli peuvent être copiées dans votre propre compte Google, comme pour vos autres applis : c’est vous qui la réglez dans les paramètres du téléphone.
      </p>
      <h2>Le code de sauvegarde</h2>
      <p>
        Dans « Réglages et parents », vous pouvez créer un code qui contient les prénoms, les réglages et les progrès, pour les recopier sur un autre appareil. Ce code n’est envoyé nulle part par l’appli : c’est vous qui le copiez ou le partagez, avec qui vous voulez.
      </p>
      <h2>Enfants</h2>
      <p>
        L’appli s’adresse à des mineurs, sous la responsabilité d’un parent : l’inscription se fait avec lui. Elle respecte le règlement européen sur la protection des données (RGPD), la loi américaine COPPA et les règles « Familles » de Google Play : aucune donnée personnelle d’enfant n’est collectée ni transmise.
      </p>
      <h2>Supprimer les données</h2>
      <p>Dans « Réglages et parents », vous pouvez retirer un joueur ou tout effacer d’un coup (« Effacer toutes les données »). Désinstaller l’appli efface aussi tout.</p>
      <h2>Contact</h2>
      <p>Une question sur cette politique : {CONTACT}.</p>
      <h2 lang="en">Summary in English</h2>
      <p lang="en">
        My English World teaches English to children and teenagers aged 9 to 15. It collects no data, shows no ads and contains no trackers. It stores on the device only: each player’s first name or nickname (up to 4), the age range chosen at sign-up (9-11 or 12-15), the app language and settings, and learning progress (lessons, words, stars, points, badges, days played). None of this is sent to the publisher or to anyone else. There is no account, no messaging and no contact with other players. The microphone is used only when the player taps the “microphone” button to repeat a sentence and hear it back: the recording is neither stored nor sent. All data can be erased in “Settings and parents”, or by uninstalling the app.
      </p>
    </>
  );
}
