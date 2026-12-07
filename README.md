# Warmtide

Jeu de survie voxel (HTML / CSS / JavaScript + Three.js). Chaque partie commence dans un bateau : suivez la boussole (en haut à droite) vers l'île suivante, ouvrez son coffre, évitez requins, méduses et rochers.

## Lancer le jeu

Aucune compilation : ouvrir `index.html` dans un navigateur récent (connexion requise pour charger Three.js et la police via CDN), ou :

```bash
python3 -m http.server 8000   # puis http://localhost:8000
```

## Commandes

| Touche | Action |
|---|---|
| ↑ / W / Z | Accélérer |
| ↓ / S | Freiner, marche arrière |
| ← → / A Q D | Barrer |
| Échap | Pause |

**Tactile** : joystick pixel en bas à gauche (repris de Copturbo) ; le bateau se dirige vers la direction poussée, l'amplitude du stick règle l'accélération. La barre de vie passe au centre de l'écran sur mobile.

## Principe

- **Coffres** : argent (conservé), puis au choix réparation, amélioration de la partie (PV max + vitesse), ou tâche secondaire (3 bouées à récupérer en 60 s pour un bonus).
- **Créatures** : requins (morsures) et méduses (dégâts + ralentissement). Elles se multiplient avec les îles visitées et contournent les îles et les rochers (elles ne les traversent pas).
- **Rochers** : blocs gris hauts ou pics rocheux, alignés sur les axes du monde ; obstacles solides (déjà visibles en arrière-plan du menu, ils restent en place quand on appuie sur Play) semés dans l'océan (de plus en plus nombreux avec les îles, parfois en petits groupes) ; une collision à vitesse notable inflige des dégâts, et un contact (choc ou frottement) avec une île ou un rocher projette des étincelles.
- **Sillage** : écume au centre derrière la poupe, deux lignes en V, vague d'étrave et embruns à haute vitesse ; l'écume épouse les vagues, grossit et s'estompe.
- **Specs par bateau** : vitesse, PV, stabilité (réduit la dérive due aux vagues, le roulis et 35 % des dégâts au maximum). Les améliorations ne s'appliquent qu'au bateau concerné.
- **Flotte** : 24 bateaux répartis en 5 raretés (Common, Uncommon, Rare, Epic, Legendary). La rareté fixe la couleur du contour des cases et des barres de specs, le budget de specs de base et le plafond d'amélioration (10 / 11 / 13 / 14 / 15 points).
- **Tâches** (icône presse-papiers du menu et de l'écran de pause, tracker en haut à gauche pendant la partie) : 3 tâches à la fois, de types différents, qui se comptent au sein d'une même partie. Types : atteindre N îles, gagner N pièces, récupérer N bouées, survivre N secondes, naviguer N secondes sans dégât. Deux tâches faciles (+60 pièces) et une difficile (+150). Une tâche terminée paie aussitôt et est remplacée par une nouvelle ; les tâches en cours sont sauvegardées. Les tâches finies sont rappelées sur l'écran de fin de partie.
- **Tutoriel** : bouton « ? » du menu, 4 diapos (commandes, mécaniques, bonus de début de partie, objectif) ; bouton « HOW TO PLAY » sous le menu.
- **Roulette** (500 pièces) : la taille d'un slot est sa probabilité. Un slot « gold » (60 / 120 / 250 pièces), un slot « bonus » (un boost au hasard) et un slot par rareté de bateau (un bateau non possédé de cette rareté), de tailles inégales : Common 11 %, Uncommon 8 %, Rare 5,5 %, Epic 3,5 %, Legendary 2 % (poids de base 38 gold / 32 bonus, voir `WT` dans `js/ui.js`). Quand tous les bateaux d'une rareté sont possédés, son slot disparaît et les autres se partagent sa place. Un boost s’arme sur l’écran qui suit « Play » : bouclier (3 coups), turbo (90 s), soin (60 s), chance (coffres ×2).
- **Score** : 100 points par île + les pièces gagnées pendant la partie (affiché dans le HUD et en fin de partie). Le **meilleur score** s'affiche sur l'écran principal.
- **Bonus de début de partie** : après « Play », un second écran (si vous avez des bonus en stock) permet d'en armer un avant de lancer la partie.
- Sauvegarde automatique dans le `localStorage` du navigateur.

## Structure

```
index.html · manifest.json · css/style.css · assets/
js/core.js       utilitaires, vagues, sauvegarde
js/data.js       bateaux, boosts, formules des specs
js/renderer.js   Three.js : caméra isométrique, soleil, ombres
js/geometry.js   voxels fusionnés en une géométrie (faces visibles)
js/particles.js  particules instanciées
js/models.js     bateaux, requin, méduse, rocher, coffre, îles
js/world.js      mer voxel (tuiles instanciées animées)
js/game.js       physique du bateau, îles, créatures, HUD (appelle tasks.js)
js/tasks.js      système de tâches (suivi, récompenses, tracker, popup)
js/ui.js         menu, garage, roulette, fin de partie
js/touch.js      joystick tactile (repris de Copturbo)
js/main.js       intro studio, boucle principale
```
