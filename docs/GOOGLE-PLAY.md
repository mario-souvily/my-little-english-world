# Publier sur Google Play — marche à suivre (ADR-028)

Règles vérifiées sur les pages d'aide de Google le 25/12/2026. Elles changent souvent : relis la page « Families » avant d'envoyer.
Ce qui est marqué **[Mario]** ne peut être fait que par toi (compte, paiement, identité, clé). Le reste est déjà dans le dépôt.

## 1. Ce qui est prêt dans le dépôt
- **Édition publique** (`NEXT_PUBLIC_EDITION=play`, `src/metier/edition.ts`) : aucun partage, aucune mise à jour hors Play, aucune adresse de serveur ni clé dans l'appli, pas de prénoms par défaut (écran « Welcome! »), clés d'enfants neutres (`enfant1`…).
- **Fichier .aab** : workflow « Google Play (AAB) » (`.github/workflows/play.yml`), identifiant `com.mariosouvily.mylittleenglishworld`, API cible 37 (Google exige 36 ou plus pour une nouvelle appli).
- **Politique de confidentialité** : dans l'appli (espace parent → Vie privée) et en page publique (`store/politique-de-confidentialite.html`).
- **Crédits et licences**, **effacement complet des données** : espace parent.
- **Textes de la fiche** : `store/fiche-google-play.md` (français et anglais).
- **Captures d'écran** : `node scripts/store/captures.mjs` (voir l'en-tête du script) → `store/captures/`.
- **Tests** : `tests/robot-public.mjs` (édition publique), `tests/robot-nouveautes.mjs`, `tests/recompenses.test.ts`.

## 2. À faire par Mario, dans l'ordre
1. **[Mario] Compte développeur** : play.google.com/console, compte « personnel », 25 $ une fois, vérification d'identité. Ton nom et ton pays seront visibles sur la fiche.
2. **[Mario] Adresse e-mail de contact publique** : crée une adresse dédiée (pas ta boîte personnelle). Mets-la dans : GitHub → dépôt → Settings → Secrets and variables → Actions → onglet **Variables** → `MLEW_CONTACT` ; et à la place de `ADRESSE_DE_CONTACT` dans `store/politique-de-confidentialite.html`.
3. **[Mario] Clé de signature** (sur ton PC, jamais dans le dépôt ni dans un message) :
   `keytool -genkeypair -v -keystore mlew-play.keystore -alias mlew -keyalg RSA -keysize 2048 -validity 10000`
   puis `base64 -w0 mlew-play.keystore` (PowerShell : `[Convert]::ToBase64String([IO.File]::ReadAllBytes("mlew-play.keystore"))`).
   Crée 4 **secrets** du dépôt : `MLEW_KEYSTORE_BASE64`, `MLEW_KEYSTORE_PASSWORD`, `MLEW_KEY_ALIAS` (= `mlew`), `MLEW_KEY_PASSWORD`.
   Garde une copie du fichier et des mots de passe dans ton gestionnaire de mots de passe. Dans la Play Console, accepte « Signature d'application Play » : si tu perds cette clé d'envoi, Google peut la remplacer.
4. **[Mario] Mettre la politique en ligne** à une adresse publique stable (ton site mariosouvily.com, par exemple `/my-little-english-world/confidentialite`). Google refuse une appli pour enfants sans cette adresse.
5. Lancer le workflow « Google Play (AAB) », télécharger le `.aab` (Artifacts).
6. **[Mario] Créer l'appli dans la Play Console** et remplir les déclarations (section 3), la fiche (textes, icône 512 px, bannière 1024 × 500, au moins 2 captures de téléphone).
7. **[Mario] Test fermé obligatoire** : un compte personnel créé après le 13/11/2023 doit faire un test fermé avec **au moins 12 testeurs inscrits pendant 14 jours d'affilée** avant de demander la mise en production. Les testeurs installent depuis Google Play avec le lien du test (pas l'APK). N'envoie pas de nouvelle version pendant les 14 jours sauf bogue grave.
8. **[Mario] Demander l'accès à la production**, répondre aux questions de Google sur le test, puis publier.

## 3. Déclarations dans la Play Console (« Contenu de l'application »)
| Rubrique | Réponse | Pourquoi |
|---|---|---|
| Règles de confidentialité | l'adresse de l'étape 4 | obligatoire pour une appli enfants |
| Accès à l'appli | tout est accessible sans identifiants | pas de compte |
| Annonces | non | aucune publicité |
| Classification du contenu | questionnaire : catégorie Éducation ; pas de violence, de peur, de sexualité, de langage grossier, de jeux d'argent ; pas d'échange entre utilisateurs ; pas de partage de position | contenu vérifié (histoires sans violence, ADR-021) |
| Public cible | « 5 ans et moins » et « 6 à 8 ans » | l'appli vise les 3-8 ans → règles « Familles » |
| Attire les enfants involontairement | sans objet | elle les vise |
| Sécurité des données | « Aucune donnée collectée », « Aucune donnée partagée » | rien ne sort de l'appareil (vérifié par le robot : aucune requête réseau) |
| Identifiant publicitaire | non | l'appli ne demande pas AD_ID |
| Applis d'actualités, santé, finance, État | non | |
| Statut de professionnel (DSA, Union européenne) | à déclarer selon ta situation ; appli gratuite d'un particulier = « non professionnel » | à confirmer dans la console |

