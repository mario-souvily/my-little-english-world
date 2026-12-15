# My Little English World

Appli d'apprentissage de l'anglais pour les enfants de Mario (4 ans et bientôt 6 ans), d'abord niveaux
Découverte (3-5 ans) et Construction (6-8 ans). Étude de conception : document « My Little English World —
Étude de conception (phase 1) ».

Une seule base de code, trois façons de l'ouvrir (ADR-001) :

| Où | Comment |
| --- | --- |
| Téléphone Android | APK construit par GitHub Actions, installé à la main (sans Play Store) |
| PC de la maison | la même appli dans Chrome, installée comme appli (PWA) |
| Clara | plaque « Anglais », appli en plein écran en mode enfant |

## État

Version de test 0.3 : page d'accueil provisoire pour vérifier la chaîne export statique → APK → téléphone.
Les écrans réels viennent après la phase 2 (identité visuelle et maquettes), validée par Mario.

## Installer l'APK sur le téléphone

1. Sur le téléphone, ouvre github.com/mario-souvily/my-little-english-world/releases (connecté à ton compte).
2. Télécharge le fichier `.apk` de la dernière « Version de test ».
3. Ouvre-le ; la première fois, autorise le navigateur à « installer des applis inconnues ».
4. Pour une mise à jour, refais la même chose : la nouvelle version s'installe par-dessus.

## Développer

- `npm install`, puis `npm run dev` : l'appli dans le navigateur.
- `npm run build` : export statique dans `out/`.
- APK sur ton PC (facultatif, Android Studio ou SDK Android + Java 21) : `npx cap sync android`, puis `cd android && ./gradlew assembleDebug`.
- Node 24 minimum (exigé par la CLI Capacitor 9).

## Documentation

- `docs/ADR.md` : décisions et alternatives rejetées.
- `docs/PIEGES.md` : pièges et zones sensibles.
- `AGENTS.md` : règles pour les agents de code (dont celles de Next.js 16).
