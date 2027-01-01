# Journal des modifications

Les versions suivent la [gestion sémantique de version](https://semver.org/lang/fr/). L'application et le serveur partagent le même numéro.

## 0.1.0

Première version : la chaîne complète fonctionne, de la caméra à la réponse du modèle.

### Ajouts

- **Application web :** caméra en direct, analyse d'un appui et affichage du résultat. Une photo existante peut être choisie si la caméra est indisponible.
- **Serveur :** analyse par un modèle de vision local compatible avec le format OpenAI, configuré dans `.env`. Sans configuration, l'application fonctionne en mode démonstration.
- **Confidentialité :** les images sont traitées en mémoire. Elles ne sont ni enregistrées ni inscrites dans les journaux.
- **Contrôles :** un même script vérifie le code en local et sur chaque pull request.

### Limites connues

- Les réponses proviennent du modèle seul, sans fiches de référence. Elles peuvent être fausses, même lorsqu'elles ne sont pas signalées comme incertaines.
- Les modèles distants sont refusés, car l'application ne peut pas encore avertir qu'une image quitte la machine.
- L'application n'a pas été testée sur Android.
- L'annulation d'une analyse dans l'application n'interrompt pas le calcul en cours sur le serveur.
- L'application n'affiche pas encore sa version et ne propose pas de rechargement lors d'une mise à jour. Le serveur indique la sienne sur `/health`.
