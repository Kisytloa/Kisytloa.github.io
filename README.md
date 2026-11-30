# Grimoire Aion 2

Site de **Kisytloa** (Discord : Kiss_loa) qui réunit les guides de tous les raids d'Aion 2 :
mécaniques de chaque boss, paliers de PV, déroulé d'un combat, quiz et liens vers le guide complet de chaque raid.

## Organisation

```
index.html          la page (aucun raid n'y est écrit en dur)
data/raids.json     la liste des raids, leurs boss et leurs combats
data/<raid>.json    les fiches (attaques, mécaniques) et les questions du quiz d'un raid
data/en/            la version anglaise des mêmes fichiers (même structure)
img/                les images, dont og.jpg (aperçu des liens) et les icônes
favicon.ico         l'icône de l'onglet
```

## Ajouter un nouveau raid

1. **Images** : déposez les vignettes et schémas dans `img/`, avec un préfixe propre au raid (par exemple `x-…webp`), plus une image de couverture.
2. **Fiches** : créez `data/<raid>.json` sur le modèle de `data/corroded.json` :
   - `fiches` : une entrée par attaque (`"kind": "atk"`) ou mécanique (`"kind": "mech"`, avec `"hp": "~50 %"` pour placer le palier) ;
   - `quiz` : quelques questions, la bonne réponse toujours en premier dans `opts` (l'ordre est mélangé à l'affichage).
3. **Raid** : ajoutez une entrée dans `data/raids.json` → `raids` (nom, couleur, lien vers le guide complet, couverture, boss, combats).
   Pour un combat en plusieurs phases, indiquez `"split": 50` et la liste des boss de chaque phase.
4. **Prochain raid** : modifiez ou supprimez le bloc `upcoming` de `data/raids.json` (et de `data/en/raids.json`).
5. **Version anglaise** (facultatif) : copiez l'entrée du raid dans `data/en/raids.json` et le fichier du raid dans `data/en/`, puis traduisez les textes sans toucher aux `id`, `boss`, `img`, `sim`, `anchor`.
   Tant qu'une traduction manque, la version anglaise affiche le texte français : rien ne casse.

Le raid obtient automatiquement sa propre page avec quatre onglets (Boss et paliers, Fiches, Combat, Quiz), son entrée dans le menu déroulant « Raids », son portail sur l'accueil et sa place dans la page Mécaniques.

## Langue, recherche, aperçus

- **FR / EN** : bouton dans l'en-tête. Le choix est mémorisé ; un lien avec `?lang=en` ouvre directement la version anglaise. Sans choix, la langue suit celle du navigateur.
- **Recherche rapide** : `Ctrl K` (ou `⌘ K`, ou `/`) cherche dans les raids, les boss, les onglets et toutes les fiches, sans tenir compte des accents.
- **Aperçus Discord et réseaux** : balises `og:` et `twitter:` dans `<head>`, image `img/og.jpg` (1200 × 630). Discord garde l'aperçu en cache : après un changement, il peut falloir quelques heures.

## Pages

`#accueil`, `#mecaniques`, et pour chaque raid `#raid-<id>`, `#raid-<id>-fiches`, `#raid-<id>-combat`, `#raid-<id>-quiz`.

## Crédits

Mécaniques, images et schémas : guides d'Iruminati sur guidemmo.com, reformulés. Guide fan non officiel ; Aion 2 et ses personnages appartiennent à leurs ayants droit.
