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
