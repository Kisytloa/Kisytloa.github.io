# Grimoire Aion 2

Site de **Kisytloa** (Discord : Kiss_loa) qui réunit les guides de tous les raids d'Aion 2 :
mécaniques de chaque boss, paliers de PV, déroulé d'un combat, quiz et liens vers le guide complet de chaque raid.

## Organisation

```
index.html          la page (aucun raid n'y est écrit en dur)
data/raids.json     la liste des raids, leurs boss et leurs combats
data/<raid>.json    les fiches (attaques, mécaniques) et les questions du quiz d'un raid
data/glossaire.json les termes du glossaire et le vocabulaire
data/en/            la version anglaise des mêmes fichiers (même structure)
img/                les images, dont og.jpg (aperçu des liens) et les icônes
favicon.ico         l'icône de l'onglet
```

## Ajouter un nouveau raid

1. **Images** : déposez les vignettes et schémas dans `img/`, avec un préfixe propre au raid (par exemple `x-…webp`), plus une image de couverture.
2. **Fiches** : créez `data/<raid>.json` sur le modèle de `data/corroded.json` :
   - `fiches` : une entrée par attaque, chacune avec un `id` unique (`<boss>-<nom>`, sert au lien direct `#fiche-<id>`) (`"kind": "atk"`) ou mécanique (`"kind": "mech"`, avec `"hp": "~50 %"` pour placer le palier) ;
   - `quiz` : quelques questions, la bonne réponse toujours en premier dans `opts` (l'ordre est mélangé à l'affichage).
3. **Raid** : ajoutez une entrée dans `data/raids.json` → `raids` (nom, couleur, lien vers le guide complet, couverture, boss, combats).
   Pour un combat en plusieurs phases, indiquez `"split": 50` et la liste des boss de chaque phase.
4. **Prochain raid** : modifiez ou supprimez le bloc `upcoming` de `data/raids.json` (et de `data/en/raids.json`).
5. **Version anglaise** (facultatif) : copiez l'entrée du raid dans `data/en/raids.json` et le fichier du raid dans `data/en/`, puis traduisez les textes sans toucher aux `id`, `boss`, `img`, `sim`, `anchor`.
   Tant qu'une traduction manque, la version anglaise affiche le texte français : rien ne casse.

Le raid obtient automatiquement sa propre page avec quatre onglets (Boss et paliers, Fiches, Combat, Quiz), son entrée dans le menu déroulant « Raids », son portail sur l'accueil et sa place dans la page Mécaniques.

## Glossaire

