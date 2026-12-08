# Meural / Aura / Nixplay

Cadres photo connectés : pilotez vos cadres Meural depuis Gladys.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **Meural / Aura / Nixplay** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

Ouvrez l'onglet **Configuration**, saisissez l'e-mail et le mot de passe de votre compte Meural, puis enregistrez. Le bouton **Tester la connexion** les vérifie et compte vos cadres. L'intervalle de rafraîchissement (60 s à 1 h, 5 min par défaut) règle la fréquence de lecture du cloud.

Seuls les cadres **Meural** sont pris en charge pour l'instant. Les cadres Aura et Nixplay ne le sont pas encore. L'intégration passe par le cloud : elle exige une connexion Internet et n'envoie vos identifiants qu'au service Meural. Tous les pays sont concernés.

## Utilisation

Chaque cadre de votre compte devient un appareil avec un interrupteur **Écran** (actif = allumé, inactif = en veille). Ouvrez l'onglet Découverte pour les ajouter.

## Scènes et tableaux de bord

- **Déclencheur** _Affichage d'un cadre modifié_ : se déclenche quand un cadre s'allume ou se met en veille. Filtrez par cadre et par nouvel état ; `state` et `name` sont disponibles comme variables.
- **Action** _Allumer ou mettre un cadre en veille_ : allume ou éteint l'écran. Sortie : `state`.
- **Action** _Actualiser les cadres_ : lit le cloud maintenant. Sorties : `frames` (trouvés) et `awake`.
- **Widget** _Cadres photo_ : l'état de chaque cadre et un bouton d'actualisation.

## Aide

Une question ou un problème ? Posez-la sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-meural-aura-nixplay/issues).
