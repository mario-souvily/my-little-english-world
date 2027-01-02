# Pièges et zones sensibles

## Construction et APK

- N'ajoute ni route API ni fonction serveur dynamique : avec `output: "export"`, le build échoue.
- Garde `trailingSlash: true` : Capacitor sert des fichiers (`/page/index.html`), pas des routes.
- La CLI Capacitor 9 exige Node 24 ; le workflow et ton PC doivent l'avoir.
- Capacitor 9 compile en Java 21 : ne baisse pas `java-version` dans le workflow.
- `@capacitor/core`, `@capacitor/android` et `@capacitor/cli` doivent avoir la MÊME version majeure.
- Ne change pas la clé de signature d'un APK déjà installé : Android refuse la mise à jour, il faut désinstaller (et les progrès non envoyés sont perdus).
- `android/cles/test.keystore` est volontairement dans le dépôt (clé de test, mot de passe public). Ne mets JAMAIS la clé définitive dans le dépôt : elle va dans les secrets GitHub.
- `android/local.properties` contient le chemin du SDK de ta machine : il est ignoré par git, ne le commite pas.

## Next.js 16

- Next.js 16 a des changements de rupture : lis `node_modules/next/dist/docs/` avant d'écrire du code (voir AGENTS.md).
- `next dev` réécrit le bloc Next.js d'AGENTS.md : commite-le tel quel.

## Écrans enfant (v0.2)

- Les pages `/compagnon/[enfant]/` et `/enfant/[enfant]/` sont générées au build pour chaque enfant de `enfants.ts` (`generateStaticParams`, `dynamicParams = false`). Ajouter un enfant = l'ajouter dans `enfants.ts` puis reconstruire.
- Le stockage n'existe pas pendant le build : lis-le uniquement dans `useEffect`. Le premier affichage montre « ? » une fraction de seconde : c'est voulu.
- `voix.ts` utilise la synthèse vocale du navigateur ; la WebView Android ne l'a souvent pas : le téléphone peut rester muet. Ce n'est pas un bug ; les vrais sons arrivent en phase 4.
- Le bouton « Let's play! » est volontairement désactivé : les leçons ne sont pas encore construites. Ne le branche pas sur un écran factice.
- Polices Baloo 2 et Nunito : `next/font/google` les télécharge AU BUILD et les embarque ; l'appli n'appelle pas Google à l'exécution.

## Version 0.3

- `AndroidManifest.xml` contient `<queries>` pour `android.intent.action.TTS_SERVICE` : sans lui, Android 11+ cache le moteur de voix au plugin et l'appli est muette. Ne le retire pas.
- `voix.ts` : un nouvel appel coupe la phrase en cours (jeton). Une promesse du plugin peut rester en attente après un arrêt : c'est sans effet, ne « corrige » pas en attendant la fin.
- Identifiants de leçons « <catégorie>-<n> » calculés par `vocabulaire.ts` : les progrès en dépendent. Ajoute les nouveaux mots EN FIN de catégorie.
- `JeuEcoute` porte `data-cible` et `data-en` : ils servent aux tests automatiques (robot qui joue). Garde-les.
- Les bulles animées (`.saute`) ne sont jamais « stables » pour Playwright : clique avec `force: true` dans les tests.
- Saisons « par mois » (décembre = hiver), pas astronomiques : c'est ce qu'on apprend aux enfants.
- body a un padding `env(safe-area-inset-*)` : l'APK s'affiche sous la barre d'état (Android 15+).
- Barrière parent = multiplication : empêche un enfant d'entrer par hasard, ce n'est pas une protection contre un adulte.

## Partage (ADR-008)

