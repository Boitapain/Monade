# Monade : document de cadrage

Ce document fixe l'objectif, le périmètre et les choix techniques de Monade. Il fait référence : toute décision qui s'en écarte doit d'abord y être inscrite. Les exigences de sécurité figurent dans [SECURITY.md](SECURITY.md).

## 1. Vision

Monade est une application mobile open source d'analyse visuelle. L'utilisateur vise un sujet avec la caméra de son téléphone et déclenche l'analyse d'un appui. L'image est traitée par le modèle d'IA que l'organisation a choisi, puis le résultat s'affiche à l'écran.

L'application est fonctionnelle dès qu'un modèle y est raccordé. Elle est conçue pour être forkée : chaque organisation peut en adapter l'interface et les fonctionnalités.

**Ambition :** fournir aux entreprises et aux organisations un socle applicatif open source, autonome et extensible, sur lequel concevoir leurs propres solutions d'analyse visuelle, quel que soit leur secteur d'activité.

## 2. Publics cibles

| Public | Besoin | Engagement de Monade |
|---|---|---|
| **Intégrateur** : profil technique qui forke et déploie l'application | Adapter Monade à son domaine | Installation rapide, configuration sans code, mises à jour simples à intégrer |
| **Utilisateur final** : toute personne qui utilise l'application | Obtenir une réponse claire et fiable | Interface simple, sources affichées, incertitude signalée |

## 3. Critères de réussite

1. **Prise en main :** un développeur extérieur au projet forke Monade, l'adapte à son domaine et obtient un résultat sur son téléphone en moins d'une heure, sans assistance ni modification du code.
2. **Maintenabilité :** un fork dont seule la configuration a été modifiée intègre une nouvelle version de Monade sans conflit.

Ces deux critères sont vérifiés en conditions réelles avant la publication de la version 1.0.0.

## 4. Périmètre de la version 1.0.0

| Inclus | Exclu |
|---|---|
| Application web installable, avec caméra en direct et analyse à la demande | Lunettes connectées, analyse vidéo en continu |
| Serveur et configuration par domaine | Interface d'administration, comptes utilisateurs |
| Personnalisation du nom, du logo et des couleurs | Hébergement fourni par Monade, démonstration publique en ligne |
| Raccordement à un modèle de vision existant et interchangeable | Fine-tuning |
| Réponses fondées sur des fiches de référence, avec citation des sources | Recherche vectorielle dans de grands volumes documentaires |
| Évaluation de la qualité sur des photos étiquetées | |
| Un domaine de démonstration : les plantes d'intérieur | Autres domaines |

Les résultats du domaine de démonstration sont fournis à titre indicatif et ne constituent pas un diagnostic.

## 5. Fonctionnement

### 5.1 Parcours utilisateur

L'application s'ouvre sur la caméra, en plein écran.

1. **Cadrage :** l'image s'affiche en direct, avec un seul bouton principal.
2. **Déclenchement :** l'image se fige et l'application indique que l'analyse est en cours.
3. **Résultat :** un panneau superposé à l'image présente le sujet identifié, la réponse et sa source. Un avertissement s'affiche si le résultat est incertain.
4. **Reprise :** la fermeture du panneau réactive la caméra.

Règles associées :

- Seule l'image capturée au déclenchement est transmise. Le flux de la caméra ne quitte pas l'appareil.
- La question posée au modèle est définie dans la configuration du domaine. L'utilisateur n'a rien à saisir.
- Si la caméra est indisponible ou refusée, l'utilisateur peut sélectionner une photo existante.
- Sans modèle raccordé, l'application fonctionne en mode démonstration et le signale explicitement.

### 5.2 Traitement d'une analyse

Un **domaine** est un dossier qui regroupe une configuration et des **fiches de référence**, c'est-à-dire les documents sur lesquels s'appuient les réponses.

```text
Application mobile
   │  image
   ▼
Serveur Monade  ◄──  domaine (configuration et fiches)
   │  1. identification du sujet
   │  2. recherche de la fiche correspondante
   │  3. rédaction d'une réponse fondée sur la fiche
   ▼
Modèle de vision (local ou distant)
```