Règles « Familles » respectées : contenu adapté aux enfants, pas de publicité, pas de SDK tiers de mesure, pas de lien sortant dans l'espace enfant, espace parent derrière une question, politique de confidentialité exacte.

## 4. RGPD
- L'édition publique ne traite aucune donnée personnelle hors de l'appareil : l'éditeur n'est pas « responsable de traitement » pour les données des familles (il n'y a pas accès). Pas de registre, pas de consentement, pas de bandeau à prévoir.
- Les seules données personnelles sont saisies par le parent (prénom, photos de famille) et restent sur son téléphone ; il peut tout effacer (espace parent).
- **Tout change dès qu'une donnée sort du téléphone** (partage entre appareils, statistiques, comptes, envoi d'un bilan par e-mail) : il faudrait alors une base légale, le consentement vérifiable du parent, un hébergement en Europe, une politique réécrite, la rubrique « Sécurité des données » refaite, et un moyen de demander la suppression. Ne rebranche PAS le partage dans l'édition publique sans ce travail.

## 5. Référencement de la fiche (ASO)
- Les mots cherchés par les parents sont dans le titre et les descriptions : anglais, enfants, 3-8 ans, maternelle, jeux, histoires, chansons, sans publicité.
- Les captures comptent plus que le texte : la première doit montrer un enfant qui joue (carte ou jeu), pas un menu.
- Les avis : demande aux 12 testeurs un avis honnête à la sortie.
- Fiche en français d'abord ; la fiche anglaise précise que les consignes sont en français.

## 6. Points de contenu à trancher avant la sortie publique
- *Pierre Lapin* et *Benjamin Lapin* : RETIRÉS (décisions de Mario, 26/12/2026).
- Chansons de Noël aux paroles chrétiennes : GARDÉES (décision de Mario, 26/12/2026).
- Le nom « My Little English World » : vérifie sur Google Play et à l'INPI qu'aucune appli ou marque ne le porte déjà.


## Mise à jour du 26/12/2026 (ADR-031 à ADR-037) : ce qui change pour la fiche Google Play

- **Permission micro** (`RECORD_AUDIO`) : nouvelle. Dans la console, rubrique « Sécurité des données » : *Audio → Enregistrements vocaux* : **non collecté, non partagé** (traité sur l'appareil, de façon éphémère, pour que l'enfant s'écoute). La politique de confidentialité (`store/politique-de-confidentialite.html`, datée du 26/12/2026) le dit ; remets-la en ligne.
- **Contenus** : les contes de 1900 sont retirés ; 15 histoires écrites pour l'appli ; voix anglaise de synthèse embarquée (Piper, voix ARU, CC BY 4.0 : créditée dans l'appli, rien à déclarer de plus).
- **Textes de la fiche** (`store/fiche-google-play.md`) : mis à jour (4 niveaux, 396 mots et phrases, 10 jeux, 15 histoires, espagnol).
- **Captures d'écran** (`store/captures/`) : refaites le 27/12/2026 (10 images ; Google Play en accepte 8 par type d'appareil : choisis-en 8).
- **Public visé** : l'appli couvre maintenant 3 à 8 ans (lire et écrire) : coche les tranches « 5 ans et moins » et « 6-8 ans ».

## My English World (9-15 ans) : la deuxième appli à publier (28/12/2026, ADR-039)

Pour Google, c'est une appli à part : une deuxième fiche dans la même Play Console, avec son propre identifiant.
- **Fichier `.aab`** : Actions → « Google Play (AAB) — My English World » → Run workflow (`play-grands.yml`). Identifiant `com.mariosouvily.myenglishworld`. Mêmes secrets de signature que l'appli des petits.
- **Fiche** : `store/my-english-world/fiche-google-play.md` (français et anglais), `icone-512.png`, `banniere-1024x500.png`, 8 captures dans `captures/` (refaites par `node scripts/store/captures-grands.mjs`).
- **Politique de confidentialité** : `store/my-english-world/politique-de-confidentialite.html`, à héberger à une adresse publique ; remplace `ADRESSE_DE_CONTACT` par ton adresse de contact, comme pour l'appli des petits.
- **Public cible** : 9-12 ans et 13-15 ans. **Sécurité des données** : rien de collecté, rien de partagé ; micro traité sur l'appareil.
- **[Mario] À faire toi-même** : vérifier que le nom est libre (base des marques de l'INPI, recherche dans Google Play), créer l'appli dans la Play Console, y déposer le `.aab` signé, puis le test fermé (12 testeurs pendant 14 jours), comme pour l'appli des petits.