- `config-partage.ts` ne contient QUE la clé publique « publishable ». Jamais la clé secrète ni service_role.
- Pendant `appliquerInstantane`, `ignorerEvenements` empêche la boucle « j'écris → ça déclenche un partage → j'écris… ». Ne le retire pas.
- Une remise à zéro écrit `remiseAZero` (date) : sans elle, le partage ramènerait les anciens progrès depuis l'autre appareil.
- Le PC (http://localhost:3333) et l'APK sont deux « appareils » différents : chacun doit être relié avec le code famille.
- Tests : `tests/fusion.test.ts` (npx tsx) et `tests/partage-deux-appareils.py` (Playwright, base simulée).

## Images et catégories (ADR-009)

- `src/contenus/images-3d.ts` est GÉNÉRÉ : après un ajout de mot, relance `lister-emojis.ts` puis `generer_images.py` (mode d'emploi en tête du script).
- La clé d'une image est « catégorie|mot » : « orange » existe en couleur (tache) et en fruit (🍊). Le jeu ne propose jamais deux fois le même mot anglais dans une question.
- Fourchette et couteau de table n'existent qu'ensemble dans Fluent : le script coupe l'image en deux (DECOUPES). Ne remplace pas par 🍴.
- Les îles ajoutées ont décalé l'ordre ; les identifiants de leçons de « repas » et « objets » ont changé (personne n'y était arrivé au 15/12/2026).

## Consignes (ADR-011)

- Les seuils (3 et 8 îles terminées) sont dans `consignes.ts` ; une île compte seulement si TOUTES ses leçons ont une étoile.
- L'accueil n'a pas d'enfant : sa consigne est toujours bilingue.
- La carte ne dit sa consigne qu'à l'arrivée (`dejaDit`), sinon elle la répéterait à chaque synchronisation.
- Test de la voix sans téléphone : remplace `speechSynthesis` par un faux qui note les phrases (voir l'historique du 15/12/2026) et vérifie l'ordre français → anglais.

## Micro (ADR-012)

- `ecoute.ts` coupe la voix de l'appli AVANT d'écouter : sinon le téléphone reconnaît sa propre voix.
- Chrome récent expose `SpeechRecognition` sans préfixe : un test qui ne simule que `webkitSpeechRecognition` utilise le vrai service et échoue. Simule les deux.
- Ne rends pas `prononciation.ts` plus sévère sans essai réel avec les enfants (tests : `npx tsx tests/prononciation.test.ts`).
- La permission RECORD_AUDIO et la déclaration `RecognitionService` viennent du manifeste du plugin (fusion automatique au build).

## Images (ADR-013)

- Après toute modification d'images, fabrique une planche de contrôle (toutes les images avec leur mot) et regarde-la entière : c'est ainsi qu'ont été repérés « merci = fleurs », « towel = panier », « tummy = femme enceinte ».
- Identifiants des leçons recalculés le 15/12/2026 (leçons de 4 mots) : les étoiles déjà gagnées restent sur « politesse-1 », etc., même si les mots de la leçon ont changé.

## Histoires (ADR-015)

- N'ajoute que des textes du domaine public (avant 1929, date sûre) ou écrits pour l'appli.
- Chaque image d'une page doit exister pour le couple (mot, catégorie) : vérifie avec un script qui parcourt HISTOIRES (sinon ⭐ s'affiche).
- `lire()` attend la fin de l'air avant la voix ; le drapeau `quitte` empêche une page quittée de parler.

## Voix (ADR-017)

- Ne repasse pas `direSuite` à un appel par morceau : la voix Android redevient saccadée. `regrouper` colle les morceaux voisins de même langue.
- Ne remets pas de pitch différent de 1 : certains moteurs Android déforment le son.
- Ne remets pas de micro pour juger la prononciation des enfants : la reconnaissance vocale ne comprend pas les voix de 4-6 ans (essai réel du 17/12/2026).
- Le champ `oral` des progrès est obsolète mais doit rester dans le type : d'anciennes données et le partage peuvent encore le contenir.
- Voix encore hachée sur un téléphone : la voix anglaise n'est sans doute pas installée hors ligne. Réglages Android → Synthèse vocale → Services vocaux Google → installer « Anglais (Royaume-Uni) ».

## Lecteur d'histoires (ADR-018)

- La lecture continue repose sur `tour` (useRef) : chaque nouvelle lecture (page, pause, retour) incrémente le numéro, et une lecture plus ancienne s'arrête d'elle-même. Ne remplace pas par un simple booléen : deux lectures se chevaucheraient.
- Le nettoyage de l'effet appelle `arreter()` : sans lui, la voix continue après Pause ou après avoir quitté la page.
- N'ajoute pas d'air (`notes`) aux lignes de comptine : seulement à l'intro. Les bips entre chaque ligne cassaient le rythme.
- Une image d'histoire qui n'existe pas donne une étoile ⭐ par défaut : vérifie chaque [mot, catégorie] contre images-3d.ts.

## Famille et enfants (ADR-010)

- Ne renomme JAMAIS les clés `alessia` et `eleanor` : les progrès déjà enregistrés sont rangés dessous.
- Ne remets pas de liste d'enfants en dur dans les pages : toute adresse d'enfant doit exister au build (`EMPLACEMENTS`), le prénom se lit sur l'appareil après le montage (`useFamille`, `useProfil`).
- Un emplacement libéré puis réutilisé doit repartir de zéro : `ajouterEnfant` et `retirerEnfant` écrivent une remise à zéro datée. Ne la retire pas : le partage ramènerait les anciens progrès.
- Si tu ajoutes une donnée par enfant, ajoute-la aussi à `instantane`, `appliquerInstantane` et `fusionner`.
- Vitesse de la voix : `VITESSE_PAR_DEFAUT` (voix.ts) a été ralentie à 0.65 le 21/12/2026 (« elle parle trop vite »).

## Contes audio (ADR-019)

- Un conte audio est un fichier mp3 dans `public/audio/histoires/` + une entrée de `contes-audio.ts` avec `debut` (secondes) pour chaque page. Si tu changes le fichier, refais TOUS les `debut` (transcription Whisper, voir ADR-019).
- Ne mets dans l'appli que des enregistrements au domaine public (LibriVox, vérifier la page du livre) ; note la source dans l'ADR.
- `LecteurConte` tente de lancer le son tout seul ; si Android refuse (geste requis), le bouton Play reste à toucher : ne le retire pas.
- Les mots d'image sans catégorie (`["straw"]`) viennent de `EMOJIS` dans `images.ts` : un mot absent donne ⭐.
- L'API LibriVox répond 403 aux requêtes Python (urllib) : utilise `curl`. Wikimedia limite fortement les requêtes (HTTP 429) : espace-les d'au moins 1,5 s et mets un User-Agent.

## Chansons audio (ADR-020)
- Les chansons sont des entrées `sorte: "comptine"` avec `audio` dans `contes-audio.ts` : le code de lecture est le même que pour les contes.
- La transcription automatique rate le chant avec `base.en` ou `vad_filter` : utilise `small.en`, sans filtre, pour retrouver les minutages.
- Si tu remplaces un mp3, refais TOUS les `debut` de la chanson.
- La synthèse vocale (`LecteurSynthese`) n'est plus utilisée par aucune entrée : ne la supprime pas sans validation (elle sert si on ajoute un texte sans enregistrement).

## Histoires de Beatrix Potter (ADR-021) et fin de jeu (ADR-022)
- Le texte `anglais` des contes vient d'une transcription automatique : il peut contenir de petites erreurs d'écoute ; les noms propres ont été corrigés à la main. Ne le « corrige » pas sans réécouter.
- Les pages sont découpées par blocs d'environ 45 secondes ; si tu coupes ou remplaces un mp3, refais tous les `debut`.
- Avant d'ajouter un conte : lis la transcription entière (violence cachée à la fin, comme le fusil de *Fierce Bad Rabbit*).
- `Celebration.tsx` : canvas plein écran non cliquable ; ne mets pas les particules dans un `useState` ; il se coupe tout seul.

## Mise à jour de l'APK (ADR-023)
- La clé de lecture (`MLEW_LECTURE_TOKEN`) ne doit venir QUE du secret GitHub, jamais être écrite dans un fichier, un message ou un commit ; elle doit être en lecture seule sur ce seul dépôt (voir ADR-023). Elle ne va que dans l'APK.
- `NEXT_PUBLIC_BUILD` n'existe que dans la construction GitHub Actions ; en local, l'espace parent affiche « développement ».
- Le lien s'ouvre dans le navigateur du téléphone (pas dans l'appli) ; il n'est que dans l'espace parent, jamais dans l'espace enfant.


