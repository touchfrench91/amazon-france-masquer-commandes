# Masquer commandes Amazon France

Permet de masquer manuellement des commandes sur votre historique de commandes Amazon.fr, sans les supprimer ni les annuler.

## Fonctionnalités

- Bouton discret (icône œil barré) sur chaque commande pour la masquer instantanément
- Panneau flottant listant les commandes masquées, avec possibilité de les réafficher individuellement
- Activation/désactivation du panneau depuis l'icône de l'extension (ou le menu Tampermonkey)
- Aucune donnée envoyée en dehors de votre navigateur (stockage local uniquement)

## Installation

Deux méthodes disponibles, au choix :

### Option 1 — Tampermonkey (recommandé)

1. Installez [Tampermonkey](https://www.tampermonkey.net/) sur votre navigateur
2. Ouvrez le fichier [`tampermonkey/amazon-masquer-commandes.user.js`](./tampermonkey/amazon-masquer-commandes.user.js)
3. Cliquez sur "Raw", Tampermonkey proposera l'installation automatiquement

### Option 2 — Extension Chrome en mode développeur

1. Téléchargez le dossier [`extension-chrome`](./extension-chrome) (ou la dernière [release](../../releases))
2. Ouvrez `chrome://extensions` dans Chrome
3. Activez le "Mode développeur" (en haut à droite)
4. Cliquez sur "Charger l'extension non empaquetée" et sélectionnez le dossier
5. Conservez le dossier au même emplacement pour que l'extension reste fonctionnelle

## Compatibilité

Fonctionne sur toutes les pages de commandes Amazon.fr, quel que soit le format d'URL utilisé par Amazon.

## Licence

MIT