`data/glossaire.json` → `terms` : un terme par mécanique récurrente (`name`, `def`, conseils dans `how`).
Les fiches liées viennent de `ids` (liste d'identifiants de fiches) et, en français, de `match` (expression cherchée dans le texte des fiches) :
les fiches d'un nouveau raid qui parlent de « Draupnir » apparaissent donc seules sous ce terme. Pour la version anglaise, ajoutez leurs `id` à `ids` dans `data/en/glossaire.json`.
`vocab` : les mots de base (CàC, AoE, wipe…).

## Mes fiches, 2e écran, partage

- **Mes fiches** : l'étoile d'une fiche l'ajoute à « Mes fiches » (gardé dans le navigateur du joueur, clé `grimoire-favs`). Elles apparaissent sur l'accueil, dans un filtre de la page Mécaniques et en tête de la recherche `Ctrl K`.
- **Mode 2e écran** : `#ecran-<boss>` (bouton sur chaque boss de l'onglet Boss et paliers). Les mécaniques dans l'ordre des PV, en gros, avec plein écran et écran maintenu allumé.
- **Partager son score** à la fin du quiz, et **Signaler une erreur** en bas de chaque fiche (copie un message prêt à envoyer en MP).

## Révision express, définitions, nouveautés

- **Révision express** : second mode de l'onglet Quiz. 10 fiches du raid au hasard, on retourne la carte et on se note (Espace, → et ←). Les fiches « à revoir » peuvent être ajoutées à Mes fiches.
- **Définitions au survol** : dans les fiches, les mots listés en `kw` dans `data/glossaire.json` (termes) et en 3e colonne de `vocab` sont soulignés en pointillé ; survol ou toucher = définition et lien vers le glossaire. Un mot n'est marqué qu'une fois par fiche.
- **Quoi de neuf** : `data/nouveautes.json` (et `data/en/nouveautes.json`), le plus récent en premier. `link` : un hash du site (`raid-ludra`, `glossaire`…) ou une adresse complète.

## Rôle, fiches lues, clips au ralenti

- **Mon rôle** (Tank, Soin, CàC, Distance) : champ `roles` de chaque fiche (`["tank","soin","cac","dist"]`, vide si la fiche concerne tout le monde). Dans l'onglet Fiches d'un raid, les fiches du rôle choisi passent en premier ; dans la fiche, les phrases qui parlent de ce rôle sont surlignées. Filtre « Seulement mon rôle » sur la page Mécaniques. Choix gardé dans le navigateur (`grimoire-role`).
- **Fiches lues** : une fiche ouverte est marquée « Lue » (`grimoire-lus`). Barre de progression dans l'onglet Fiches (avec « Remettre à zéro »), compteur sur l'accueil, filtre « Pas encore lues » sur la page Mécaniques.
- **Clips** : champ `clips` de chaque fiche, chemins relatifs au guide du raid (`media/….mp4`, lus depuis `site` dans `data/raids.json`). Bouton « Voir le clip » sur l'image de la fiche, vitesse ×0,25 / ×0,5 / ×1 (gardée en mémoire), plusieurs clips possibles. Un fichier qui commence par `vid-` est crédité « vidéo Iruminati », les autres « clip guidemmo.com ».

## Entraînement au Zikel

Onglet « Entraînement Zikel » du raid Ludra (`#raid-ludra-zikel`), code dans `zikel.js`. Arène 3D (three.js r128 chargé depuis cdnjs à l'ouverture de l'onglet) avec mini-carte, ou vue du dessus seule. Timings et placements repris de l'entraîneur coréen de la chaîne YouTube 굳손 : 4 étapes (bande orange, explosion de la bande, explosion extérieure, 10 lasers depuis le bas, la gauche, la droite puis le haut), cercle sous les pieds en Difficile. Barre de vie : un laser tue sur le coup, la bande ou l'explosion extérieure coûtent 50 % des PV, le cercle 35 % (valeurs dans `DMG`). ZQSD/WASD relatifs à la caméra, clic au sol, Maj pour le dash de 5 m, glisser pour tourner la caméra. Statistiques gardées dans le navigateur (`grimoire-zk-*`). Si la 3D ne peut pas s'afficher, la vue du dessus prend le relais.

## Compteur de visites

GoatCounter (gratuit, sans cookies), actif uniquement sur kisytloa.github.io. Tableau de bord : https://kisytloa.goatcounter.com
Chaque page est comptée à part (`/raid-ludra`, `/fiche-ketu-draupnir`, `/glossaire`…), et la version anglaise sous `/en/…`.

## Langue, recherche, aperçus

- **FR / EN** : bouton dans l'en-tête. Le choix est mémorisé ; un lien avec `?lang=en` ouvre directement la version anglaise. Sans choix, la langue suit celle du navigateur.
- **Recherche rapide** : `Ctrl K` (ou `⌘ K`, ou `/`) cherche dans les raids, les boss, les onglets et toutes les fiches, sans tenir compte des accents.
- **Aperçus Discord et réseaux** : balises `og:` et `twitter:` dans `<head>`, image `img/og.jpg` (1200 × 630). Discord garde l'aperçu en cache : après un changement, il peut falloir quelques heures.

## Pages

`#accueil`, `#mecaniques`, `#glossaire` (ou `#glossaire-<terme>`), `#fiche-<id>` pour ouvrir une fiche directement, `#ecran-<boss>` pour le mode 2e écran, et pour chaque raid `#raid-<id>`, `#raid-<id>-fiches`, `#raid-<id>-combat`, `#raid-<id>-quiz`.

## Crédits

Mécaniques, images et schémas : guides d'Iruminati sur guidemmo.com, reformulés. Guide fan non officiel ; Aion 2 et ses personnages appartiennent à leurs ayants droit.
