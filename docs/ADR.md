# Journal des décisions (ADR)

## ADR-001 — Une seule appli, trois façons de l'ouvrir (15/12/2026)

**Décision** : un seul code web, livré en APK Android (sans Play Store), en PWA sur le PC de la maison et dans
une plaque « Anglais » de Clara. Dans Clara, l'appli s'ouvre en plein écran en mode enfant ; le micro de Clara
passe en « ne pas déranger » et la sortie demande le code parent (Clara voit les mails, l'agenda, les caméras).
Clara lit les progrès sans pouvoir les modifier.

**Alternatives rejetées**
- Plaque dans Clara seulement : rejeté, les enfants auraient accès à Clara et l'appli ne marcherait pas sans elle ni sur le téléphone.
- Appli native Android (Kotlin) : rejeté, deux codes à maintenir pour le PC et le téléphone.
- Play Store : rejeté par Mario (payant, inutile pour un usage familial).

**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-002 — Next.js en export statique (15/12/2026)

**Décision** : `output: "export"` dans next.config.ts. L'APK embarque les pages ; aucune logique serveur Node.
La logique côté serveur passe par la base (règles RLS, fonctions SQL).

**Alternatives rejetées**
- Next.js avec serveur (routes API) : impossible à embarquer dans l'APK, et le téléphone dépendrait d'un serveur allumé.
- Vite + React sans Next.js : possible, mais le cahier des charges demande Next.js, et Mario le connaît.

**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-003 — APK construit par GitHub Actions, clé de test commune (15/12/2026)

**Décision** : à chaque envoi sur `main`, `.github/workflows/apk.yml` construit l'APK et le publie dans une
Release « Version de test N ». L'APK de test est signé avec `android/cles/test.keystore` (mot de passe public
« android »), gardée dans le dépôt privé : la même clé partout, donc chaque version s'installe par-dessus la
précédente. Avant l'usage réel par les enfants, une clé définitive de Mario remplacera la clé de test : son
fichier et ses mots de passe iront dans les secrets GitHub (MLEW_KEYSTORE_FILE, MLEW_KEYSTORE_PASSWORD,
MLEW_KEY_ALIAS, MLEW_KEY_PASSWORD), saisis par Mario lui-même.

**Alternatives rejetées**
- Android Studio sur les PC de Mario : plusieurs gigaoctets à installer sur deux PC ; utile seulement pour déboguer du code Android natif.
- Clé de debug générée par le runner à chaque construction : chaque APK aurait une clé différente, aucune mise à jour ne s'installerait par-dessus.

**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-004 — Base Supabase en région Europe (15/12/2026)

**Décision** : Supabase gratuit, région Europe (validé par Mario). Le téléphone sort de la maison : la base doit
être joignable de partout. Données minimales (prénom ou pseudo, année de naissance, progrès). Le projet sera
créé en phase 3.

**Alternatives rejetées**
- PostgreSQL sur le Windows Server de Mario : il faudrait l'ouvrir sur Internet ou passer par un VPN.

**Limites connues** : projet gratuit mis en pause après une semaine sans activité ; pas de sauvegarde automatique (export hebdomadaire prévu).

**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-005 — Compagnons : dessins originaux uniquement

**Décision** : les compagnons (chat, chien, lapin, licorne, loup, poisson, abeille, papillon, tortue × rose, violet, vert, bleu, jaune) sont des dessins SVG faits pour l'appli (`src/composants/Compagnon.tsx`).

**Alternatives écartées** : personnages existants demandés (« Mini », « Elsa ») — ce sont des personnages protégés de Disney ; images trouvées sur Internet — droits inconnus.

**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-006 — Choix du compagnon enregistré sur l'appareil, en attendant Supabase

**Décision** : chaque enfant choisit son compagnon dans l'appli ; le choix est enregistré sur l'appareil (localStorage, `src/donnees/stockage.ts`) et l'accueil se met à jour tout de suite (évènement `mlew-compagnon`). Les deux profils (Alessia, Eléanor) sont fixés dans `src/donnees/enfants.ts`.

**Pourquoi** : Mario veut que ses filles choisissent elles-mêmes, sans attendre la phase 3 (base de données). Aucun compte ni réseau n'est nécessaire.

**Limite connue** : le choix fait sur le téléphone n'apparaît pas sur le PC tant que Supabase n'est pas branché (phase 3). Désinstaller l'APK efface le choix.

**Évolution prévue** : en phase 3, `stockage.ts` envoie aussi le choix vers Supabase ; les écrans ne changent pas. `enfants.ts` disparaît au profit de l'espace parent.

**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-007 — Version 0.3 « fonctionnelle » : tout sur l'appareil, voix du téléphone, images emoji

**Décision** (15/12/2026, demande de Mario : « je veux que l'app soit fonctionnelle pour ce soir ») :
- parcours complet sans serveur : accueil → rituel du jour → carte des îles → leçon (découverte + jeu « Listen and find ») → bravo ; révision « Play again » ; espace parent ;
- progrès, compagnon et réglages enregistrés sur l'appareil (`src/donnees/stockage.ts`, ADR-006) ;
- voix : plugin `@capacitor-community/text-to-speech` dans l'APK (la WebView Android n'a pas speechSynthesis), speechSynthesis sur PC ;
- images : emoji du système + dessins SVG (couleurs, chiffres, compagnons), `src/contenus/images.ts` ;
- version PC : zip publié avec chaque version (site statique + `Lancer-My-Little-English-World.cmd`, serveur local port 3333).

**Alternatives écartées pour ce soir** : Supabase (demande la création du projet par Mario, prévu phase 3) ; fichiers audio Piper (phase 4) ; illustrations dessinées (trop longues à produire pour 148 mots).

**Conséquences** : progrès séparés entre téléphone et PC jusqu'à Supabase ; la qualité de la voix dépend du moteur installé sur le téléphone.

**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-008 — Partage entre appareils : code famille + Supabase, sans compte

**Décision** (15/12/2026, demande de Mario : « il faut partager la progression ») :
- un « code famille » (24 caractères aléatoires) créé dans l'espace parent du premier appareil, tapé sur les autres ;
- base Supabase en Europe : une table `mlew_familles` FERMÉE (RLS sans règle), accessible seulement par
  `mlew_lire(code)` et `mlew_ecrire(code, données)` ; la base ne garde que l'empreinte SHA-256 du code
  (`supabase/migrations/001_partage_famille.sql`) ;
- synchronisation à l'ouverture, au retour sur l'appli, et 3 s après chaque changement ; fusion sans perte
  (`src/donnees/fusion.ts`) : plus récent pour compagnon/réglages, meilleur score et union pour les progrès ;
- appel direct de l'API REST (fetch) : pas de bibliothèque supabase-js à embarquer.