## Chansons de Noël (ADR-025)
- Les MP3 viennent de LibriVox (domaine public) : garde la mention du chanteur dans `contes-audio.ts`. Ne remplace jamais par un enregistrement commercial.
- Chaque fichier est coupé AVANT la fin : si tu remplaces un MP3, refais tous les `debut`.
- Jingle Bells : seul le couplet 1 + refrain est gardé (le couplet 2 parle de tomber dans une congère).

## Navigation (ADR-026)
- Ne retire pas `<Navigation />` de `layout.tsx` : c'est lui qui coupe la voix entre deux écrans et qui gère le retour Android.
- Ajoute tout nouvel écran dans `parentDe` (Navigation.tsx) si son parent n'est pas la carte, sinon le retour Android ira à la carte.
- `@capacitor/app` doit garder la même version majeure que `@capacitor/core` (9).
- Dans `JeuEcoute`, passe par `plusTard()` et non `setTimeout` : sinon la voix parle encore après avoir quitté le jeu.
- L'animation `main { animation: apparait }` s'applique à tout `<main>` : un écran qui re-monte son `<main>` (clé qui change) rejoue le fondu, c'est voulu.

## Mini-jeux, maison, album, mots de la famille, jeu à deux (ADR-027)
- Ne change JAMAIS l'`id` d'un cadeau (`recompenses.ts`) : les achats enregistrés le référencent. Un prix peut changer ; le solde ne descend jamais sous zéro.
- Tout nouveau champ des progrès DOIT être ajouté dans `fusionnerProgres` (`fusion.ts`), sinon il est effacé à la première synchronisation. Ajoute son test dans `tests/recompenses.test.ts`.
- Un appareil resté sur une ANCIENNE version de l'appli ne connaît pas `bonus`, `achats`, `tenue`, `journal` : il les ignore chez lui, mais ne les efface pas chez les autres (le maximum / l'union les conserve). Mets à jour tous les appareils.
- `mlew.mesmots` (photos) n'est PAS dans `instantane()` et utilise son propre événement (`surMesMots`) : ne l'ajoute pas au partage.
- Les photos sont réduites à 320 px AVANT l'enregistrement (`reduirePhoto`) : sans cela, 3 photos de téléphone remplissent le stockage.
- `JeuGlisser` : garde `touch-action: none` sur les étiquettes et `setPointerCapture` ; sinon la page défile au lieu de glisser. Les deux façons de jouer (glisser, toucher-toucher) doivent rester.
- `JeuMemory` : le `verrou` empêche une 3e carte pendant l'attente ; ne le retire pas.
- Dans les jeux, les minuteries passent par `plusTard()` (annulées en quittant l'écran) : n'utilise pas `setTimeout` nu, la voix parlerait sur l'écran suivant.
- `JeuEcoute` : `annonce` (jeu à deux) n'est volontairement pas dans les dépendances de l'effet ; `sansRattrapage` évite de mélanger des mots du vocabulaire aux photos de famille.
- Vrai ou faux et phrases du bilan : pas d'article devant le mot (« a », « the » selon le cas) sauf modèles vérifiés dans `bilan.ts`. Si tu ajoutes une catégorie de vocabulaire, relis les phrases produites (le test les parcourt toutes).
- Repères des accessoires (`REPERES`) : relevés sur une planche de contrôle ; refais-la si tu ajoutes un animal ou un accessoire.
- Les attributs `data-jeu`, `data-vrai`, `data-reponse`, `data-depot`, `data-etiquette`, `data-cadeau`, `data-etat`, `data-solde`, `data-tour`… servent au robot de test : garde-les.
- Le robot remplace `speechSynthesis` par un faux ; il ne prouve rien sur la voix du téléphone.

## Édition publique / Google Play (ADR-028)
- Toute adresse de serveur doit être écrite `EDITION_PUBLIQUE ? "" : "https://…"` avec `EDITION_PUBLIQUE` défini DANS LE MÊME FICHIER (`process.env.NEXT_PUBLIC_EDITION === "play"`) : importée d'un autre fichier, la condition n'est pas simplifiée et l'adresse reste dans l'appli (vécu le 25/12/2026). `play.yml` échoue sinon.
- N'écris jamais « alessia » ou « eleanor » en dur dans un composant : passe par `EMPLACEMENTS` (l'édition publique utilise `enfant1…`).
- La famille peut être VIDE dans l'édition publique : ne suppose pas `famille[0]`.
- L'identifiant `com.mariosouvily.mylittleenglishworld` est définitif dès la première publication. La clé de signature aussi : jamais dans le dépôt.
- Le texte de la politique existe en deux exemplaires (`src/contenus/mentions.tsx` et `store/politique-de-confidentialite.html`) : modifie les deux et la date.
- Avant d'ajouter une bibliothèque : vérifie qu'elle n'envoie rien (statistiques, polices chargées en ligne). `tests/robot-public.mjs` échoue à la première requête vers l'extérieur.
- Toute nouvelle source (image, son, police) doit avoir sa ligne dans `CREDITS` (mentions.tsx) et une licence qui autorise la diffusion publique.

