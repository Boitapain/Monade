---
name: verify
description: Vérifie qu'un changement de Monade fonctionne réellement, par les contrôles automatiques puis dans l'application lancée. À utiliser avant de déclarer un travail terminé.
---

# Vérifier un changement

1. Lancer `scripts/check.sh`. En cas d'échec, corriger la cause : ne jamais désactiver un contrôle.
2. Si le changement ne concerne que la documentation, s'arrêter là.
3. Lancer l'application avec la configuration `monade` de `.claude/launch.json`, ou avec `scripts/start.sh`.
4. Vérifier le parcours à une largeur de téléphone (390 × 844) :
   - la caméra démarre, ou l'écran « Caméra indisponible » propose de choisir une photo ;
   - un appui, ou une photo choisie, affiche un résultat ;
   - un résultat fictif porte la mention « Démonstration » ;
   - la fermeture du résultat relance la caméra.
5. Vérifier que l'image n'est ni écrite sur le disque ni présente dans les journaux du serveur.
6. Arrêter ce qui a été lancé.

Dans le compte rendu, distinguer ce qui a été observé de ce qui ne l'a pas été. La caméra d'un vrai téléphone ne peut être vérifiée que par le mainteneur : le lui demander lorsque le changement la concerne.
