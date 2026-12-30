# Monade

Application mobile open source d'analyse visuelle, conçue pour être forkée.

- But, périmètre et stack : `docs/PRODUCT.md`. N'ajoute rien qui soit hors périmètre sans accord.
- Branches, commits et versions : `CONTRIBUTING.md`. Code et commits en anglais, documentation en français.
- Avant de déclarer un travail terminé, lance `scripts/check.sh` et montre le résultat.
- Les images analysées ne sont ni enregistrées ni journalisées par le serveur.
- Les tests utilisent un modèle simulé, jamais un vrai modèle.
- Le socle ne contient rien de propre aux plantes : tout va dans `domains/plants/`.

Quand tu ajoutes une dépendance sensible, un service externe, une base de données ou un déploiement, relis docs/SECURITY.md et propose-moi les règles à changer. Ne les modifie jamais toi-même.