## Images (ADR-029)
- `generer_images.py` a besoin de `rsvg-convert` et du module Python `regex` ; il met environ 10 minutes (212 images en 512 px).
- `images-3d.ts` garde son nom mais contient les dessins « Color » : ne le renomme pas (imports).
- La pastille de `ImageMot` réduit l'image à 72 % du carré : en dessous de 50 px de côté, l'image devient très petite.
- Dans `Maison.tsx`, le mur s'arrête à 63 % de la hauteur : si tu changes le dessin de la pièce, revois les repères `x`, `y` des meubles (`recompenses.ts`).

## Chasse, défis, mot du jour, histoires personnalisées, mode voiture (ADR-030)
- Après tout changement du vocabulaire ou des images : `npx tsx scripts/mot-du-jour.ts` (le test échoue si `public/mot-du-jour.json` n'est pas à jour). Le widget et l'appli doivent donner le MÊME mot.
- `MotDuJourWidget.java` lit `assets/public/mot-du-jour.json` : ne déplace pas ce fichier, ne change pas ses clés `en`, `fr`, `image`.
- Le widget n'a été vérifié que par la compilation : regarde-le sur un téléphone avant de le vanter sur la fiche du Store.
- Histoires personnalisées : jamais d'adjectif accordé en français (« content », « fatigué ») ni de « he / she » en anglais : on ne connaît pas le genre de l'enfant. Le test le vérifie pour quelques mots seulement : relis.
- `Scene.tsx` lit le compagnon d'après l'adresse (`/…/<enfant>/…`) : dans le jeu à deux et l'espace parent, c'est le chat rose (voulu).
- Défis : les buts (`JOURS_BUT`, `LECONS_BUT`, `MOTS_BUT`) doivent rester atteignables en 4 jours de 10 minutes. Ne montre jamais un défi « raté ».
- Les cadeaux rares (`RARES`) ont un prix de 0 et un nombre de médailles : `accessible()` contrôle les deux ; ne les mets pas dans `MEUBLES`.
- Icône et écran de démarrage : refaits par `scripts/store/icones.py` ; ne remets pas les fichiers de Capacitor (`npx cap add` les écraserait).
- `Compagnon.tsx` version 2 : toute modification d'un dessin oblige à revoir `REPERES` (accessoires) sur une planche complète.

## Voix enregistrées (ADR-031)
- **La clé d'un enregistrement est le texte anglais EXACT** (majuscules, ponctuation). Si tu changes un texte anglais (mot, consigne, dialogue, histoire), relance `npx tsx scripts/voix/textes.ts > /tmp/textes-voix.json` puis `python3 scripts/voix/generer_voix.py <dossier du modèle> /tmp/textes-voix.json` ; sinon ce texte retombe en silence sur la synthèse du téléphone. `tests/parcours.test.ts` le signale.
- **Ne colle jamais deux textes enregistrés** en un seul appel à la voix : `direSuite` ne regroupe que les morceaux SANS enregistrement.
- **Un mot isolé « non reconnu » par le contrôle n'est pas forcément faux** (une demi-seconde de son est dure à reconnaître). Écoute les fichiers de `scripts/voix/rapport.json` avant de les juger.
- **Voix de Max** : clé « m|texte ». Un même texte peut exister dans les deux voix.
- **Ne remplace pas la voix par un service en ligne** sans lire ses conditions : redistribuer des sons dans une appli publique n'est pas toujours permis.
- **Le prénom de l'enfant ne peut pas être enregistré** : toute phrase qui le contient est dite par la synthèse. N'en mets pas dans les dialogues ni dans les histoires simples.

## Parcours et niveaux (ADR-032)
- **Ne change pas les identifiants** des leçons (`<île>-<n°>`) ni des activités (`dialogue-<id>`, `tracer-1`…) : les étoiles enregistrées y sont attachées.
- **Ajouter un mot au milieu d'une île redécoupe ses leçons** : ajoute en fin d'île.
- **`LECONS`, `ILES`, `TOUS_LES_MOTS` (vocabulaire.ts) ne contiennent que les leçons de MOTS** (niveaux 1 et 2, saisons). Les niveaux 3 et 4 sont dans `parcours.ts` (`ACTIVITES`). Pour tout le parcours, utilise `GROUPES`.
- **Une leçon réussie doit rester ouverte** même si la précédente ne l'est pas (l'ordre des îles a changé) : ne retire pas ce test de `estOuverte`.
- **Images des mots nouveaux** : champ `image` du JSON (emoji, `ON:`/`UNDER:`/`IN:`, `FORME:`, `JOUR:`, `LETTRE:`), puis `lister-emojis.ts` et `generer_images.py` (incrémental). Un emoji du téléphone à l'écran = image oubliée ; le test le refuse.
- **`rsvg-convert` échoue sur quelques dessins « Color »** (parapluie : « NoMemory ») : le script prend alors la version « Flat ».