Le serveur appelle le modèle aux étapes 1 et 3. Si le sujet n'est pas identifié, ou si aucune fiche ne lui correspond, l'application l'indique et ne produit pas de réponse.

### 5.3 Adaptation par fork

| Élément à adapter | Emplacement | Modification du code |
|---|---|---|
| Domaine, consignes, fiches | Nouveau dossier dans `domains/` | Non |
| Modèle, adresse, clé d'accès | Fichier `.env` | Non |
| Nom, logo, couleurs | Configuration du domaine | Non |
| Interface | `apps/web/` | Oui, limitée à l'application |
| Fonctionnalités | Code du fork | Oui |

Toute modification du code peut entraîner des conflits lors des mises à jour. Les principes suivants visent à les limiter :

- **Socle restreint :** une fonctionnalité n'est intégrée à Monade que si elle répond au besoin de la majorité des forks.
- **Modularité :** la capture, l'identification, la recherche, la réponse et l'affichage sont des étapes remplaçables séparément.
- **Ajout plutôt que modification :** un fork crée son propre domaine à côté de l'exemple fourni.
- **Exemple indépendant :** le domaine de démonstration peut être supprimé sans affecter l'application.

**Confidentialité :** sur GitHub, le fork d'un dépôt public est lui-même public. Un domaine contenant des documents internes peut donc être stocké hors du dépôt, à un emplacement défini dans `.env`.

### 5.4 Choix de l'approche : RAG avant fine-tuning

| | RAG | Fine-tuning |
|---|---|---|
| Principe | Fournir au modèle la fiche pertinente au moment de la réponse | Réentraîner partiellement le modèle sur des exemples étiquetés |
| Apport principal | Des connaissances vérifiables | Une meilleure reconnaissance visuelle |
| Correction d'une erreur | Mise à jour d'une fiche | Nouvel entraînement |
| Prérequis | Des documents fiables | Un jeu de données étiqueté et un GPU |

Le RAG est retenu pour la version 1.0.0, car il est plus simple à adapter, à corriger et à vérifier. Il présente une limite : une identification erronée conduit à une fiche erronée. La qualité de l'identification est donc mesurée en priorité, et c'est sur elle que portera l'étude du fine-tuning en version 1.1.0.

## 6. Architecture technique

### 6.1 Technologies

| Composant | Choix | Justification |
|---|---|---|
| Application | TypeScript, React, Vite (PWA) | Un seul code pour Android et iOS, installation par simple lien |
| Serveur | Python, FastAPI | Langage commun avec l'évaluation et le futur fine-tuning |
| Modèle | API compatible avec le format OpenAI | Changement de modèle ou d'hébergeur par configuration |
| Domaines | YAML et Markdown | Modification possible sans compétence en développement |
| Historique | Stockage local sur le téléphone | Ni compte utilisateur ni base de données |
| Déploiement | Docker Compose | Installation identique sur tous les environnements |

### 6.2 Organisation du dépôt

```text
monade/
├─ apps/web/         # application mobile (PWA)
├─ server/           # API et recherche de fiches
├─ domains/plants/   # domaine de démonstration
├─ eval/             # évaluation de la qualité
└─ docs/             # documentation
```

### 6.3 Principe de conception

Le code du socle reste indépendant du domaine de démonstration.

### 6.4 Environnement initial

L'application, le serveur et le modèle fonctionnent sur un Mac M1 doté de 8 Go de mémoire. Le mainteneur en est le seul utilisateur.

- **Accès :** réseau privé Tailscale, qui fournit le HTTPS nécessaire à la caméra. L'application n'est pas exposée sur Internet.
- **Modèle :** Qwen3-VL 2B avec Ollama, sur des images réduites à 768 px. Le temps de réponse observé est d'environ 8 secondes, contre 17 secondes pour la version 4B. Leur qualité sera comparée en version 0.2.0.
- **Modèle distant :** introduit en version 0.2.0, à des fins de comparaison.