**Alternatives écartées** : comptes Supabase Auth avec e-mail (donnée personnelle de plus, mot de passe à gérer
par des enfants) ; accès direct à la table avec RLS par code (le code circulerait en clair dans les filtres
d'URL et les journaux) ; base sur le Windows Server de Mario (à ouvrir sur Internet).

**Limites connues** : compteurs de réponses fusionnés par maximum (pas exactement la somme) ; quiconque a le
code voit les progrès (prénoms + progrès seulement).

**État au 15/12/2026** : code prêt et testé avec une base simulée ; `config-partage.ts` vide tant que le projet
Supabase n'est pas créé (création à faire valider par Mario).

**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-009 — Images réalistes 3D (Fluent Emoji 3D, Microsoft, MIT) et 20 catégories

**Décision** (15/12/2026, demandes de Mario : catégories d'aliments, « de vraies images » pour fruits, légumes, couverts, objets) :
- vocabulaire porté à 202 mots en 20 îles : fruits, légumes, aliments, goûter et boissons, à table (couverts et repas), vêtements, transports ajoutés ;
- chaque mot a une image 3D réaliste fabriquée par `scripts/images/generer_images.py` depuis les Fluent Emoji 3D (MIT, licence copiée dans `public/images/mots/`) ; webp 256 px, 1,4 Mo en tout, embarqué dans l'APK (marche hors ligne) ;
- couleurs et chiffres restent dessinés (tache de couleur, chiffre + points à compter).

**Alternatives écartées** : photos (Unsplash, Pexels, Wikimedia) — pas téléchargeables depuis l'environnement de construction, licences et styles hétérogènes, fonds chargés qui gênent un enfant de 4 ans ; jeu de données Fruits-360 (photos réelles) — ne couvre que fruits et légumes, styles mélangés avec le reste ; emoji du système — rendu différent selon le téléphone.

**Évolution possible** : remplacer une image par une photo = déposer un fichier dans `public/images/mots/` sous le même nom.

**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-010 — Famille jusqu'à 4 enfants, prénoms saisis par le parent (21/12/2026)

**Décision** : l'appli exportée en HTML statique génère les écrans pour 4 « emplacements » fixes
(`alessia`, `eleanor`, `enfant3`, `enfant4`, dans `src/donnees/enfants.ts`). Le parent choisit dans l'espace parent
quels emplacements sont utilisés et leur prénom (ajouter, renommer, retirer). La liste est enregistrée sur
l'appareil (`mlew.famille`, `stockage.ts`) et partagée entre appareils : le plus récent gagne (`fusion.ts`).
Sans liste enregistrée : Alessia et Eléanor. Seul le prénom est demandé.

**Alternatives écartées** : routes dynamiques (impossibles en export statique : chaque adresse doit exister au
build) ; adresse avec paramètre `?enfant=` (casse la navigation et les liens de l'APK) ; liste fixe en dur dans
le code (le parent ne pourrait pas ajouter d'enfant sans nouvelle version).

**Conséquences** : le compagnon et le niveau par défaut d'Alessia/Eléanor ne valent que pour leur prénom d'origine ;
un nouvel enfant reçoit chat rose et niveau « petit ». Ajouter ou retirer un enfant remet ses progrès à zéro
(remise à zéro datée) pour que le partage ne ramène pas d'anciens progrès dans un emplacement réutilisé.
Au moins un enfant reste toujours.

**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-019 — Contes lus par de vraies voix (LibriVox) à la place des histoires écrites par nous (21/12/2026) [les deux contes de départ ont été remplacés par l'ADR-021]

**Décision** (demande de Mario : « les histoires et les chansons sont nulles, il me faut de vraies histoires et de
vraies chansons, des sources qui existent déjà ») :
- les 4 histoires écrites pour l'appli (carotte, boîte, pingouin, Nounours) sont RETIRÉES (elles restent dans l'historique git, ADR-015/018) ;
- elles sont remplacées par des CONTES enregistrés par des lecteurs humains, tirés de **LibriVox** (recordings dédiés au
  domaine public, textes du domaine public). Fichiers : `public/audio/histoires/*.mp3` ; données : `src/contenus/contes-audio.ts` ;
  lecteur : `LecteurConte` dans `src/composants/Histoires.tsx` (balise `<audio>`, la page suit le temps de lecture).
- sources actuelles : « The Story of the Three Little Pigs » (L. Leslie Brooke), lue par Rachel, LibriVox *Children's Short Works Vol. 006* ;
  « The Three Billy Goats Gruff » (conte norvégien traduit par Dasent), lu par Patty Cunningham, *Children's Short Works Vol. 002*.
  API du catalogue : `https://librivox.org/api/feed/audiobooks?format=json&extended=1&title=^...` (sans clé ; mettre un délai entre les requêtes ;
  se lancer avec `curl`, pas avec urllib, qui reçoit un 403).
- fabrication d'un fichier : télécharger le mp3 d'archive.org, couper l'introduction/la fin du lecteur avec `ffmpeg -ss … -to …`
  (mono, 22 kHz, 40 kb/s : ~1 Mo par conte), transcrire avec faster-whisper (`base.en`, horodatage mot à mot) pour trouver les
  secondes de début de chaque page, corriger le texte à la main.

**Alternatives écartées** : synthèse vocale du téléphone (ne sait pas raconter ni chanter, c'est ce que Mario a rejeté) ;
enregistrer les voix nous-mêmes (« pas viable », Mario) ; Storynory (voix de comédiens excellentes, mais licence payante pour une appli) ;
IA générative de voix (Kokoro, Apache 2.0, serait possible pour lire du texte mais pas pour chanter) ; Spotify ou YouTube (liens externes interdits côté enfant).

**Limites connues** : l'anglais de ces contes est celui du XIXe siècle (« burn », « gobble ») : ce n'est pas du vocabulaire de leçon, c'est de
l'écoute et de l'imprégnation ; une version d'enfants (4 ans) plus simple reste à chercher. Les contes parlent d'un loup mangeur de cochons et d'un
troll chassé par un bouc : à valider par Mario. Les minutages viennent d'une transcription automatique : refaire tous les `debut` si on change un fichier.

**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-020 — Chansons : enregistrements chantés LibriVox à la place des comptines « jouées » par la synthèse vocale (21/12/2026)

**Décision** : les 3 anciennes comptines (Twinkle, Baa baa black sheep, One two buckle my shoe), dites par la synthèse vocale avec un air de
quelques notes, sont RETIRÉES. Elles sont remplacées par 4 chansons CHANTÉES par Carol Stripling (LibriVox, recueil *The Baby's Songbook*, d'après
Walter Crane, 1877-1889 : textes et airs du domaine public ; enregistrement dédié au domaine public) : Baa baa black sheep, Hot cross buns,
Hickory dickory dock, Here we go round the mulberry bush. Source : https://librivox.org/the-babys-songbook-by-walter-crane/ (archive.org :
`babys_songbook_1102_librivox`, fichiers `babyssongbook_NN_crane_64kb.mp3` n° 02, 06, 07, 09). Même mécanique que les contes (ADR-019) :
`contes-audio.ts`, `LecteurConte` ; l'écran de fin dit « Sung by … ».
Fabrication : annonce du lecteur coupée (`ffmpeg -ss … -t …`, mono, 22 kHz, 40 kb/s, fondu en entrée/sortie) ; minutages par faster-whisper `small.en`
SANS `vad_filter` (le modèle `base.en` rate le chant) ; le texte affiché est celui de l'enregistrement.

**Alternatives écartées** : Wikimedia Commons (fichiers CC0/CC BY-SA, mais limite de débit 429 sur les téléchargements, qualité et nature « chantée »
non vérifiées, attribution à gérer) ; enregistrements de 1889-1890 (qualité trop mauvaise) ; Oranges and lemons (même recueil, mais finit par « chop off your head ») ;
synthèse vocale (ne sait pas chanter).

**Limites connues** : une seule voix de chanteuse, accompagnement au piano, style 1900 (pas des chansons « modernes » avec gestes) ; Twinkle Twinkle et
les chansons de comptage manquent encore (un Twinkle CC0 existe sur Commons : « Twinkle Twinkle Little Star - sung with full lyrics.ogg »). Les mots de
Hot cross buns ont été restitués à partir du chant (les répétitions sont celles de l'enregistrement).

**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-021 — Histoires pour tout-petits : contes de Beatrix Potter (LibriVox) à la place des trois cochons et des trois boucs (21/12/2026)

**Décision** (demande de Mario : « il faut des histoires prévues pour leur âge », puis « 15 à 20 histoires ») :
- *The Three Little Pigs* et *The Three Billy Goats Gruff* (ADR-019) sont RETIRÉS : loup qui mange, troll jeté à l'eau, trop dur pour des enfants de 4 et 6 ans.
- Ils sont remplacés par 11 contes de **Beatrix Potter** (1902-1913, domaine public), enregistrement LibriVox *Peter Rabbit and Other Tales*
  (https://librivox.org/peter-rabbit-and-other-tales-by-beatrix-potter/ ; archive.org `thetaleofpeterrabbitandothers_2008_librivox`, fichiers
  `peterrabbitandothertales_NN_potter_64kb.mp3`) : Pierre Lapin (01), Tom le chaton (02), Benjamin Lapin (04), Mme Tiggy-Winkle (07), Les deux vilaines
  souris (08), La souris de la ville et de la campagne (09), Jeremy la grenouille (10), Mme Tittlemouse (11), Miss Moppet (12), Ginger et Pickles (14),
  Timmy Tiptoes (15). Lecteurs : Julian Pratley, Valentina Vocelli, Jenn Broda, Rina Salmon, Nan Dodge, Adrian Stephens, Bianca Mattison-Amos, Ree Evans, MichaelMaggs.
- ÉCARTÉS après lecture de la transcription : *Squirrel Nutkin* (le hibou veut l'écorcher), *Fierce Bad Rabbit* (un chasseur tire au fusil), *Flopsy Bunnies*
  (« je vais les écorcher »), *Jemima Puddle-Duck* (le renard veut la manger), *Mr Tod* (trop long et dur). *Tailor of Gloucester* (23 min, gentil, conte de Noël) et
  *Pie and Patty Pan* (18 min) sont possibles mais longs : à ajouter si Mario le veut.
- Fabrication : même chaîne qu'ADR-019 (ffmpeg mono 22 kHz **28 kb/s**, `small.en`), script de génération gardé hors du dépôt (voir PIEGES.md). Total audio : environ 15 Mo.
- **À valider par Mario** : *Pierre Lapin* dit que le papa de Peter « a été mis dans une tarte » ; *Benjamin Lapin* finit par une fessée avec une badine. Si c'est trop, retire l'entrée dans `contes-audio.ts` et le mp3.

**Règle pour tout contenu futur** : lis la transcription AVANT d'ajouter un conte. Aucune violence (animal mangé ou écorché, arme, enfant qui souffre).

**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

**Mise à jour du 26/12/2026** : *Pierre Lapin* retiré sur décision de Mario avant la sortie publique (le père « mis en tourte »). Les chansons de Noël aux paroles chrétiennes sont gardées (même décision). *Benjamin Lapin* retiré le même jour (fessée à la fin). Il reste 9 histoires enregistrées.

## ADR-022 — Fin de jeu qui encourage : feu d'artifice, ballons, messages (21/12/2026)

**Décision** (demande de Mario) : `Bravo.tsx` montre un message selon les étoiles. 3 étoiles = feu d'artifice + ballons qui éclatent + « Bravo, continue comme ça, c'est super ! » ;
2 étoiles = feu d'artifice plus court + « C'est bien ! Continue, tu progresses de plus en plus ! » ; 1 étoile = PAS de feu d'artifice, des petits cœurs et
« Ne te décourage pas ! À chaque essai, tu apprends. Tu vas y arriver ! ». La voix dit la même phrase (français puis anglais). Animation : `Celebration.tsx` (canvas, sans fichier ni bibliothèque), son « pop » WebAudio (`sonPop`).
**Alternatives écartées** : bibliothèque de confettis (poids, licence) ; images ou vidéos (poids de l'APK).
**Règle** : jamais de message qui culpabilise, même à 1 étoile. L'animation respecte « moins de mouvement » de l'appareil.
**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-023 — Mise à jour de l'APK : bouton « Chercher une mise à jour » dans l'espace parent (21/12/2026)

**Décision** : l'espace parent affiche la version installée (`test-NN`, numéro de build GitHub Actions, écrit dans le code à la construction) et un bouton qui ouvre
la page « Releases » du dépôt dans le navigateur du téléphone. Le parent compare les numéros, télécharge le dernier `.apk` et l'installe par-dessus (un appui). `versionCode` Android = numéro de build.
**Alternatives écartées** : (1) installation automatique : Android l'interdit sans appui de l'adulte ; (2) détection automatique « mise à jour disponible » : le dépôt est PRIVÉ, il faudrait mettre une clé GitHub dans l'appli (interdit : jamais de clé dans l'appli ni le dépôt) ;
(3) Google Play en test interne : seule vraie mise à jour automatique, mais compte développeur payant (environ 25 €, une fois) et passage par Google : à reprendre si Mario le décide.
**Pour avoir la détection automatique un jour** : il faut un fichier de version PUBLIC (autre dépôt public, ou rendre le dépôt public) que l'appli pourrait lire sans clé ; décision de Mario (le dépôt contient les prénoms par défaut des enfants).
**Mise à jour du 21/12/2026 (Mario : « l'APK est à moi, c'est mon repo »)** : détection automatique ajoutée sur DEMANDE de Mario. Une clé GitHub « fine-grained », limitée à ce dépôt, droit
« Contents : lecture seule », est enregistrée par Mario comme SECRET du dépôt (`MLEW_LECTURE_TOKEN`, jamais dans le code ni dans le chat). Le workflow la glisse dans l'APK SEULEMENT (les zips PC et Clara sont reconstruits sans elle).
Risque accepté : quelqu'un qui récupère l'APK peut en extraire la clé et LIRE le dépôt (aucune écriture possible). Sans le secret, l'appli garde le simple bouton. Si le dépôt devient public ou si Google Play est utilisé, supprime la clé.
Le téléchargement de l'APK reste un appui du parent (Android l'impose).
**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-024 — 12 chansons de plus : « The Baby's Opera » chanté par Jenn Broda (21/12/2026)

**Décision** (demande de Mario : « il n'y a pas assez de musique ») : ajout de 12 chansons CHANTÉES par Jenn Broda (LibriVox, recueil *The Baby's Opera* de Walter Crane, domaine public ;
https://librivox.org/the-babys-opera-by-walter-crane/ ; archive.org `thebabysopera_2103_librivox`, fichiers `babysopera_NN_crane_64kb.mp3`) : Girls and boys (01), I saw three ships (08), Little Jack Horner (17),
The jolly miller (19), Little Bo-Peep (21), There was a lady loved a swine (24), Over the hills and far away (25), I had a little nut tree (27), Jack and Jill (33), Dance a baby diddy (34), Old King Cole (36), Hey diddle diddle (37).
Avec les 4 chansons de l'ADR-020 : 16 chansons. Fabrication : annonce de la chanteuse coupée, mono 22 kHz 40 kb/s, ffmpeg.
**Écartées (violence)** : Oranges and Lemons (« chop off your head »), Three Blind Mice, Ding Dong Bell, Cock Robin, Three Children, Tom the Piper's Son, Ye Frog's Wooing, Hush-a-by Baby (le bébé tombe), Song of Sixpence (nez pincé).
**Limite connue** : les pages sont minutées en répartissant le temps selon la longueur des paroles (Bo-Peep : relevé à la main) ; un décalage d'1 à 2 secondes est possible. Les paroles sont les paroles traditionnelles ; l'enregistrement peut en varier d'un mot.
Manque encore : Twinkle Twinkle (le fichier libre de Wikimedia Commons est inaccessible depuis ici : erreur 429).
**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-011 — Consignes en français d'abord, puis en anglais au fil des îles

**Décision** (15/12/2026, validée par Mario) : les mots à apprendre restent en anglais, avec image et traduction française dite ; les consignes (« Écoute le mot, et touche le bon dessin »…) sont dites en français tant que l'enfant a terminé moins de 3 îles, en français puis en anglais de 3 à 7 îles, en anglais seul à partir de 8 (`src/metier/consignes.ts`). Une ligne en français s'affiche sous les titres anglais tant que le mode n'est pas « anglais ».

**Alternatives écartées** : tout en anglais (des enfants de 4-6 ans qui ne lisent pas ne comprendraient pas ce qu'on attend d'elles) ; tout traduit en permanence (elles n'apprendraient jamais les petites phrases de classe).

**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-012 — Vérifier la prononciation au micro (« Say it! »)

**Décision** (15/12/2026, demande de Mario : savoir si sa fille prononce bien) : dans la découverte, un bouton micro « Say it! » écoute l'enfant et compare ce qui est reconnu au mot attendu (`src/metier/ecoute.ts`, `src/metier/prononciation.ts`, `src/composants/DireLeMot.tsx`).
- reconnaissance : plugin @capacitor-community/speech-recognition dans l'APK (service du téléphone), SpeechRecognition du navigateur sur PC ;
- verdict INDULGENT (5 propositions, homophones, 70 % de ressemblance pour un mot, 60 % des mots pour une phrase) ; jamais bloquant : au 3e essai raté, « on continue » ;
- aucun son conservé : seulement réussi / pas réussi par mot (`progres.oral`), visible dans l'espace parent ; désactivable dans l'espace parent.

**Alternatives écartées** : enregistrer la voix et la rejouer (stockage de voix d'enfant, sans verdict) ; modèle de reconnaissance embarqué (Whisper : APK beaucoup plus lourd, lent sur téléphone) ; notation phonétique fine (les services grand public ne donnent pas de score de prononciation fiable pour des voix d'enfants).

**Limites** : la reconnaissance vocale comprend mal les jeunes enfants ; la voix peut être envoyée au service de reconnaissance (Google) pour transcription — indiqué dans l'espace parent.

**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-013 — Ordre du plus simple au plus difficile, leçons de 4 mots au plus, images parlantes

**Décision** (15/12/2026, retour de Mario après la première leçon d'Alessia : « good morning, good night, c'est trop compliqué pour commencer » ; « merci avec des fleurs, un enfant de 3 ans ne peut pas associer ») :
- 25 îles réordonnées : Hello! (Hello, Bye-bye, Yes, No, Thank you) → couleurs (primaires d'abord) → chiffres → animaux → fruits → famille… → les phrases (« What's your name? ») en dernier ; « Good morning / Good night » passent dans « Day and night », « Please / Sorry / You're welcome / Goodbye » dans une île « Magic words » plus loin ;
- leçons de 4 mots au plus (66 leçons) ;
- chaque image doit MONTRER le mot à un enfant de 3-4 ans : planche de contrôle de toutes les images revue ; corrigées : Thank you = cadeau + sourire, Please = mains tendues + biscuit, Hello = sourire + main qui salue, Bye-bye = main + porte, milk = vache + verre ; mots impossibles à montrer remplacés (tummy → teeth, table → sofa, towel → television) ; mots qui se ressemblent en image (mummy / sister) jamais dans la même leçon.

**Règle** : avant d'ajouter un mot, vérifie que son image se comprend SANS le mot écrit ; sinon, choisis un autre mot.

**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-014 — Alignement sur ce qui marche pour les 3-7 ans (recherche du 15/12/2026)

**Sources** : recommandations « Les langues vivantes étrangères à l'école maternelle » (BO n° 22 du 29/05/2019) ; revue systématique Thieme et al. (Univ. d'Amsterdam, 2021) sur les programmes de langue étrangère en petite enfance ; revue Vrček et al. 2024 (TPR, musique, jeu) ; travaux sur le rappel espacé chez les enfants d'âge préscolaire (Leonard, Karpicke, Gordon) ; étude NBER/IZA 2025 sur le sous-titrage.

**Décisions** :
- oral d'abord, aucune lecture exigée ; séances courtes (4 mots, pause proposée après 3 leçons dans la journée, jamais imposée) ;
- rappel espacé : des mots anciens reviennent dans chaque jeu (1 petit / 2 grand) ; « Play again » ;
- micro : 3 essais, puis « on passe au suivant, on y reviendra plus tard » → le mot REVIENT à la fin de la leçon (une fois), puis dans les leçons suivantes (2 mots « à redire » au plus) tant qu'il n'a jamais été réussi ;
- geste : pour les actions, émotions et le corps, « Fais le geste en disant le mot » ;
- bienveillance : jamais de blocage ni de « faux », français gardé comme appui (les règles « langue étrangère seulement » nuisent à la motivation).

**Non couvert par l'appli (limites assumées)** : chansons, comptines, histoires, interaction avec un adulte ; exposition massive à l'anglais (dessins animés en VO), principal facteur des pays qui réussissent.

**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-015 — Histoires et comptines

**Décision** (15/12/2026, demande de Mario après la recherche ADR-014) : écran « Stories and songs » (bouton sur la carte) avec 3 histoires originales « sandwich » (français + mots anglais appris, micro à chaque page) et 3 comptines anglaises du domaine public (Twinkle twinkle 1806, Baa baa black sheep 1744, One two buckle my shoe 1805), dites ligne par ligne, l'air joué en notes avant chaque ligne (`src/contenus/histoires.ts`, `src/composants/Histoires.tsx`).

**Alternatives écartées** : chansons enregistrées (aucun enregistrement libre téléchargeable depuis l'environnement de construction ; les chansons récentes sont protégées) ; faire « chanter » la synthèse vocale (elle ne sait pas).

**Limite** : les comptines sont DITES, pas chantées. Évolution possible : déposer de vrais enregistrements libres ou faits maison dans `public/` et les jouer à la place de la voix.

**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-016 — Dans Clara : la même appli, servie sous /anglais, en mode enfant

**Décision** (15/12/2026) : Clara sert une copie de l'export statique construite avec `NEXT_PUBLIC_BASE=/anglais` (`npm run build:clara`), rangée dans `clara/web/public/anglais/`, et l'ouvre plein écran dans un cadre (voir ADR-074 de Clara). Chaque version publie aussi `my-little-english-world-clara-N.zip` : pour mettre à jour, remplace le contenu de `clara/web/public/anglais/` puis `npm run build` dans Clara.

**Alternatives écartées** : réécrire l'appli en plaque React dans Clara (deux codes à maintenir) ; pointer Clara vers une adresse en ligne (pas encore d'hébergement, et dépendance à Internet).

**Conséquence** : Clara (http://localhost:8787) est un « appareil » de plus : ses progrès sont séparés tant que le partage n'est pas branché.

**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-017 — Micro « Say it! » retiré ; voix dite en phrases regroupées (17/12/2026)

**Décision.** Le bouton micro « Say it! » et toute la vérification de prononciation sont retirés (composant
`DireLeMot`, `metier/ecoute.ts`, `metier/prononciation.ts`, plugin `@capacitor-community/speech-recognition`,
réglage parent « Vérifier la prononciation »). L'enfant entend le mot et le répète à voix haute, sans être
jugé. Dans `voix.ts`, `direSuite` regroupe les morceaux voisins de même langue en une seule phrase
(`regrouper`), et la hauteur de voix (pitch) reste à 1.

**Pourquoi.** Essai réel de Mario le 17/12/2026 : la reconnaissance vocale du téléphone le comprend, lui,
mais répond presque toujours « je n'ai pas bien compris » à ses filles (4 et 6 ans). Les moteurs de
reconnaissance sont entraînés sur des voix d'adultes : voix aiguës, mots courts, enfant qui tarde à parler.
Un enfant corrigé à tort se décourage, ce qui va contre le but (ADR-014). Le bouton répondait aussi mal au
toucher. La voix était saccadée : chaque morceau était un appel séparé au moteur Android, qui rechargeait
sa voix à chaque changement.

**Rejeté.**
- *Écoute automatique sans bouton.* Même moteur, même échec sur les voix d'enfants.
- *Seuil de tolérance plus bas.* Le moteur ne renvoie souvent AUCUN texte : il n'y a rien à comparer.
- *Moteur dédié aux enfants.* Payant ou hors ligne lourd ; à rouvrir seulement si un moteur gratuit fiable
  pour les voix d'enfants existe.

Remplace l'ADR-012 et la partie « mot raté au micro qui revient plus tard » de l'ADR-014 (le rappel espacé
dans les jeux reste). Le champ `oral` des progrès est gardé, obsolète, pour lire les anciennes données.

NE PAS REVENIR SUR CE CHOIX sans validation humaine.

## ADR-018 — Histoires refaites et lecture continue (17/12/2026)

**Décision.** Le lecteur d'histoires lit tout d'une traite, comme un livre audio : chaque page s'affiche
pendant qu'on l'entend, puis la suivante arrive seule. Boutons : Pause / Play et recommencer. Après une page
qui a une phrase à répéter (`dire`), un silence de 2,6 s et « À toi ! Répète ! » laissent l'enfant la redire.
Les histoires sont réécrites en vraies histoires : un héros, un problème, une phrase anglaise répétée
plusieurs fois, une chute (La très grosse carotte — conte populaire russe du domaine public ; Qui est dans
la boîte ? ; Le pingouin qui avait froid ; Où est Nounours ?). Les comptines jouent l'air entier UNE fois
au début, puis les paroles sont dites d'une traite, deux fois (« encore une fois, avec moi »).

**Pourquoi.** Retour de Mario du 17/12/2026 : les histoires étaient « nulles » (une page = un mot, sans
récit) et il fallait toucher « Next » à chaque bout de phrase. Un enfant de 3-7 ans écoute une histoire sans
manipuler ; ce qui fait retenir, c'est la répétition d'une même petite phrase dans un récit qui l'amuse.
Les bips d'air avant chaque ligne de comptine coupaient le rythme.

**Rejeté.**
- *Garder « Next » à chaque page.* C'est ce qui rendait la lecture pénible.
- *Faire chanter la voix du téléphone.* Elle ne sait pas chanter ; de vrais enregistrements viendront avec
  les voix enregistrées (phase 4).

NE PAS REVENIR SUR CE CHOIX sans validation humaine.

## ADR-025 — Chansons de Noël (21/12/2026, demande de Mario : « des petites musiques de Noël, comme des comptines de Noël »)
- **Décision** : 7 chansons de Noël en anglais, enregistrées par des volontaires LibriVox (domaine public) : Jingle Bells (Ryan Deramos), Deck the Halls (Kara Schallenberg), O Christmas Tree (Ryan Deramos), Silent Night (Katherine Eastman), Joy to the World (famille Kunkel), Ding Dong Merrily on High (Sunshine Paul), Away in a Manger (Emily et Megan Conkle). Sources : « Christmas Carol Collection 2009 » (archive.org `carol_collection_0912`) et « 2010 » (`christmas_carols_2010_librivox`). Fichiers dans `public/audio/histoires/`, sorte « comptine », mêmes réglages que ADR-020 (mono, 22 kHz, 40 kb/s, fondu de fin).
- **Choix de contenu** : seulement le début de chaque chanson (1 à 2 couplets) pour rester court. Plusieurs paroles sont religieuses (Silent Night, Away in a Manger, Joy to the World, Ding Dong) : ce sont les chants de Noël traditionnels ; Mario peut les retirer. Écartés : Hark the Herald, It Came Upon the Midnight Clear, The Holly and the Ivy (paroles denses ou plus sombres).
- **Rejeté** : chansons récentes ou sous droits (Mariah Carey, etc.) ; synthèse vocale du téléphone (jugée « nulle »).
- **Minutages** : lignes de paroles recalées à la main sur la transcription Whisper (`small.en`) ; Jingle Bells, Joy to the World et Away in a Manger ont des lignes estimées (±1 s).
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-026 — Navigation commune : voix coupée, retour Android, boutons « précédent », fluidité (25/12/2026, demande de Mario)
- **Problèmes signalés** : (1) en changeant d'enfant, l'ancien prénom était encore prononcé quelques secondes ; (2) « il y a Next mais pas précédent », impossible de revenir en arrière ; (3) l'appli doit être plus fluide.
- **Décision** :
  - `src/composants/Navigation.tsx`, monté UNE fois dans `layout.tsx` : coupe la voix (`arreter()`) à chaque changement d'écran et quand l'appli passe en arrière-plan ; branche la touche/le geste « retour » d'Android (plugin `@capacitor/app`) sur l'écran parent (`parentDe`) ; préchauffe la voix au démarrage.
  - Leçon (`EcranLecon`) : bouton rond orange « ← » à gauche de « Next » (grisé au premier mot) ; il remplace le petit lien « Revoir le mot d'avant ».
  - Jeu (`JeuEcoute`) : bouton « ← Back » (question précédente ; sur la première question, retour aux mots via `onRetour`). Les minuteries du jeu sont annulées quand on quitte l'écran.
  - Histoires et chansons (`LecteurConte`) : ⏮ = page précédente, ⏭ = page suivante (avant : ⏮ = recommencer ; la première barre de progression permet toujours de recommencer).
  - Fluidité : fondu de 0,18 s à l'arrivée de chaque écran (`main` dans `globals.css`), `touch-action: manipulation`, images de l'île préchargées à l'ouverture d'une leçon.
- **Rejeté** : arrêter la voix dans chaque écran (un oubli = le bug revient) ; `history.back()` pour le retour Android (les boutons « retour » empilent des pages, l'enfant tournerait en rond).
- **Limite** : la fluidité et le retour Android ne sont vérifiables que sur un vrai téléphone ; testés ici dans Chrome seulement (voix coupée, boutons précédent).
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-027 — Mini-jeux, compagnon qui grandit, album, mots de la famille, jeu à deux, bilan du parent (25/12/2026, demande de Mario)
- **Demande** : « je veux tout » : memory, glisser le mot sur l'image, intrus, vrai ou faux ; compagnon qui grandit avec accessoires et maison ; album d'autocollants ; mots de la famille avec photo ; mode deux joueurs ; bilan hebdomadaire du parent. « Sans bug, je veux que tu vérifies. »
- **Décisions**
  - **Écrans** (tous exportés en statique, par enfant) : `/jeux/[enfant]/` (menu, `MenuJeux`), `/jeux/[enfant]/[jeu]/` (`EcranJeu` : memory, glisser, intrus, vraifaux), `/maison/[enfant]/`, `/album/[enfant]/`, `/mesmots/[enfant]/`, `/duo/`. La carte a quatre tuiles : Stories, Games, My house, Stickers. La révision « Listen and find » est rangée dans Games. L'accueil a « Play together! » s'il y a au moins 2 enfants.
  - **Mini-jeux** (`metier/jeux.ts`, composants `Jeu*.tsx`) : on joue avec les mots DÉJÀ APPRIS (au moins 4) ; niveau « petit » = moins de cartes. Chaque partie donne 1 à 3 étoiles « bonus ». Vrai ou faux et glisser enregistrent les réponses mot par mot ; memory et intrus non (ils ne testent pas un mot précis). L'intrus vient toujours d'une autre FAMILLE de catégories (un chiffre parmi des couleurs, jamais une vache parmi des chats).
  - **Étoiles = monnaie** (`metier/recompenses.ts`) : total gagné = étoiles des leçons + bonus. Le compagnon grandit avec le TOTAL (6 âges à l'origine, 10 depuis ADR-040, de Baby à Champion) ; le solde à dépenser = total − prix des cadeaux. 8 accessoires (un par endroit : tête, cou, main) et 12 meubles ; chaque cadeau dit son mot anglais.
  - **Données** : tout est rangé DANS les progrès de l'enfant (`bonus`, `achats`, `tenue`, `journal`) : une remise à zéro efface aussi la maison, et le partage les fusionne (`fusion.ts` : bonus = maximum, achats = union, tenue = la plus récente, journal = union par jour).
  - **Album** : calculé à partir des progrès (rien d'enregistré) ; autocollant « brillant » si le mot a été réussi 3 fois.
  - **Mots de la famille** : ajoutés par le parent (mot anglais, français, photo réduite à 320 px), 24 au plus, clé `mlew.mesmots`. **Les photos restent sur l'appareil : elles ne partent JAMAIS au partage** (règle « données minimales sur les enfants »).
  - **Jeu à deux** (`Duo.tsx`) : 5 questions chacun, en alternance, chacun avec SES mots et SON niveau ; pas de perdant (écran « Great team! »), étoiles bonus pour les deux.
  - **Bilan du parent** (`metier/bilan.ts`, `SectionBilan.tsx`) : 7 derniers jours, d'après le journal (rempli à partir de cette version) ; trois phrases à dire à la maison, un modèle par catégorie.
- **Rejeté** : glisser-déposer HTML5 (ne marche pas au doigt sur Android) → événements « pointer », avec la façon « toucher le mot puis le dessin » en secours ; article devant chaque mot dans les phrases et le vrai ou faux (« a milk » serait faux) → formulations sans article ; photos de famille dans le partage (vie privée) ; classement entre les deux enfants (rivalité, décourageant pour la petite) ; remboursement d'un cadeau (complexe, inutile).
- **Vérifié** : `npx tsx tests/recompenses.test.ts` (règles, fusion, 1 600 parties tirées au hasard, phrases de tous les mots) et `node tests/robot-nouveautes.mjs` (un robot joue chaque jeu dans Chrome, souris ET doigt simulé, achète, ajoute des photos, joue à deux ; aucune erreur JavaScript). **Non vérifié** : sur un vrai téléphone (choix d'une photo dans la galerie Android, glisser au doigt réel, voix).
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-028 — Édition publique pour Google Play (25/12/2026, décision de Mario : « je vais la publier »)
- **Contexte** : Mario prend un compte développeur Google et veut publier l'appli. Elle vise des enfants : règles « Familles » de Google Play, RGPD, COPPA. Annule le rejet du Play Store de l'ADR-001.
- **Décision** : DEUX ÉDITIONS à partir du même code (`src/metier/edition.ts`).
  - **Famille** (défaut) : APK de test, PC, Clara ; inchangée (prénoms de départ, bouton de mise à jour GitHub).
  - **Publique** (`NEXT_PUBLIC_EDITION=play`) : n'appelle AUCUN serveur ; pas de partage ni de mise à jour hors Play ; famille de départ vide et écran `Bienvenue.tsx` ; clés d'enfants `enfant1…4` ; identifiant Android `com.mariosouvily.mylittleenglishworld` (les deux éditions cohabitent sur un téléphone).
  - Dans les deux : politique de confidentialité (`/confidentialite/`), crédits (`/credits/`), « Effacer toutes les données » (`effacerTout`).
  - Construction : `.github/workflows/play.yml` (manuel) → `.aab` signé avec la clé de Mario (secrets) ; une étape échoue si une adresse de serveur ou une clé se trouve dans l'export.
  - Marche à suivre et déclarations : `docs/GOOGLE-PLAY.md` ; textes de la fiche : `store/`.
- **Pourquoi « aucun serveur »** : c'est ce qui rend vraies les déclarations « aucune donnée collectée » et évite à Mario d'être responsable de traitement de données d'enfants inconnus.
- **Rejeté** : publier l'édition famille telle quelle (prénoms des filles de Mario, lien GitHub privé, clé de lecture dans l'APK) ; garder le partage Supabase dans l'appli publique (données d'enfants sur un serveur : consentement parental vérifiable, sécurité, déclarations) ; statistiques d'usage (interdites sans SDK certifié, inutiles).
- **Non vérifié** : la revue de Google elle-même ; l'installation du `.aab` sur un téléphone ; les déclarations de la console (texte d'aide lu le 25/12/2026).
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-029 — Refonte des images (25/12/2026, choix de Mario sur deux pages de comparaison : « 1B 2C 3B 4B 5B », puis « 6D 7A 8A »)
- **Décisions**
  - **1B — dessins nets** : les images des mots passent des Fluent Emoji « 3D » (256 px, floues sur téléphone) aux Fluent Emoji « Color » (vectoriel), converties en 512 px par `scripts/images/generer_images.py`. FAIT.
  - **2C — pastille** : chaque image de mot est posée dans un rond blanc cerclé de la couleur de son île (`ImageMot.tsx`). FAIT.
  - **4B — pièce illustrée** : la maison du compagnon a un papier peint, une plinthe, un parquet et un tapis (`Maison.tsx`, dessin original). FAIT.
  - **3B — compagnons redessinés** avec un corps et une expression ; **5B** — taches de peinture pour les couleurs, petites scènes jouées par le compagnon pour les phrases. À FAIRE.
  - **6D / 7A — vraies photos** pour tout ce qui se photographie (environ 160 mots : animaux, nourriture, vêtements, objets, maison, transports, météo, corps) : détourées dans la pastille quand la découpe est propre, carrées sinon. **8A** — émotions et famille restent en dessin (pas de visage d'inconnu dans une appli publique pour enfants). À FAIRE : il faut une source de photos libres interrogeable (clé Pexels de Mario, rangée en secret GitHub).
- **Rejeté** : dessin au trait OpenMoji (licence à citer, style moins chaleureux) ; aplats ; photos de personnes ; photos avec marque visible.
- **Règles pour les photos à venir** : licence qui autorise la diffusion publique sans redevance ; aucun visage ; aucune marque ou logo ; une ligne dans `CREDITS` ; chaque photo REGARDÉE avant d'être gardée.
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-030 — Chasse au trésor, mot du jour, histoires personnalisées, défis, diplômes, mode voiture (25/12/2026, idées 1, 2, 3, 4, 6, 7 retenues par Mario)
- **Décisions**
  - **Chasse au trésor du jour** (`metier/chasse.ts`, `Chasse.tsx`, `/chasse/[enfant]/`) : trois missions par jour à faire en vrai dans la maison, tirées des mots appris (sinon des couleurs), validées par un parent ; 1 étoile par mission, 2 de plus pour les trois. Tirage fixé par la date et la clé de l'enfant.
  - **Mot du jour** (`metier/motDuJour.ts`) : dans l'écran « Today » ET dans un widget Android (`MotDuJourWidget.java`). Même règle des deux côtés : numéro du jour local modulo la longueur de `public/mot-du-jour.json` (écrit par `scripts/mot-du-jour.ts`).
  - **Histoires personnalisées** (`contenus/histoires-perso.ts`) : 5 histoires originales de 6 pages dont l'enfant et son compagnon sont les héros, dites par la synthèse vocale (seule capable de dire le prénom). Français sans genre.
  - **Défis de la semaine** (`metier/defis.ts`, `Defis.tsx`) : jouer 4 jours, finir 3 leçons, réussir 15 mots ; calculés sur ce qui est déjà enregistré ; une médaille par semaine réussie (+5 étoiles) ; 1, 2, 3 médailles débloquent trois cadeaux rares de la maison (`RARES`).
  - **Diplômes** (`Diplome.tsx`) : un par île terminée, au prénom de l'enfant ; bouton « Imprimer » sur PC, capture d'écran sur téléphone.
  - **Mode voiture** (`Voiture.tsx`) : 8 mots (français, anglais, silence, anglais) puis une chanson enregistrée, en boucle ; un seul gros bouton.
  - **Compagnons version 2, scènes, taches de peinture** (ADR-029, 3B et 5B) : faits dans le même lot (`Compagnon.tsx`, `Scene.tsx`, `ImageMot.tsx`).
  - **Icône, écran de démarrage, bannière** : l'appli avait encore l'icône par défaut de Capacitor ; refaits avec la licorne (`scripts/store/icones.py`, `captures.mjs`).
  - **Photos** : étape 1 prête (`scripts/images/photos/candidats.py`, workflow « Photos candidates ») ; elle attend la clé Pexels de Mario.
- **Rejeté** : notifications de rappel (demande une permission, pousse à revenir : contraire à l'esprit de l'appli) ; classement ou série de jours à ne pas casser ; impression depuis Android (aucun moyen sans module natif de plus) ; texte dans la bulle des scènes (deux phrases seraient la même image pour un enfant qui ne lit pas).
- **Vérifié** : `tests/recompenses.test.ts` (26 800 contrôles), `tests/robot-nouveautes.mjs` (96), `tests/robot-public.mjs` (11), construction de l'APK et du `.aab`. **Non vérifié** : le widget sur un vrai téléphone (il compile, mais personne ne l'a vu affiché) ; le mode voiture écran éteint ; la voix.
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-031 — Une vraie voix anglaise, enregistrée dans l'appli (26/12/2026, demande de Mario : « je n'ai pas envie d'enregistrer moi-même mes mots »)

- **Décision** : tous les textes ANGLAIS que l'appli dit (mots, phrases, consignes, dialogues, histoires, jeux : 842 textes) sont des **fichiers son fabriqués d'avance** et embarqués (`public/voix/*.mp3`, table `src/contenus/voix-enregistrees.json`). `src/metier/voix.ts` joue le fichier ; la synthèse du téléphone ne sert plus que de **secours** (prénom de l'enfant, mots de la famille, histoires personnalisées, texte modifié sans refaire les voix) et pour la **langue de la famille** (français, espagnol).
- **Voix choisie** : Piper (logiciel libre, MIT), modèle `en_GB-aru-medium` (anglais britannique, 12 locuteurs, corpus ARU de l'université de Liverpool, **CC BY 4.0** : crédit obligatoire, fait dans la page Crédits). Voix principale : locutrice n° 6 ; Max, dans les dialogues : locuteur n° 3.
- **Contrôle** : « générer puis vérifier ». Chaque fichier est réécouté par un logiciel de reconnaissance vocale (Whisper) ; s'il n'entend pas le bon texte, on refait une prise (5 au plus), puis on essaie les autres voix du même modèle. Les textes jamais reconnus sont gardés (meilleure prise) et listés dans `scripts/voix/rapport.json` ; ceux dits par une voix de secours dans `scripts/voix/autres-voix.json`. `tests/parcours.test.ts` échoue si un texte n'a pas son fichier.
- **Alternatives écartées** (essais du 26/12/2026 sur 30 mots isolés, voir l'en-tête de `scripts/voix/generer_voix.py`) :
  - *API de synthèse « gratuites » en ligne* (voix du navigateur Edge, Google Traduction) : ce ne sont pas des API ouvertes ; leurs conditions n'autorisent pas à redistribuer les sons dans une appli publiée sur Google Play. Les offres gratuites officielles (Google Cloud, Azure, ElevenLabs) demandent un compte et une clé que seul Mario peut créer, et leurs conditions de redistribution varient.
  - *Kokoro* (Apache 2.0) : excellente sur les phrases, mais bruits parasites au début des mots courts (18/30 reconnus).
  - *Piper cori, ljspeech, vctk* : 18 à 21 sur 30. *Piper alba* : 28/30 mais accent écossais. *Piper kristin* : 27/30 mais américaine (le vocabulaire de l'appli est britannique : mummy, biscuit, trousers).
  - *Enregistrements humains libres* (Wiktionnaire, Lingua Libre) : un locuteur différent par mot, pas de phrases, sites inaccessibles depuis l'atelier.
- **Limites dites à Mario** : c'est une voix de synthèse (naturelle, mais pas une comédienne) ; personne ne l'a écoutée à l'oreille avant lui ; quelques mots sont dits par une voix voisine ; l'accent est celui du nord de l'Angleterre.
- **Poids** : environ 10 Mo de sons (les 9 contes de 1900 retirés en pesaient à peu près autant).
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.** Ne change ni de moteur ni de locuteur sans refaire les essais.

## ADR-032 — Le parcours remis dans l'ordre de l'apprentissage, en quatre niveaux (26/12/2026, demande de Mario : « tu as retourné l'application dans le mauvais sens »)

- **Décision** : quatre niveaux qui se suivent (`src/contenus/parcours.ts`) : 1. « My first words » (un mot, une image) ; 2. « My little sentences » ; 3. « Let's talk! » (dialogues) ; 4. « Read and write » (6-8 ans) ; plus des **îles de saison** toujours ouvertes (Halloween, Noël, Pâques, plage), mises en avant pendant leurs mois.
- **Niveau 1, nouvel ordre** : saluer, couleurs, chiffres, **formes**, **alphabet**, famille, animaux, corps, **jours de la semaine**, fruits… puis **école**, **métiers**, **nombres de 11 à 20**. Six îles ajoutées (71 mots). L'alphabet s'apprend comme dans les abécédaires anglais : « A is for apple ».
- **Niveau 2** : 62 groupes de mots et phrases en 8 îles (a red apple, three cats, big/small, I like…, I can…, I'm…, I see…, Where is it?), avec des images composées par `scripts/images/generer_images.py` (côte à côte, en grille pour compter, « sur / sous / dans »).
- **Ouverture** : dans un niveau, une leçon s'ouvre quand la précédente a une étoile ; un niveau s'ouvre quand la **moitié** du précédent est faite ; le niveau 4 quand l'île ABC est finie ; **le parent peut tout ouvrir** (case « Ouvrir tous les niveaux » de la fiche de l'enfant). Une leçon déjà réussie reste toujours ouverte.
- **Conséquence pour Alessia et Eléanor** : leurs étoiles sont gardées (les identifiants des leçons n'ont pas changé) ; la carte les envoie d'abord vers les îles nouvelles du début (formes, alphabet, jours).
- **« Les sons »** : ils sont travaillés DANS les mots (île « ABC », puis « First sounds » : quelle est la première lettre ?). Écarté : faire dire les sons isolés (« b », « s ») par la voix enregistrée ; une voix de synthèse les déforme et on ne peut pas le contrôler à l'oreille.
- **Alternatives écartées** : tout ouvrir d'emblée (un enfant de 4 ans se perd) ; un seul fil de 158 étapes (un enfant de 7 ans attendrait des mois avant d'écrire) ; refaire les identifiants des leçons (les progrès enregistrés seraient perdus).
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-033 — Parler, lire, écrire : dialogues, micro, niveau 4 (26/12/2026)

- **Dialogues** (`src/contenus/dialogues.ts`, `ActiviteDialogue.tsx`) : 14 dialogues entre Lily la chatte et Max le chien (personnages inventés), deux voix, puis « À toi » : l'enfant touche une réponse pour l'écouter, puis valide. Questions personnelles (« Do you like chocolate? ») : toutes les réponses sont justes.
- **« Je m'enregistre et je m'écoute »** (`Enregistreur.tsx`) : micro dans chaque leçon et chaque dialogue ; l'enfant entend le modèle puis sa voix. L'enregistrement reste en mémoire, 4 secondes au plus, jamais conservé ni envoyé ; aucune note, aucune reconnaissance vocale. Permission Android `RECORD_AUDIO` ajoutée ; politique de confidentialité mise à jour (26/12/2026).
- **Niveau 4** (`ActivitesLecture.tsx`, `ActiviteTracer.tsx`) : premiers sons (première lettre d'un mot entendu), tracer les lettres et les chiffres au doigt, épeler (lettres dans l'ordre), lire (mot écrit → dessin, sans le son), construire une phrase (mots dans l'ordre).
- **Tracé** : vérifié par recouvrement de la forme de la lettre (62 % couverts, 45 % au plus hors de la lettre ; seuils assouplis après deux effacements). **Limite connue** : ni le sens ni l'ordre des traits ne sont vérifiés (pas de données de tracé) ; le parent montre le geste. Lettres d'imprimerie, pas l'écriture cursive de l'école française.
- **Écarté** : la reconnaissance vocale pour noter la prononciation (peu fiable avec des voix d'enfants, et elle enverrait la voix de l'enfant à un service) ; l'écriture au clavier (pas adaptée à 6 ans).
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-034 — Simon says, bingo, puzzle, coloriage, karaoké (26/12/2026, « la totalité »)

- **Décision** : quatre jeux ajoutés au menu (`JeuxPlus.tsx`, `src/contenus/jeux-plus.ts`), chacun donne des étoiles pour la maison. Coloriage : **16 dessins**, au choix de l'enfant (6 le 26/12, 10 ajoutés le 27/12 à la demande de Mario : « il faudrait compléter encore ») ; jamais de zone à colorier en blanc. Simon says et le coloriage se jouent même sans mots appris. Le karaoké (refusé le 25/12, demandé le 26/12) : dans le lecteur de chansons, les mots de la ligne s'allument au fil de la musique.
- **Limites connues** : Simon says fait confiance à l'enfant (l'appli ne le voit pas) ; le karaoké connaît le début de chaque LIGNE, pas de chaque mot : les mots s'allument à vitesse régulière.
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-035 — Pour les parents : tutoriel, sauvegarde, fiches à imprimer, espagnol (26/12/2026)

- **Tutoriel** (`Tutoriel.tsx`) : six écrans au premier lancement, à revoir depuis l'espace parent.
- **Sauvegarde et transfert sans serveur** (`sauvegarde.ts`, `SectionSauvegarde.tsx`) : un code de texte à copier ou à envoyer, à coller sur l'autre appareil ; restaurer FUSIONNE (rien n'est perdu). Sans les photos des mots de la famille. Un code de l'édition famille est lisible par l'édition publique.
- **Fiches à imprimer** (`Fiches.tsx`, `/imprimer/`) : cartes de mots par île, six coloriages avec leurs consignes, lignes d'écriture. Sur Android, impression par un **plugin maison** (`ImprimerPlugin.java`, service d'impression d'Android, « Enregistrer en PDF ») : ceci REVIENT sur le refus de l'ADR-030 (« impression depuis Android »), à la demande de Mario.
- **Espagnol** (`langue.ts`, réglage « Langue de la famille », aussi sur l'écran de bienvenue) : consignes, traduction de chaque mot (396 traductions), dialogues, histoires, tutoriel, et **tous les écrans**, espace parent compris (terminé le 27/12/2026). Les textes des écrans passent par `tr("texte français")` (`useTr.ts`) et la table `src/contenus/traductions-es.ts` (189 textes) ; un test relève tout texte sans traduction. **Limites connues** : les deux pages légales (confidentialité, crédits), la section « Mise à jour de l'appli » (édition famille seulement), le mot du jour de l'accueil et du widget, et les étiquettes pour lecteurs d'écran restent en français. La traduction n'a pas été relue par une personne hispanophone. Italien et allemand comme langues de consigne : écartés par Mario.
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-036 — Des histoires d'aujourd'hui à la place des contes de 1900 (26/12/2026, demande de Mario : « beaucoup trop compliquées »)

- **Décision** : les 9 contes de Beatrix Potter (LibriVox) sont retirés (fichiers supprimés, `contes-audio.ts` ne garde que les 23 chansons). À la place : **15 histoires écrites pour l'appli** (`histoires-simples.ts`), en lectures graduées : 6 pages, une ou deux phrases courtes par page (12 mots au plus), au présent, avec les mots des îles ; héros : Lily et Max ; chaque page est enregistrée (ADR-031) et traduite (français, espagnol). Avec les 5 histoires personnalisées : 20 histoires.
- **Pourquoi pas des histoires « trouvées »** : la règle du projet n'autorise que le domaine public (donc ancien) ou des textes écrits pour l'appli ; les albums récents sont protégés. Écrire les histoires permet aussi de n'employer que des mots que l'enfant apprend.
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.** Ne remets pas les contes sans l'accord de Mario.

## ADR-037 — Tous les écrans : téléphones et tablettes (26/12/2026, « obligatoire »)

- **Décision** : l'appli reste dessinée pour un téléphone (colonne de 520 px) et **tout est agrandi d'un même facteur** sur les écrans plus grands (`zoom` sur `html`, seuils sur la largeur ET la hauteur dans `globals.css`) ; légère réduction sous 350 px de large.
- **Vérifié par robot** : 22 écrans sur 7 tailles (320×568 à 1024×1366, paysage compris) : aucun élément ne dépasse en largeur.
- **Alternative écartée** : une mise en page différente par taille d'écran (22 écrans à refaire et à tester séparément, pour un gain faible : les contenus sont des images et de gros boutons).
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

### Vérifications du 26/12/2026 (ADR-031 à ADR-037)

- **Vérifié** : `tests/parcours.test.ts` (2 434 contrôles : contenus, traductions, images, ouverture des niveaux, dialogues, histoires, jeux, sauvegarde, un enregistrement par texte) ; `tests/recompenses.test.ts` (27 126) ; `tests/robot-parcours.mjs` (258 : joue à chaque activité et à chaque jeu, bonne et mauvaise réponse, tracé accepté et gribouillage refusé, transfert entre deux appareils, espagnol, 22 écrans × 7 tailles d'appareil, aucune erreur JavaScript) ; `tests/robot-nouveautes.mjs` (96) ; `tests/robot-public.mjs` (13). Voix : 842 fichiers, 839 reconnus par le contrôle automatique.
- **Non vérifié** (impossible sans téléphone ni oreille) : la qualité de la voix à l'écoute ; le micro sur Android (permission, enregistrement) ; l'impression sur Android (plugin compilé, jamais lancé) ; le tracé au doigt sur un vrai écran ; l'affichage sur une vraie tablette ; les trois mots non reconnus (`ball`, `owl`, `tea`).

### Compléments du 27/12/2026

- Espagnol terminé pour tous les écrans (ADR-035), 10 coloriages ajoutés et choix du dessin (ADR-034), captures de la fiche Google Play refaites (`store/captures/`, 10 images), boutons de la leçon resserrés pour les écrans de 360 px.
- **Vérifié** : `tests/parcours.test.ts` (2 733), `tests/robot-parcours.mjs` (290, dont l'espace parent et 16 écrans en espagnol), `tests/robot-nouveautes.mjs` (96), `tests/robot-public.mjs` (13). Voix : 897 fichiers, 894 reconnus.
- **Retour de Mario (27/12)** : la voix lui convient (« plutôt bien ») ; il a essayé l'appli, mais pas encore l'impression ni le tracé.
- **Reste à Mario** (il le fera « à la toute fin ») : clé Pexels, compte Google Play, clé de signature, mise en ligne de la politique de confidentialité, test fermé.

## ADR-038 — Niveau 5 « My first grammar » : la grammaire sans règles, pour les 3-8 ans (28/12/2026, demande de Mario)

- **Décision** : un cinquième niveau dans l'appli des petits (`src/contenus/grammaire.ts`, `ActiviteGrammaire.tsx`) : 8 îles, 16 leçons, 80 phrases à trou. Thèmes : un ou plusieurs, a/an, he/she/it, is/are, I like / Max likes, can/can't, in/on/under, who/what/where. L'enfant écoute deux modèles, puis voit un dessin, entend la phrase dans sa langue, touche les mots proposés pour les écouter et choisit le bon ; la phrase complète est alors dite par la voix enregistrée.
- **Règles** : jamais de règle énoncée, jamais de terme de grammaire, jamais de phrase fausse dite à voix haute ; pas de clavier (refusé par Mario le 28/12/2026).
- **Ouverture** : à la moitié du niveau 2 (il s'appuie sur les petites phrases, pas sur la lecture) ; le parent peut tout ouvrir.
- **Suite prévue** : le même exercice (phrase à trou) sert de base à la grammaire de l'appli des 9-15 ans, « My English World » (appli séparée, décidée le 28/12/2026).
- **Alternatives écartées** : des leçons de grammaire expliquées (inadaptées avant 8 ans) ; mettre la grammaire dans les niveaux existants (l'ordre et les étoiles déjà gagnées auraient bougé) ; faire écouter la phrase fausse pour comparer (on apprend ce qu'on entend).
- **Vérifié** : voir la fin de l'ADR. **Non vérifié** : l'intérêt réel pour un enfant de 4 ans ; à observer avec Alessia et Eléanor.
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-039 — « My English World » : une deuxième appli, pour les 9-15 ans, dans le même dépôt (28/12/2026, demande de Mario)

- **Demande** : couvrir jusqu'à 15 ans ; « une autre appli pour les 9-15 ans, basée sur la même chose », sans toucher à l'appli des 3-8 ans ; sections débloquées par paliers avec des cadenas ; **pas d'écriture au clavier** ; niveau A2, « un peu plus loin si besoin ». Nom choisi par Mario : **My English World** (« My Big English World » refusé).
- **Décision — un dépôt, deux applis** : le même projet Next et le même projet Android fabriquent les deux applis. La variable `NEXT_PUBLIC_APPLI=grands` (lue dans `src/metier/appli.ts`) choisit l'accueil. Tout le code des grands est dans `src/grands/` (contenu, activités, écrans) et `src/app/g/` (adresses `/g/<joueur>/` et `/g/<joueur>/<étape>/`). Il réutilise le moteur des petits : stockage, voix enregistrées, micro, langue de la famille, sauvegarde par code.
- **Construction** : `npm run build:grands` = build avec `NEXT_PUBLIC_APPLI=grands` ET `NEXT_PUBLIC_EDITION=play`, puis `scripts/grands/alleger.mjs` (retire de `out` les écrans et les chansons des petits, vérifie qu'il ne reste ni prénom, ni adresse de serveur, ni clé). L'APK est construit par `apk.yml`, APRÈS celui des petits : `scripts/grands/preparer-android.mjs` change le nom, l'icône, l'écran de démarrage (`android-grands/res`, fabriqués par `scripts/grands/icones.py`) et retire le widget. Identifiant de l'APK de test : `com.mariosouvily.englishworld` (variable `MLEW_APP_ID`) : il s'installe à côté de l'appli des petits. Les deux APK sont dans la même version `test-N`.
- **Toujours en édition publique** : My English World n'a pas d'édition « famille ». Elle démarre sans aucun joueur, ne contacte aucun serveur, ne contient aucun prénom. Elle est donc déjà conforme à ce que demande Google Play (reste à faire : le fichier `.aab`, voir « Reste à faire »).
- **Parcours** (`src/grands/contenu.ts`) : 6 paliers — 1 Starter (A1, les bases en accéléré : reprend les mots, la grammaire, les dialogues et les histoires de l'appli des petits), 2 Explorer (A1+), 3 Traveller (A2), 4 Adventurer (A2), 5 Challenger (A2+), 6 Champion (début du B1). Chaque palier : Vocabulary, Grammar, Listening, Reading, Speaking, et un **bilan** de 12 questions ; 9 bonnes réponses ouvrent le palier suivant. Le bilan du palier 1 est libre dès le départ : celui qui connaît déjà les bases le passe et saute au palier 2.
- **Inscription** : prénom ou surnom, et tranche d'âge (9-11 ou 12-15), à remplir avec un parent. La tranche change la difficulté, pas le contenu : 3 réponses au choix au lieu de 4, et le texte des conversations affiché d'emblée (caché au départ pour les 12-15, qui écoutent d'abord).
- **Habillage** : fond sombre, pas de compagnon, pas de comptines ; des points (10 par étoile) et une série de jours. Les conversations ont l'air d'une messagerie (Lily, voix de femme ; Max, voix d'homme).
- **Règle de grammaire** : contrairement à l'appli des petits (ADR-038), la règle EST énoncée, en une ou deux phrases, dans la langue de la famille, avant les phrases à trou.
- **Alternatives écartées** : un deuxième dépôt (le moteur aurait été copié, donc deux fois plus de corrections à faire ; et je ne peux pas créer de dépôt d'ici) ; un sixième niveau dans l'appli des petits (Mario veut une appli séparée, et un adolescent ne veut pas d'une appli à licorne) ; deux projets Android (double entretien du plugin d'impression, des permissions, de la signature) ; du clavier pour l'écriture (refusé par Mario).
- **État au 28/12/2026 (soir)** : les six paliers sont écrits et enregistrés, au volume annoncé à Mario. Palier 1 : 37 leçons de vocabulaire (278 mots repris des petits), 8 règles, 14 conversations, 11 textes, 7 séries de phrases à dire. Paliers 2 à 6, écrits pour les grands (`palier2.ts` … `palier6.ts`) : **1 000 mots** (200 par palier, 100 leçons de 10 mots, aucun doublon entre paliers ni avec le palier 1), **60 règles** et 360 phrases à trou, 20 conversations, **30 textes** avec questions, 60 phrases à dire. En tout : 303 étapes, 1 278 mots. Thèmes : 2 le collège, la famille, la maison, l'heure, les mois, le présent ; 3 le passé, les voyages, le restaurant, l'argent ; 4 le futur, comparer, must, should, la santé, les écrans, les magasins ; 5 present perfect, « si… », la planète, les métiers, les études ; 6 donner son avis, raconter, « si j'avais… », le passif, les médias, la société. Pour ajouter un palier : un fichier `palierN.ts` écrit avec `fabrique.ts`, puis `scripts/voix`.
- **Badges** : 19 badges (première leçon, séries de 3, 7 et 30 jours, 100, 500 et 1 000 mots, grammaire, écoute, lecture, parler, bilan sans faute, un par palier). Un badge gagné est noté dans `Progres.lecons` sous la clé `badge-<id>` (`enregistrerBadges`, stockage.ts) : il voyage ainsi avec la sauvegarde par code et ne disparaît pas quand la liste des jours joués (60 jours) se vide. Alternative écartée : les recalculer à chaque affichage (une série de 30 jours finirait par disparaître).
- **Version PC** : `my-english-world-pc-N.zip` dans chaque version de test (lanceur `pc-grands/`, port 3334 pour ne pas gêner l'appli des petits sur le 3333).
- **Google Play** : workflow `play-grands.yml` (jumeau de `play.yml`), identifiant DÉFINITIF `com.mariosouvily.myenglishworld`, mêmes secrets de signature. Fiche, icône, bannière, 8 captures et politique de confidentialité publique dans `store/my-english-world/` ; captures refaites par `scripts/store/captures-grands.mjs`. La politique affichée dans l'appli est `src/grands/Politique.tsx` : un texte propre aux grands, parce que celui des petits parle du compagnon, des photos et de l'espace parent, qui n'existent pas ici.
- **Réglages des grands** : pas de question d'entrée (elle n'arrête pas un adolescent, et il n'y a ni lien extérieur ni achat à protéger). On y trouve la tranche d'âge, « tout ouvrir », la sauvegarde, et « Effacer toutes les données » (droit à l'effacement).
- **Les voix des grands ne sont plus dans l'appli des petits** : `scripts/alleger-petits.mjs`, lancé par `npm run build` et `build:clara`, retire du dossier `out` les 1 849 enregistrements listés dans `scripts/voix/voix-des-grands.json` (liste fabriquée par `scripts/voix/liste-grands.ts`, contrôlée par `tests/grands.test.ts`). Une voix utilisée par les deux applis n'est jamais retirée. Alternative écartée : deux dossiers de voix (le palier 1 des grands reprend 990 voix des petits, il aurait fallu les dupliquer).
- **Nom** : une recherche sur le web (28/12/2026) n'a pas trouvé d'appli appelée exactement « My English World », mais il existe une appli Android « English World » (FarWeb App, pour les lycéens égyptiens), et « English World » est aussi, de mémoire, le titre d'une méthode scolaire de l'éditeur Macmillan. Ce n'est PAS une recherche d'antériorité : avant de publier, Mario doit chercher lui-même dans la base des marques de l'INPI et dans Google Play.
- **Reste à faire** : faire relire le contenu par une personne dont l'anglais est le métier, et l'espagnol par une personne dont c'est la langue (tout a été écrit et vérifié par des tests de forme, pas par un professeur) ; essayer l'appli sur un vrai téléphone ; la recherche de marque ci-dessus ; créer la fiche dans la Play Console (Mario, avec son compte).
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

### Vérifications du 28/12/2026 (ADR-039)
- **Vérifié** : `tests/grands.test.ts` (forme du contenu, mot du trou présent une seule fois, volume annoncé, aucun doublon, voix de chaque texte, ouverture, points, série, badges, liste des voix à retirer, espagnol) ; `tests/robot-grands.mjs` sur le build des grands (inscription, cadenas, une leçon de chaque section, trou de deux mots, trou avec apostrophe, bilan raté puis réussi, palier 2 ouvert, badges annoncés et listés, réglages, espagnol, sauvegarde, effacement de toutes les données, écrans des petits absents, 17 écrans × 7 tailles sans débordement, aucune erreur JavaScript, aucune requête extérieure) ; captures regardées une par une ; l'appli des petits repassée par ses tests et ses trois robots après ces changements (ses 990 voix sont toutes présentes après le ménage).
- **Voix** : 1 849 enregistrements propres aux grands (2 839 en tout dans le dépôt), chacun réécouté par reconnaissance vocale ; restent non reconnus par ce contrôle `tall` et `the hall` (grands) et, de l'appli des petits, `ball`, `owl`, `tea`, `an` et deux titres d'île : à écouter. Deux mots mal dits ont été remplacés par d'autres (`to iron` → `to sweep`, `a newsagent's` → `a pet shop`).
- **Non vérifié** : tout ce qui demande un vrai téléphone (installation des deux applis côte à côte, micro, voix à l'oreille) ; l'espagnol n'a pas été relu par une personne dont c'est la langue ; la difficulté réelle pour un enfant de 9 ou de 14 ans.

## ADR-040 — Trois saluts qui ne se ressemblent plus, et une maison qui dure tout le parcours (29/12/2026, demandes de Mario)

- **Demandes** : (1) « les images pour dire bye bye, au revoir et bonjour sont similaires » ; (2) « il n'y a pas grand chose à acheter avec les étoiles », « faire grandir l'animal ou le modifier ou lui rajouter un compagnon ». Mario a d'abord voulu VOIR des propositions (artefact de design, rien de changé dans l'appli avant son accord), puis a retenu : **1B, 2B, 3B** pour les images, et **les cinq pistes M1 à M5** pour la maison.
- **Constat chiffré avant le changement** : Hello, Bye-bye et Goodbye montraient la même main qui salue ; Bye-bye et Goodbye avaient exactement la même image (main et porte) et la même traduction. Côté maison : 522 étoiles à gagner dans le parcours, mais 182 suffisaient pour acheter les 23 cadeaux, et le compagnon atteignait sa dernière taille à 90. Après le tiers du parcours, les étoiles ne servaient plus à rien.
- **Décision 1 — un TABLEAU dessiné par salut** (`src/composants/Scene.tsx`, `Tableau`) : Hello = deux amis se retrouvent au soleil ; Bye-bye = l'ami part en bus et fait coucou par la vitre ; Goodbye = le soir, le compagnon passe la porte, son sac sur le dos. Le compagnon du tableau est celui de l'enfant ; l'ami est Max le chien (un chat roux si l'enfant a déjà un chien). Le soleil n'est que dans Hello, le bus que dans Bye-bye, la porte et la nuit que dans Goodbye. Les autres « petites phrases » gardent la bulle avec pictogramme (ADR-029). Les pictogrammes de secours des trois saluts sont devenus différents eux aussi (`images.ts`, `EMOJIS`).
  - **Alternatives écartées** : garder la bulle en changeant seulement le pictogramme (1A, 2A, 3A : montrées, non retenues) ; le bisou pour Bye-bye (2C) ; le chemin au coucher du soleil pour Goodbye (3C).
  - **Non fait, volontairement** : la traduction de Bye-bye reste « Au revoir ! ». La proposition « Salut, à bientôt ! » (T1) a été montrée à Mario, qui n'a pas répondu dessus : ne la change pas sans lui demander.
- **Décision 2 — la maison** (`src/metier/recompenses.ts`, `src/composants/Maison.tsx`) :
  - **M1, des pièces** : jardin (15 ⭐), chambre (20), cuisine (20), salle de bains (15), six objets chacune (24 objets, 152 ⭐). Décors dessinés dans `Piece.tsx`. Une pièce fermée se montre voilée avec un bouton « Open » : deux gestes pour dépenser, pas d'achat par mégarde.
  - **M2, quatre âges de plus** : Hero (150 ⭐ gagnées, une cape), Star (250, des étoiles qui scintillent), Rainbow (350, un arc-en-ciel derrière lui), Legend (450, une couronne). Ils se gagnent, ils ne s'achètent pas. Les signes **s'additionnent** (la planche montrée à Mario en montrait un par âge ; les additionner évite qu'un enfant « perde » sa cape en progressant — à défaire si Mario préfère un seul signe). La couronne de légende s'efface si l'enfant a mis un accessoire sur la tête.
  - **M3, l'allure** : quatre pelages (pois 20, rayures 20, arc-en-ciel 30, galaxie 30), huit accessoires de plus (60 ⭐), et la couleur du compagnon changeable à tout moment, gratuitement (rayon « Colours »). Trois nouveaux endroits : yeux, oreilles (le casque est DESSINÉ aux mesures de chaque tête), pieds (deux patins).
  - **M4, un petit ami** : un œuf (25 ⭐), un seul à la fois. Chaque leçon ou activité FINIE (même rejouée ; pas les mini-jeux) le fendille ; à cinq, il remue et l'enfant le touche pour le faire éclore. Huit amis ; l'ordre de naissance est fixe par enfant (`ordreAmis`) et différent d'un enfant à l'autre : c'est la surprise. L'ami suit le compagnon dans la maison et sur l'écran de fin de leçon (`Bravo.tsx`), où l'œuf montre aussi où il en est.
  - **M5, la maison grandit** : cabane, maison (60 ⭐ gagnées), maison avec jardin (150), château (350). Montrée sur la tuile « My house » de la carte et dans la maison, avec sa barre.
  - **Total à dépenser : 764 ⭐** (182 avant), pour 522 à gagner dans les leçons, plus les étoiles des mini-jeux et des défis : l'enfant ne peut plus tout avoir d'un coup, il choisit. Le test `tests/recompenses.test.ts` fige ce total : s'il échoue après un ajout, corrige le nombre en connaissance de cause.
- **Décision 3 — des DESSINS à la place des emoji du système** dans toute la maison (`public/images/maison/<id>.webp`, `scripts/images/generer_maison.py`, Fluent Emoji « Color », licence MIT, 72 dessins, 724 Ko). Raison : l'emoji du téléphone change d'un appareil à l'autre, et les emoji récents (toboggan, bulles, cabane, miroir) n'existent pas sur les Android d'avant 2021. Les 23 anciens cadeaux ont donc changé d'aspect eux aussi. Ces dessins sont retirés de My English World (`scripts/grands/alleger.mjs`).
- **Décision 4 — les mots de la maison ont enfin leur voix enregistrée** (`scripts/voix/textes.ts`) : avant, « a bow », « a sofa », « Baby »… étaient lus par la voix de synthèse du téléphone. 70 enregistrements de plus (2 909 en tout).
- **Où c'est enregistré** (rien de nouveau à synchroniser, sauf l'œuf) : tout achat va dans `achats` (pièces `p-…`, pelages `c-…`, œufs `o-1` à `o-8`) ; ce qui est porté ou choisi va dans `tenue.liste` (accessoires `a-…`, un pelage `c-…`, un ami `f-…`) ; l'œuf en cours est dans `oeuf` `{ id, fait, eclos }`, fusionné dans `fusion.ts`.
- **NE PAS REVENIR SUR CES CHOIX sans validation humaine** : les trois tableaux retenus par Mario ; les cinq évolutions ; le rangement dans `achats` et `tenue.liste` (un champ de plus par évolution casserait la fusion entre appareils) ; l'ordre fixe des amis (un tirage au hasard enregistré donnerait deux amis différents pour le même œuf sur deux appareils) ; les dessins à la place des emoji.

### Vérifications du 29/12/2026 (ADR-040)
- **Vérifié** : `tests/recompenses.test.ts` (27 272 contrôles : tableaux, identifiants uniques, un dessin par objet, total à dépenser, âges, maison, pièces, tenue, ordre des amis, œuf, fusion, et les gestes avec un stockage simulé) ; `tests/parcours.test.ts` (espagnol de chaque nom, voix de chaque mot) ; `tests/robot-nouveautes.mjs` bloc H dans un vrai navigateur (ouvrir une pièce, poser un objet, couleur, pelage, lunettes et casque ensemble, œuf acheté, prêt, éclos, tout conservé après rechargement, carte, trois tableaux) ; `robot-parcours`, `robot-public`, `robot-grands` ; planche de contrôle regardée en entier (9 animaux × accessoires, pelages, signes) puis supprimée ; les cinq pièces meublées, la boutique et l'écran de fin de leçon regardés sur des captures.
- **Non vérifié** : rien sur un vrai téléphone ; l'avis des enfants (prix, cinq leçons pour un œuf) ; l'espagnol des nouveaux noms n'a pas été relu par une personne dont c'est la langue ; les huit voix non reconnues par le contrôle automatique sont les mêmes qu'avant (aucune parmi les mots de la maison).

## ADR-041 — Entraînement libre, mémo et bilan de fin de niveau, dans les deux applis (30/12/2026, demandes de Mario)

- **Demandes** : « l'entraînement sans avoir à refaire les leçons, pour les deux » ; « un mémo consultable hors leçon : conjugaisons et règles déjà vues, avec recherche d'un mot » ; « un bilan à la fin de chaque niveau (10 questions pour les petits et 25 pour les plus grands), pour savoir si tu peux passer au suivant ».
- **Principe commun aux trois** : on ne montre et on ne demande QUE ce que l'enfant a déjà vu (leçons et activités qui ont au moins une étoile). Aucune des trois nouveautés ne change les étoiles d'une leçon.

### Appli des petits (My Little English World)
- **Entraînement — « Training »** (`/revision/<enfant>/`, `Revision.tsx`, `metier/entrainement.ts`, `Manches.tsx`) : cinq matières, une par niveau (mots, petites phrases, parler, lire, grammaire) ; grisée tant que rien n'est fait dans le niveau. Une partie = 8 questions déjà vues, **ce qui a été le plus raté d'abord**, jouées par les écrans des leçons (jeu d'écoute, questions de dialogue sans réécouter le dialogue, lecture, phrases à trou sans les modèles). À la fin : 1 à 3 étoiles bonus pour la maison, comme un mini-jeu. Remplace « Play again » (un seul jeu, sur les mots). Entrée : tuile « Training » de la carte et du menu des jeux.
- **Mémo — « My memo »** (`/memo/<enfant>/`, `Memo.tsx`, `metier/memo.ts`) : onglet « Words » (les mots des leçons faites, île par île, avec dessin, son et traduction) ; onglet « Grammar » (pour chaque île du niveau 5 commencée : la règle en une phrase, des exemples à écouter, le tableau de conjugaison : *to be*, *to like*, *can*) ; un champ de recherche qui cherche dans les deux à la fois, en anglais ou dans la langue de la famille, sans majuscule ni accent.
  - **Les règles sont écrites dans le mémo alors que les leçons du niveau 5 n'en montrent jamais** (ADR-038 reste vrai : pendant la leçon, l'enfant devine). Le mémo est un aide-mémoire, consulté par l'enfant qui sait lire ou avec un parent. Les règles viennent de `REGLES_GRAMMAIRE` (`grammaire.ts`), déjà écrites pour le palier 1 des grands.
  - **Seul écran de l'appli où l'on tape au clavier** (la recherche). Tout le reste du mémo s'utilise en touchant.
- **Bilan de fin de niveau — « Level test »** (`/bilan/<enfant>/<niveau>/`, `BilanNiveau.tsx`, règles dans `parcours.ts`) : 10 questions tirées au hasard dans ce que l'enfant a fait du niveau ; **7 bonnes réponses du premier coup** le réussissent (1 étoile ; 9 : deux ; 10 : trois). Les étoiles sont rangées avec celles des leçons (`Progres.lecons["bilan-2"]`) : elles comptent dans le total et se fusionnent toutes seules.
  - **Quand peut-on le passer ?** Dès que la MOITIÉ du niveau est faite — c'était le seuil qui ouvrait le niveau suivant avant ce jour. Écarté : exiger le niveau entier (le niveau 1 fait 31 îles : un enfant attendrait des mois avant ses premières phrases, ce que l'ADR-032 a voulu éviter).
  - **Ce qu'il ouvre** : bilan 1 → niveau 2 ; bilan 2 → niveaux 3 (parler) et 5 (grammaire), qui s'appuient tous deux sur les petites phrases. Le niveau 4 (lire et écrire) garde sa règle : l'île « ABC » finie. Les bilans 3, 4 et 5 n'ouvrent rien (rien ne les suit) : ils donnent des étoiles et la coupe 🏆 sur l'onglet du niveau.
  - **Personne n'est renvoyé en arrière** : un niveau déjà commencé ne se referme jamais ; le parent peut toujours tout ouvrir.
  - **Jamais de « raté »** : sous 7, l'écran dit « Almost! », donne la note sans rouge, et propose de s'entraîner ou de réessayer tout de suite. Rien n'est enregistré, sauf les réussites et ratés par mot (l'entraînement reposera ce qui a manqué). On peut repasser un bilan autant qu'on veut.
  - Pendant le bilan, l'enfant peut réessayer une question pour avancer, mais seule la réponse du premier coup compte.

### Appli des grands (My English World)
- **Bilan du palier : 25 questions** (12 avant), **20 pour réussir** (9 sur 12 avant) ; 22 : deux étoiles ; 25 : trois. Le seuil a d'abord été mis à 19 (la même part qu'avant, 76 %) ; **Mario l'a fixé à 20 le jour même** (« je le veux à 20 sur 25 »). Toujours moitié vocabulaire, moitié grammaire, et jamais deux fois la même question. Un bilan déjà réussi le reste.
- **Entraînement — « Training »** (`/g/<joueur>/training/`, `src/grands/Entrainement.tsx`) : Vocabulary, Grammar ou Mix ; 10 questions prises dans les étapes faites, tous paliers confondus, le plus raté d'abord ; une seule réponse, la bonne s'allume. Met à jour les statistiques par mot et le jour joué (la série continue). **Aucun point, aucune étoile** : ce n'est pas le parcours.
- **Mémo — « Memo »** (`/g/<joueur>/memo/`, `src/grands/Memo.tsx`) : onglets « Rules » (la règle et deux exemples de chaque leçon de grammaire faite), « Verbs » (tableaux de conjugaison), « Words » (les mots vus, par ordre alphabétique), et la recherche sur les trois. Ce qui n'est pas encore vu est seulement compté (« 3/68 »).
  - **Le champ de recherche ne contredit pas « pas d'écriture au clavier »** (ADR-039) : Mario a refusé les EXERCICES d'écriture ; la recherche, il l'a demandée.
- **Conjugaisons** (`src/contenus/conjugaisons.ts`, servi aux deux applis) : 21 tableaux, du présent de *to be* au plus-que-parfait, dont 40 verbes irréguliers à trois formes. Chaque tableau est attaché à la leçon de grammaire qui l'explique et n'apparaît qu'une fois cette leçon faite. Chaque ligne est dite par la voix enregistrée.

### Commun
- **Voix** : 173 enregistrements de plus (3 082 en tout) : les lignes de conjugaison et quatre consignes. `give, gave, given` n'est pas reconnu par le contrôle automatique (il entend « Dave ») : à écouter, avec les huit déjà connus.
- **Alternatives écartées** : un entraînement qui rejoue des leçons entières (c'est précisément ce que Mario ne veut plus) ; un bilan qui mélange des questions jamais vues (injuste pour un enfant de 4 ans) ; un mémo qui montre tout le programme d'avance (ce ne serait plus « déjà vu ») ; ranger les bilans dans un champ à part des progrès (un champ de plus à fusionner entre appareils, pour rien).
- **NE PAS REVENIR SUR CES CHOIX sans validation humaine** : les nombres de questions (10 et 25, demandés par Mario) ; le seuil de 20 sur 25 chez les grands (fixé par Mario) ; le bilan qui ouvre le niveau suivant ; le principe « seulement ce qui est déjà vu ».
- **Choix faits sans Mario, qu'il peut changer d'un mot** : le seuil des petits (7 sur 10 ; celui des grands, 20 sur 25, est le sien) ; le bilan disponible à la moitié du niveau ; 8 questions par entraînement chez les petits, 10 chez les grands ; le mémo des petits qui montre aussi les mots.

### Vérifications du 30/12/2026 (ADR-041)
- **Vérifié** : `tests/recompenses.test.ts` (matière jamais prise hors des leçons faites, mot le plus raté toujours reposé, répartition des manches, seuils et étoiles, mémo et recherche, tableaux : identifiants, leçons liées, voix et traductions de chaque ligne) ; `tests/parcours.test.ts` (nouvelles règles d'ouverture, niveau commencé jamais refermé, espagnol) ; `tests/grands.test.ts` (25 questions différentes, entraînement dans les deux sens, 3 ou 4 réponses selon l'âge) ; `tests/robot-nouveautes.mjs` bloc I dans un vrai navigateur (bilan fermé puis disponible, 6 sur 10 sans étoile, 8 sur 10 qui ouvre le niveau 2, entraînement des cinq matières, mots ratés au bilan reposés, mémo et recherche) ; `tests/robot-grands.mjs` (bilan à 25, entraînement, mémo, recherche) ; `robot-parcours`, `robot-public` ; écrans regardés sur des captures.
- **Non vérifié** : rien sur un vrai téléphone ; les tableaux de conjugaison et leurs traductions n'ont pas été relus par un professeur d'anglais ni par une personne dont l'espagnol est la langue ; le bon réglage des seuils pour de vrais enfants.

## ADR-042 — Une version « à partager » de l'appli des petits, tant qu'elle n'est pas sur Google Play (02/01/2027, demande de Mario)

- **Demande** : « Je veux partager mon application avec ma famille, mais avant j'ai besoin de savoir si les applications débutent sans utilisateur, comme je l'avais demandé. Comme ce n'est pas encore sur Google, je fais comment ? »
- **Constat** : My English World démarrait déjà vide (elle est toujours construite en édition publique). Pour l'appli des petits, la seule version installable était `my-little-english-world-test-N.apk`, l'édition FAMILLE : Alessia et Eléanor y sont déjà créées, avec leur compagnon, et l'espace parent y a un bouton de mise à jour qui mène au dépôt privé. L'édition publique (vide, sans prénom, sans serveur) n'existait qu'en `.aab` pour Google Play, un fichier qu'on ne peut pas installer soi-même.
- **Décision** : `apk.yml` fabrique à chaque version deux fichiers de plus, en édition PUBLIQUE : `my-little-english-world-partage-N.apk` et `my-little-english-world-partage-pc-N.zip`. Une étape fait échouer la construction si on y trouve un prénom de la famille, une adresse de serveur ou une clé.
- **Identifiant Android à part** (`com.mariosouvily.littleenglish.partage`) : la version à partager s'installe à côté de l'APK de test de Mario, et plus tard à côté de la version Google Play (signée avec une autre clé : sous le même identifiant, Android refuserait l'installation). Le jour où l'appli est sur Google Play, la famille passe de l'une à l'autre avec le code de sauvegarde de l'espace parent, puis désinstalle la version partagée.
- **Comment la donner** : le dépôt est privé, la page des versions n'est visible que de Mario. Il télécharge le fichier et l'envoie lui-même (messagerie, lien de son Drive). Chaque nouvelle version se renvoie de la même façon et s'installe par-dessus (même clé de test) ; les progrès sont gardés.
- **Alternatives écartées** : donner l'APK de test (prénoms des enfants, bouton vers le dépôt privé) ; rendre le dépôt public (code, clé de test et documents internes visibles) ; attendre Google Play (c'est la bonne voie à terme, avec mise à jour automatique : voir docs/GOOGLE-PLAY.md).
- **Limite connue** : un APK ne s'installe pas sur iPhone ni iPad. Pour eux, il n'y a rien aujourd'hui (la version PC est pour Windows).
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine** : ne donne jamais l'édition famille à quelqu'un d'autre que Mario ; ne change pas l'identifiant `…partage` (les versions déjà installées ne pourraient plus se mettre à jour).
- **Vérifié** : l'édition publique construite ici ne contient aucun prénom de la famille ni adresse de serveur ; `robot-public` (démarrage sans enfant, pas de prénom par défaut, ni partage ni mise à jour) ; la construction sur GitHub et la présence des fichiers dans la version. **Non vérifié** : l'installation sur un vrai téléphone.

