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