## 7. Feuille de route

Chaque version est publiée avant le début de la suivante.

### Version 0.1.0 : chaîne complète

- [ ] Structure du dépôt et contrôles automatiques
- [ ] Caméra en direct, déclenchement et affichage du résultat
- [ ] Sélection d'une photo existante si la caméra est indisponible
- [ ] Mode démonstration, puis raccordement au modèle local
- [ ] Accès HTTPS privé depuis un téléphone, avec Tailscale

**Critère de validation :** l'analyse d'une plante aboutit à une réponse du modèle sur un iPhone. Android n'est pas testé dans cette version, faute d'appareil disponible.

### Version 0.2.0 : domaine et évaluation

- [ ] Format de configuration d'un domaine, avec validation automatique
- [ ] Prise en charge d'un domaine stocké hors du dépôt
- [ ] 5 fiches de plantes, avec leurs sources
- [ ] Identification, recherche de la fiche et réponse sourcée
- [ ] Gestion des sujets non reconnus et des résultats incertains
- [ ] 50 photos réelles étiquetées, incluant des plantes sans fiche
- [ ] Script comparant le modèle seul et le modèle assisté par les fiches
- [ ] Comparaison du modèle local avec un modèle distant

**Critère de validation :** une commande unique produit le comparatif, et l'objectif de qualité de la version 1.0.0 est fixé à partir des résultats.

### Version 1.0.0 : diffusion

- [ ] Application installable, historique local et messages d'erreur explicites
- [ ] Personnalisation du nom, du logo et des couleurs par configuration
- [ ] Installation avec Docker Compose
- [ ] Documentation des étapes remplaçables, avec un exemple
- [ ] Suppression du domaine de démonstration possible sans effet sur l'application
- [ ] Guide d'adaptation par fork, en français et en anglais
- [ ] Test de mise à jour d'un fork
- [ ] Licence, journal des modifications et vidéo de démonstration

**Critère de validation :** l'objectif de qualité est atteint et les deux critères de réussite de la section 3 sont vérifiés.

### Version 1.1.0 : étude du fine-tuning

- [ ] Sélection d'un modèle et d'un jeu de données dont les licences sont compatibles
- [ ] Définition préalable d'un budget de calcul
- [ ] Fine-tuning du modèle sur l'identification
- [ ] Comparaison sur les 50 photos d'évaluation, exclues de l'entraînement
- [ ] Publication de la méthode et des résultats

**Critère de validation :** le gain, ou l'absence de gain, est mesuré et documenté.

### Évolution envisagée : lunettes connectées

Les lunettes feraient l'objet d'une application native distincte, raccordée au même serveur. Le matériel sera choisi au lancement de cette phase.

## 8. Risques et mesures

Les risques de sécurité sont traités dans [SECURITY.md](SECURITY.md).

| Risque | Mesure prévue |
|---|---|
| Réponse erronée présentée comme certaine | Évaluation sur des photos réelles, affichage des sources, signalement de l'incertitude |
| Comportement instable de la caméra sur iOS | Tests sur iPhone dès la version 0.1.0, dans le navigateur et en application installée |
| Consommation excessive de la batterie | Arrêt de la caméra en arrière-plan et pendant l'affichage d'un résultat |
| Forks difficiles à mettre à jour | Personnalisation par configuration, ruptures de compatibilité limitées et documentées |
| Modèle local trop lent ou insuffisant | Version 4B si la qualité prime, puis modèle distant par simple changement de configuration |
| Licence de données incompatible | Vérification avant usage, aucune redistribution par défaut |
| Élargissement non maîtrisé du périmètre | Enregistrement des nouvelles demandes sous forme d'issues, hors de la version en cours |

## 9. Décisions en attente

| Décision | Échéance |
|---|---|
| Fournisseur du modèle distant de comparaison | Début de la version 0.2.0 |
| Budget alloué au modèle distant | Avant toute offre payante |
| Objectif de qualité de la version 1.0.0 | Fin de la version 0.2.0 |
