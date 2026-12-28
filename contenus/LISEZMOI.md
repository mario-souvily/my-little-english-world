# Contenus pédagogiques

- `vocabulaire-decouverte.json` : niveau 1 « Mes premiers mots », 304 mots en 31 îles, dans l'ordre où on les apprend (saluer, couleurs, chiffres, formes, alphabet, famille, animaux, corps, jours…).
- `niveau-2-phrases.json` : niveau 2 « Mes petites phrases », 62 groupes de mots et phrases en 8 îles.
- `iles-de-saison.json` : 4 îles bonus (Halloween, Noël, Pâques, plage), toujours ouvertes.
- Chaque mot : `en`, `fr`, `es` (espagnol), et `image` pour les mots ajoutés depuis le 26/12/2026 (voir `src/contenus/images.ts`).
- Les niveaux 3 (dialogues) et 4 (lire et écrire) sont dans `src/contenus/dialogues.ts` et `src/contenus/parcours.ts`.
- Ces fichiers sont la SOURCE des contenus : un script d'import (phase 4) les met en base. Ne mets jamais de mots en dur dans les composants.
- Pour ajouter un mot : ajoute-le dans la bonne catégorie, à la place où il doit être appris (du plus simple au plus difficile).
- Images et sons de chaque mot : générés plus tard (voix Piper, dessins de l'appli), rangés par clé anglaise.

## My English World (9-15 ans)
Le contenu de la deuxième appli n'est pas dans ce dossier : il est dans `src/grands/palier2.ts` … `palier6.ts` (ADR-039),
écrit à la main, ligne par ligne (`anglais|français|espagnol`), avec les fonctions de `src/grands/fabrique.ts`. Le palier 1 est fabriqué automatiquement à partir des contenus de ce dossier
(mots de niveau 1) et des dialogues, de la grammaire et des histoires de l'appli des petits.
Après toute modification : `npx tsx tests/grands.test.ts`, puis les voix (`scripts/voix`, voir l'en-tête de `generer_voix.py`),
puis `npx tsx scripts/voix/liste-grands.ts`.