## Activités des niveaux 3 et 4 (ADR-033)
- **Tracer** : le modèle gris et le masque sont dessinés par la MÊME fonction, dans deux toiles superposées. Ne remplace pas le modèle par du texte HTML : il ne serait plus aligné avec le masque.
- **Tracer** : `touch-action: none` sur la toile, sinon la page défile sous le doigt.
- **Micro** : libère toujours le micro (`piste.stop()`), sinon le témoin d'Android reste allumé. Ne garde jamais l'enregistrement (ni fichier, ni stockage) : c'est écrit dans la politique de confidentialité.
- **Dialogues** : la première réponse de `choix` est la bonne ; deux réponses d'une même question n'ont jamais la même image.
- **« Lire »** : aucun son avant la réponse, sinon l'enfant écoute au lieu de lire.

## Langue de la famille (ADR-035)
- **`langueFamille()` vaut « fr » pendant l'export statique** : ne l'appelle que dans un effet, un gestionnaire, ou via `useLangue()`.
- **Tout nouveau texte dit ou montré doit exister en français et en espagnol** : dans un écran, `const tr = useTr()` puis `tr("texte français")`, et la traduction dans `src/contenus/traductions-es.ts` (la clé est le texte français EXACT ; si tu corriges une virgule du français, corrige la clé). Dans les contenus : champ `es`. Consignes : `CONSIGNES`.
- **`tr` n'existe que dans un composant** (c'est un hook). Dans un module sans React, ajoute un champ `es` à la donnée (voir `chasse.ts`, `defis.ts`, `bilan.ts`).
- **Pluriels** : en espagnol, zéro se met au pluriel (« 0 lecciones ») ; voir la fiche de l'enfant dans `EspaceParent.tsx`.

