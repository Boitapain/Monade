# Monade

Application mobile open source d'analyse visuelle, conçue pour être adaptée à chaque domaine.

L'utilisateur vise un sujet avec la caméra de son téléphone et déclenche l'analyse d'un appui. L'image est traitée par le modèle d'IA que l'organisation a choisi, et la réponse s'appuie sur ses propres documents.

> **État du projet : cadrage.** Le développement n'a pas commencé et aucune version n'est disponible.

## Caractéristiques prévues

- **Application web installable :** compatible Android et iOS, distribuée par simple lien.
- **Modèle interchangeable :** hébergé localement ou à distance, raccordé par configuration.
- **Adaptation sans code :** un domaine se compose d'une configuration et de fiches de référence.
- **Réponses sourcées :** la source est affichée et les résultats incertains sont signalés.
- **Conception pour le fork :** les adaptations par configuration restent séparées du code, ce qui facilite les mises à jour.

Le domaine de démonstration portera sur les plantes d'intérieur.

## Fonctionnement

```text
image → identification du sujet → recherche de la fiche → réponse sourcée
```

## Documentation

| Document | Contenu |
|---|---|
| [Document de cadrage](docs/PRODUCT.md) | Vision, périmètre, architecture, feuille de route |
| [Sécurité](docs/SECURITY.md) | Éléments à protéger, menaces, risques acceptés |
| [Règles de contribution](CONTRIBUTING.md) | Branches, commits, versions, qualité |

## Licence

Le projet sera distribué sous licence Apache-2.0. Le fichier `LICENSE` sera ajouté avant la première version.
