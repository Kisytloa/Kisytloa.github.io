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

## Placements (planificateur du raid lead)

Onglet « Placements » de chaque raid (`#raid-<id>-plan`). Les colonnes viennent du bloc `plan` du raid dans `data/raids.json` (et `data/en/raids.json`) :

```json
"plan": {"size": 10, "cols": [
  {"id": "klaw", "label": "Orbes Klawfly (losange)", "opts": ["1","2","3"], "lim": [1,1,1], "seq": true, "ref": "klaw-les-orbes"}
]}
```

`opts` : les choix ; `lim` : combien de joueurs au maximum par choix (avertissement au-delà) ; `seq` : ajoute le bouton « Numéroter dans l'ordre » ; `ref` : la fiche liée.
Sans bloc `plan`, l'onglet propose seulement pseudo, classe et note. Le plan est gardé dans le navigateur (`grimoire-plan-<raid>`) ; le lien partagé contient tout le plan (`#raid-<id>-plan~…`).
Ne changez pas l'ordre des `opts` d'un raid déjà utilisé : les plans enregistrés pointent vers leur position.

## Appli installable

`manifest.webmanifest` + `sw.js` : le site s'installe sur l'écran d'accueil (bouton « Installer l'appli » sur l'accueil quand le navigateur le propose) et reste lisible hors ligne avec la dernière version vue. Le service worker charge toujours le réseau d'abord, et ne touche pas aux guides `/LudraAion2/` et `/CorrodedAion2/`.

## Compteur de visites

GoatCounter (gratuit, sans cookies), actif uniquement sur kisytloa.github.io. Tableau de bord : https://kisytloa.goatcounter.com
Chaque page est comptée à part (`/raid-ludra`, `/fiche-ketu-draupnir`, `/glossaire`…), et la version anglaise sous `/en/…`.

## Langue, recherche, aperçus

- **FR / EN** : bouton dans l'en-tête. Le choix est mémorisé ; un lien avec `?lang=en` ouvre directement la version anglaise. Sans choix, la langue suit celle du navigateur.
- **Recherche rapide** : `Ctrl K` (ou `⌘ K`, ou `/`) cherche dans les raids, les boss, les onglets et toutes les fiches, sans tenir compte des accents.
- **Aperçus Discord et réseaux** : balises `og:` et `twitter:` dans `<head>`, image `img/og.jpg` (1200 × 630). Discord garde l'aperçu en cache : après un changement, il peut falloir quelques heures.

## Pages

`#accueil`, `#mecaniques`, `#glossaire` (ou `#glossaire-<terme>`), `#fiche-<id>` pour ouvrir une fiche directement, `#ecran-<boss>` pour le mode 2e écran, `#raid-<id>-plan` pour les placements, et pour chaque raid `#raid-<id>`, `#raid-<id>-fiches`, `#raid-<id>-combat`, `#raid-<id>-quiz`.

## Crédits

Mécaniques, images et schémas : guides d'Iruminati sur guidemmo.com, reformulés. Guide fan non officiel ; Aion 2 et ses personnages appartiennent à leurs ayants droit.
