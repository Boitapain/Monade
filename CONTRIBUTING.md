# Règles de contribution

Ces règles s'appliquent aux contributions apportées à Monade. Chaque fork reste libre de son organisation interne.

Le code, les commits et les pull requests sont rédigés en anglais. La documentation est rédigée en français, puis traduite en anglais.

## 1. Branches

| Branche | Rôle | Alimentée par |
|---|---|---|
| `main` | Versions publiées | `dev` à chaque version, `fix/*` en cas d'urgence |
| `dev` | Préparation de la prochaine version, toujours fonctionnelle | Branches de travail |
| `feat/*`, `fix/*`, `docs/*`, `chore/*` | Un sujet unique, de courte durée | Commits du contributeur |

```text
feat/camera-capture ──(squash)──► dev ──(merge commit)──► main ──► tag v0.1.0
```

- Toute branche de travail est créée depuis `dev` et y est intégrée par une pull request.
- L'intégration dans `dev` se fait par **squash**, afin d'obtenir un commit clair par sujet.
- L'intégration dans `main` se fait par **merge commit**, afin que les historiques de `dev` et de `main` ne divergent pas.
- Aucun push direct n'est autorisé sur `main` et `dev`, à l'exception de l'initialisation du dépôt.
- Les branches de travail sont poussées au minimum à la fin de chaque session.

### Correction urgente

1. Créer une branche `fix/*` depuis `main`.
2. Ouvrir une pull request vers `main`, puis publier une version corrective.
3. Fusionner `main` dans `dev` afin que la correction figure dans la version suivante.

## 2. Commits

Les commits suivent la convention [Conventional Commits](https://www.conventionalcommits.org/). Ils comportent un titre et **une description obligatoire**, qui précise ce qui a été fait et pour quelle raison.

```text
type(scope): what changes, in the imperative

What: what was added, changed or removed.
Why: the problem solved or the reason for this choice.
```

Exemple :

```text
feat(web): add photo capture

What: add a capture button that opens the camera and resizes the
photo to 1280 px before sending it to the server.
Why: full-size photos are slow to upload on mobile networks.
```

| Élément | Valeurs admises |
|---|---|
| Type | `feat`, `fix`, `docs`, `test`, `refactor`, `chore` |
| Scope | `web`, `server`, `domains`, `eval`, `repo` |

- Chaque commit porte sur un seul changement.
- Une rupture de compatibilité est signalée par `!` dans le titre et par une ligne `BREAKING CHANGE:` décrivant la migration.
- Lors d'un squash, les rubriques What et Why sont reprises dans le message final.

La commande `git commit`, sans l'option `-m`, ouvre l'éditeur de texte et facilite la rédaction de la description.

## 3. Versions

Le projet applique la [gestion sémantique de version](https://semver.org/lang/fr/), au format `MAJEUR.MINEUR.CORRECTIF`.

| Nature du changement | Exemple |
|---|---|
| Correction sans incidence sur l'usage | `1.0.0` → `1.0.1` |
| Nouvelle fonctionnalité compatible | `1.0.1` → `1.1.0` |
| Rupture de compatibilité : API, format des domaines ou variables de `.env` | `1.1.0` → `2.0.0` |

Avant la version 1.0.0, une version mineure peut introduire une rupture de compatibilité, à condition qu'elle figure dans le journal des modifications.

- L'application et le serveur partagent un numéro de version unique et sont publiés ensemble.
- L'API est préfixée (`/api/v1`) et chaque domaine déclare un `schema_version`. Ces numéros n'évoluent qu'en cas de rupture.
- L'application affiche sa version dans les réglages. Le serveur expose la sienne sur `/health`.
- L'application propose un rechargement lorsqu'une nouvelle version est disponible.

### Publication

1. Vérifier que le critère de validation de la version est rempli dans le [document de cadrage](docs/PRODUCT.md#7-feuille-de-route).
2. Sur une branche `chore/release-x.y.z`, mettre à jour le numéro de version et `CHANGELOG.md`, puis l'intégrer dans `dev`.
3. Tester `dev` sur un téléphone Android et sur un iPhone.
4. Ouvrir une pull request de `dev` vers `main` et l'intégrer par merge commit.
5. Créer le tag `vx.y.z` sur `main`, puis la release GitHub correspondante.
6. Fusionner `main` dans `dev`.

## 4. Forks

### Intégrer une nouvelle version

`main` est la branche par défaut du dépôt : tout fork part ainsi d'une version stable.

Déclarer le dépôt d'origine, une seule fois :

```bash
git remote add upstream https://github.com/Boitapain/Monade.git
```

À chaque nouvelle version, consulter le journal des modifications, puis récupérer les tags :

```bash
git fetch upstream --tags
```

Fusionner la version souhaitée, par exemple :

```bash
git merge v1.1.0
```

Seuls les tags publiés doivent être fusionnés. La branche `dev` n'offre aucune garantie de stabilité.

### Proposer une contribution

1. Créer une branche depuis `upstream/dev`.
2. Exclure tout élément propre au fork, notamment sa configuration et ses documents.
3. Ouvrir une pull request vers la branche `dev` de Monade.

## 5. Qualité du code

- Les commentaires expliquent la raison d'un choix. Le code doit être suffisamment clair pour que son fonctionnement se passe d'explication.
- Le code Python est contrôlé par Ruff et pytest, le code TypeScript par Biome et Vitest.
- Ces contrôles sont exécutés sur chaque pull request et conditionnent son intégration.
- Les tests automatiques utilisent un modèle simulé, afin d'être reproductibles et sans coût.
- Les secrets sont stockés dans `.env`, exclu de Git. Le fichier `.env.example` liste les variables sans leur valeur.
- Toute image et tout jeu de données ajoutés doivent avoir une licence vérifiée et une source documentée.

## 6. Critères d'acceptation

Une contribution est considérée comme terminée lorsque :

- [ ] les tests sont validés ;
- [ ] les cas d'erreur sont traités (absence de réseau, délai dépassé, réponse invalide) ;
- [ ] la documentation est à jour ;
- [ ] le parcours a été vérifié sur un téléphone, si l'application est concernée.