## Tablettes (ADR-037)
- **Le `zoom` de `globals.css` agrandit tout** : ne fixe pas de taille en pixels « pour tablette » dans un écran.
- **Impression** : `@media print` remet le zoom à 1 et cache `.non-imprime`. Dans l'appli Android, `window.print()` ne fait rien : passe par `imprimer.ts`.
- **Plugin d'impression** : `registerPlugin(ImprimerPlugin.class)` doit rester AVANT `super.onCreate` dans `MainActivity`.
- **Écran affiché dès l'ouverture de la page** (leçon, fiches, tutoriel) : n'appelle PAS `langueFamille()` ni `sousTitre(cle, mode)` sans langue pendant le rendu ; utilise `useLangue()` et passe la langue. Sinon, en espagnol, React signale l'erreur n° 418 (texte différent de la page exportée). Le robot le vérifie.

## My English World, la deuxième appli (ADR-039)
- **Deux applis sortent du même dépôt.** Avant de modifier un fichier partagé (`stockage.ts`, `voix.ts`, `Enregistreur.tsx`, `SectionSauvegarde.tsx`, `mentions.tsx`, `layout.tsx`, `Navigation.tsx`), demande-toi ce que cela change dans l'AUTRE appli, et lance les robots des deux.
- **`APPLI_GRANDS` se lit dans `src/metier/appli.ts`**, où la comparaison avec `process.env.NEXT_PUBLIC_APPLI` est écrite en toutes lettres. Ne la recopie pas ailleurs sous une autre forme.
- **Ne construis jamais les grands sans `NEXT_PUBLIC_EDITION=play`** : utilise `npm run build:grands`. Sans cela, l'appli démarre avec les prénoms des filles de Mario. `alleger.mjs` arrête le build si un prénom reste.
- **Nouvel écran dans l'appli des petits** (nouveau dossier dans `src/app/`) : ajoute son nom à `A_RETIRER` dans `scripts/grands/alleger.mjs`, sinon le build des grands s'arrête (« Dossiers inattendus »). C'est voulu.
- **`preparer-android.mjs` modifie le projet Android** (nom, icône, manifeste). Dans `apk.yml`, tout ce qui concerne l'appli des petits doit rester AVANT lui. Sur ton poste : `git checkout android capacitor.config.ts` après l'avoir lancé.
- **Dans l'appli des petits, les pages `/g/…` existent à peine** (une seule page d'étape, pour satisfaire l'export statique) : c'est normal, ne « corrige » pas `generateStaticParams`.
- **Identifiants des étapes** (`p2-g-negation`…) : ne les change pas, les étoiles y sont attachées. Les leçons de vocabulaire du palier 1 sont DÉCOUPÉES automatiquement à partir des îles des petits : ajouter un mot à une île de niveau 1 peut redécouper ses leçons du palier 1 (`paquets`, `contenu.ts`).
- **Phrase à trou** : le mot à trouver doit apparaître UNE SEULE fois dans la phrase (mot entier), et chaque mauvaise réponse doit rendre la phrase vraiment fausse. Le premier point est testé, le second ne peut pas l'être : relis.
- **Questions de lecture et d'écoute** : la PREMIÈRE réponse écrite est la bonne (mélangée à l'écran).
- **Bilan raté = rien d'enregistré** (`terminerBilan`) : c'est ce qui garde le palier suivant fermé. N'enregistre pas « 0 étoile ».
- **Tout texte anglais ajouté à `contenu.ts` doit être enregistré** (`scripts/voix`), sinon le téléphone le dit avec sa voix de synthèse. `tests/grands.test.ts` échoue tant qu'un enregistrement manque.
- **Sigles** (`PE`) : à déclarer dans `A_EPELER` (`generer_voix.py`), sinon la voix les lit comme un mot.
- **Après tout enregistrement de voix** : `npx tsx scripts/voix/liste-grands.ts`, sinon `tests/grands.test.ts` échoue. Cette liste dit quelles voix RETIRER de l'appli des petits : ne la modifie jamais à la main.
- **Un texte anglais de l'appli des petits qui existe aussi chez les grands** garde sa voix dans les deux applis : c'est `textes.ts` qui le décide (marque « grands » retirée dès que l'appli des petits s'en sert). Ne déplace pas la boucle des grands dans ce fichier sans relire `ajouter`.
- **Badges** : rangés dans `Progres.lecons` sous `badge-<id>`. Tout code qui parcourt `lecons` doit ignorer ces clés (`points` ne compte que les étapes connues). Ne renomme pas un badge.
- **Deux politiques de confidentialité à tenir identiques** pour les grands : `src/grands/Politique.tsx` (dans l'appli) et `store/my-english-world/politique-de-confidentialite.html` (page publique).
- **Mots des paliers 2 à 6** : aucun doublon entre paliers, et aucun mot déjà appris au palier 1 (le test le refuse, sauf les faux jumeaux listés : « to book », « a square »…). Les verbes au passé d'un seul mot (`won`, `knew`, `wore`) sont entendus comme leurs homophones par le contrôle des voix : la table `EQUIVALENTS` de `generer_voix.py` les connaît.

## Maison agrandie et tableaux de politesse (ADR-040)
- **Hello, Bye-bye, Goodbye** : trois tableaux dans `Scene.tsx`. Garde-les DISTINCTS : le soleil et la rencontre seulement dans Hello, le bus seulement dans Bye-bye, la porte et la nuit seulement dans Goodbye. Ne remets pas une main qui salue seule, ni une porte dans Bye-bye.
- **Ne change pas la traduction de Bye-bye** (« Au revoir ! ») sans demander à Mario : la proposition « Salut, à bientôt ! » lui a été montrée, il n'a pas répondu.
- **Préfixes des identifiants** (`recompenses.ts`) : `a-` accessoire, `m-` objet, `r-` cadeau rare, `p-` pièce, `c-` pelage, `o-1`…`o-8` œuf, `f-` ami, `h-` maison. Ne change JAMAIS un identifiant ni un préfixe : les achats et la tenue enregistrés les référencent, et `estOeuf`, `horsAccessoires`, `pelagePorte` trient par ces listes.
- **`tenue.liste` mélange trois choses** (accessoires, un pelage, un ami). Toute fonction qui la réécrit doit GARDER ce qu'elle ne gère pas : voir `horsAccessoires` dans `acheterCadeau` et `basculerAccessoire`, `sansPelage` dans `basculerPelage`. L'oublier fait disparaître le pelage quand l'enfant met un chapeau (testé).
- **Le carré du compagnon ne prend pas les touchers** (`pointer-events-none` dans `Maison.tsx`) : il recouvre l'œuf, l'ami et des objets. Sans cela, l'œuf prêt ne peut pas être touché (le robot l'a montré).
- **Le milieu de chaque pièce reste vide** (x 31 à 76 %, y > 35 %) : le compagnon y est, et l'arc-en-ciel d'une légende monte haut. Un objet posé là est caché. Le test le refuse.
- **Décors et objets vont ensemble** : l'étagère et le plan de travail de la cuisine, la petite table de la chambre, le meuble de la salle de bains (`Piece.tsx`) portent des objets (`MEUBLES_PIECES`). Déplacer l'un sans l'autre fait flotter les objets. Regarde la pièce ENTIÈRE, tout acheté.
- **Nouvel objet = nouveau dessin** : `npx tsx scripts/images/lister-maison.ts > /tmp/maison-emoji.json` puis `python3 scripts/images/generer_maison.py <dossier fluentui-emoji> /tmp/maison-emoji.json`. Le test échoue tant que `public/images/maison/<id>.webp` manque. Et nouvelle voix : `scripts/voix` (le mot est pris tout seul par `textes.ts`).
- **Nouvel accessoire ou nouvel animal** : refais la planche de contrôle (page temporaire : tous les animaux × toutes les tenues, pelages, signes) et regarde-la en entier ; les repères sont dans `REPERES` et `CAPES`. Le casque (`oreilles`) est dessiné, pas une image : ses quatre nombres sont le centre de la tête, sa demi-largeur et sa demi-hauteur.
- **Pelage** : `Compagnon.tsx` remplace la couleur par `url(#motif)`. Ne calcule jamais une teinte à partir de `couleur` dans ce fichier. L'identifiant du motif vient de `useId` : deux compagnons sur le même écran ne doivent pas partager un motif.
- **L'œuf avance dans `enregistrerPartie`** (`stockage.ts`), seulement quand une leçon est passée en paramètre. Un mini-jeu n'en passe pas : c'est voulu.
- **Un œuf acheté sans champ `oeuf`** (vieille sauvegarde, fusion) est compté comme éclos : ne « répare » pas cela en le remettant à couver.
- **L'ordre des amis dépend de la clé de l'enfant** (`ordreAmis`) : ne change ni la formule ni la liste `AMIS` (ordre compris), sinon les amis déjà nés deviennent d'autres animaux.
- **Les signes de l'âge dépassent du carré du compagnon** (arc-en-ciel, étoiles) : ne le mets pas dans un cadre serré qui coupe ce qui dépasse.

