# Monade : sécurité

Ce document décrit ce que le projet protège, contre quelles menaces, et les risques acceptés. Il couvre la situation actuelle : un seul utilisateur, un modèle local et aucun accès depuis Internet.

## 1. Pire scénario

Le dépôt est public. Un secret, une photo personnelle ou un document interne commité par erreur y est immédiatement exposé. Sa suppression ne garantit pas sa disparition, car il a pu être copié ou forké.

## 2. Éléments à protéger

| Élément | Règle |
|---|---|
| Secrets : clés d'accès, jetons, mots de passe | Stockés dans `.env`, exclu de Git. Jamais transmis à l'application ni inscrits dans les journaux |
| Images analysées | Traitées en mémoire, jamais conservées par le serveur ni inscrites dans les journaux |
| Historique des résultats | Stocké uniquement sur le téléphone |
| Documents internes des organisations | Domaine stocké hors du dépôt lorsqu'il n'est pas destiné à être public |
| Travail non commité et historique Git | Aucune commande destructrice sans action du mainteneur |

## 3. Menaces

| Origine | Exemple | Mesure |
|---|---|---|
| Erreur humaine ou d'un assistant IA | Secret commité, push forcé, travail effacé | `.gitignore`, règles deny, pull requests |
| Dépendance compromise | Paquet malveillant installé | Dépendances limitées, versions verrouillées |
| Contenu d'une image | Texte photographié contenant des instructions pour le modèle | Réponse du modèle affichée comme du texte, jamais exécutée |
| Personne extérieure | Utilisation du serveur par un inconnu | Accès limité au réseau privé Tailscale |

Les attaques ciblées contre le Mac, le téléphone ou les comptes du mainteneur sont hors du périmètre de ce document.

## 4. Règles d'utilisation

- Les photos de test ne montrent que des plantes et des objets, jamais de personnes ni de documents.
- L'application signale à l'utilisateur tout envoi d'image à un modèle distant.
- Aucun accès n'est ouvert à une autre personne sans code d'accès ni limitation du nombre de requêtes.

## 5. Risques acceptés

| Risque accepté | Raison | Limite |
|---|---|---|
| Application sans code d'accès | Un seul utilisateur, sur un réseau privé | Avant tout accès par une autre personne |
| Application indisponible lorsque le Mac est éteint | Usage de développement | Avant tout engagement de disponibilité |
| Réponses parfois erronées | Limite inhérente au modèle, résultats indicatifs | Qualité mesurée en version 0.2.0 |
| Images envoyées à une offre gratuite, qui peut les conserver ou les réutiliser | Tests du mainteneur en version 0.2.0 uniquement | Dès qu'une autre personne utilise l'application |

## 6. Règles en vigueur

Le fichier `.claude/settings.json` interdit à l'assistant IA les actions irréversibles déjà identifiées : accès aux secrets, effacement de travail non commité, push forcé et publication. Ces règles préviennent les erreurs courantes, mais ne constituent pas une barrière de sécurité : une commande formulée autrement peut y échapper.

## 7. Règles à venir

Chaque événement ci-dessous impose de relire ce document. Les règles sont proposées au mainteneur, qui décide seul de leur adoption.

| Événement | Règle à envisager |
|---|---|
| Ajout d'un modèle distant | Interdire l'envoi d'images de `eval/` contenant des personnes ou des documents ; plafonner les dépenses chez le fournisseur |
| Accès ouvert à une autre personne | Exiger un code d'accès et une limitation des requêtes ; retirer l'offre gratuite des risques acceptés |
| Démonstration publique ou déploiement | Interdire les commandes de déploiement à l'assistant ; imposer une revue de sécurité préalable |
| Ajout d'une base de données | Interdire la suppression de données et les migrations destructrices hors environnement de test |
| Conservation d'images par le serveur | Définir une durée de conservation et une procédure de suppression ; interdire la lecture du dossier par l'assistant |
| Publication d'un paquet ou d'une image Docker | Interdire `npm publish`, `uv publish` et `docker push` |
| Ajout d'une dépendance sensible (authentification, chiffrement, traitement d'images) | Exiger une validation du mainteneur et une version verrouillée |
| Ajout de secrets dans la CI | Interdire leur modification par l'assistant et leur accès depuis les pull requests issues de forks |
| Domaine contenant des documents internes | Interdire la lecture et l'ajout à Git du dossier concerné |
| Première contribution externe | Exiger l'approbation du mainteneur avant l'exécution de la CI |

## 8. Signaler une vulnérabilité

Une vulnérabilité ne doit pas être décrite dans une issue publique. Le canal de signalement privé sera défini avant la version 1.0.0.