## Entraînement, mémo, bilans de niveau (ADR-041)
- **Identifiants des bilans** : `bilan-1` à `bilan-5` chez les petits (dans `Progres.lecons`, avec les leçons), `p<n>-bilan` chez les grands. Ne les change pas. Tout code qui parcourt `lecons` chez les petits rencontre maintenant ces clés : ne suppose pas qu'une clé est une leçon (`LECONS.filter(…)` et `GROUPES` restent justes ; `Object.keys(lecons).length` ne l'est plus).
- **Un bilan non réussi n'enregistre aucune étoile** (`BilanNiveau.tsx`, `terminerBilan` chez les grands) : c'est ce qui garde la suite fermée. N'enregistre jamais « 0 étoile ».
- **`niveauOuvert` (parcours.ts)** : la ligne « déjà commencé : on ne referme jamais » protège les enfants qui avaient avancé avant le 30/12/2026. Ne la retire pas, et ne la mets pas après le test du bilan.
- **Les niveaux des petits ne sont pas une file** : le 5 suit le 2, le 4 dépend de l'île ABC. `bilanQuiOuvre` dit quel bilan ouvre quoi ; ne remplace pas par « bilan n ouvre n + 1 ».
- **`matiere()` (entrainement.ts) ne doit ramasser que le FAIT.** Si tu ajoutes une sorte d'activité, ajoute-la là, sinon elle n'est ni entraînée ni testée au bilan (le tracé des lettres est laissé de côté exprès : il ne se note pas).
- **Questions « libres » des dialogues** (« Do you like chocolate? ») : jamais dans un bilan ni un entraînement, toutes les réponses y sont justes.
- **`sansEcoute` / `sansModeles`** (ActiviteDialogue, ActiviteGrammaire) : le « dialogue » d'un entraînement n'a AUCUNE réplique. Tout code de ces écrans qui lit `dialogue.repliques[i]` doit rester dans la phase d'écoute.
- **Note d'un bilan = réponses bonnes DU PREMIER COUP** (`reussies`, commun.ts). Le dialogue ne remplit pas `resultats` (ses questions ne sont pas des « mots ») : il rend `bonnes`. Ne compte pas les erreurs à la place : une question peut en avoir deux.
- **`strict` (Manches.tsx)** : au bilan, un mot raté n'est pas reposé (sinon il y aurait plus de dix questions). À l'entraînement il l'est : c'est voulu.
- **Robots** : le même mot peut finir une manche et ouvrir la suivante (« cat » en première lettre puis en lecture). Pour attendre la question suivante, surveille le mot ET le numéro de manche (`data-manche-numero`), sinon le robot attend pour rien.
- **Mémo : la traduction est toujours affichée**, même pour un enfant en mode « tout anglais ». Ne la cache pas « par cohérence » : la recherche se fait aussi en français.
- **Conjugaisons (`conjugaisons.ts`)** : chaque tableau pointe vers des leçons de grammaire par leur identifiant (`grands`) ou une île (`petits`). Si une leçon est renommée (elle ne doit pas l'être), le test échoue. Toute ligne ajoutée doit être enregistrée (`scripts/voix`), puis `npx tsx scripts/voix/liste-grands.ts`.
- **`REGLES_GRAMMAIRE` est dans `grammaire.ts`** (lu par les deux applis). Ne le remets pas dans `src/grands/` : l'appli des petits ne lit jamais ce dossier.
- **Bilan des grands : 25 questions SANS doublon.** Au palier 1, un mot et deux phrases existent dans deux leçons ; `questionsBilan` les dédouble. Garde ce filtre si tu touches au tirage.
- **`scripts/grands/alleger.mjs`** : `bilan` et `memo` (écrans des petits) sont dans la liste à retirer. Le script S'ARRÊTE sur un dossier inconnu : regarde sa dernière ligne (« out allégé et vérifié »), pas seulement que le build a fini.
- **Mémo des grands : 150 mots affichés au plus** (`MOTS_MONTRES`), le reste par la recherche : 1 278 lignes d'un coup rament sur un vieux téléphone.

## Version à partager (ADR-042)
- **Trois APK par version, un seul se donne pour les petits** : `-partage` (édition publique, vide). `-test`, `-pc` et `-clara` sont l'édition de Mario : Alessia et Eléanor y sont déjà créées. Ne les envoie à personne d'autre.
- **Ordre des étapes dans `apk.yml`** : édition famille, puis version à partager, puis My English World EN DERNIER (son script modifie le projet Android : nom, icône, widget retiré). N'insère rien après.
- **L'identifiant `com.mariosouvily.littleenglish.partage` ne change jamais** : Android traite un autre identifiant comme une autre appli, et les progrès de la famille resteraient dans l'ancienne.
- **La clé de test signe aussi la version à partager** : elle est dans le dépôt (privé). Si le dépôt devenait public, n'importe qui pourrait signer une fausse mise à jour : il faudrait d'abord changer de clé.

