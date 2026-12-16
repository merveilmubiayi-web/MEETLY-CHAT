# Matrice de préservation fonctionnelle

Cette matrice est une base d'inventaire. « Présent dans le code » ne signifie pas « opérationnel ». Chaque parcours doit être validé sur l'application actuelle puis sur son équivalent MEETLY 2.0.

| Domaine | Fonctions à préserver | Validation requise |
|---|---|---|
| Authentification | Inscription, connexion, session persistante, déconnexion, récupération, comptes/appareils | Deux comptes, erreurs, expiration et révocation |
| Profils | Photo, couverture, bio, identifiant, visibilité, paramètres et langue | Profil public/privé et autorisations |
| Réseau social | Abonnements/amis, recherche, blocage, déblocage | Cas réciproques, comptes bloqués, confidentialité |
| Feed | Publications texte/image/vidéo, pagination, réactions, commentaires, favoris | Création, lecture, suppression, visibilité |
| Stories | Publication, lecture, vues, progression, expiration et audience | Expiration serveur et accès privé |
| Vidéos courtes | Lecture verticale, navigation, likes/commentaires/partage, suivi créateur | Lecture continue, faible bande passante, pagination |
| Création | Sélection média, aperçu, publication et annulation | Permissions, limites, upload et reprise |
| Messagerie privée | Liste, messages, réponses, édition, suppression, accusés de lecture | Deux comptes/appareils et reconnexion |
| Groupes | Création, membres, rôles, informations, messages | Droits admin/membre et départ de groupe |
| Notes vocales | Enregistrement, lecture, envoi et suppression | Permissions micro, interruption, formats |
| Pièces jointes | Images, vidéos et fichiers dans les conversations | Upload signé, limites MIME/taille, accès privé |
| Appels audio/vidéo | Sortant/entrant, accepter/refuser, occupé, annulation, fin, caméra/micro, reprise | Android/iOS physiques, Wi-Fi/4G, arrière-plan |
| Lives | Démarrer, rejoindre, spectateur, invités, modération, fin/replay | Hôte et spectateurs sur plusieurs appareils |
| Notifications | Social, messages, appels, ouverture vers le bon écran | Premier plan, arrière-plan, app fermée, token révoqué |
| Présence | En ligne, dernière activité, saisie si applicable | Déconnexion réseau et charge multi-utilisateurs |
| Modération | Signalement, blocage, sanctions, contenu abusif | Autorisations, audit et recours |
| Paramètres | Thème, langue, confidentialité, sécurité et compte | Persistance et synchronisation |
| Aide/conformité | Aide, confidentialité, suppression de compte | Revue du contenu et parcours effectif |

## Statuts

- **À inventorier** : comportement actuel pas encore observé.
- **Inspecté** : code et règles identifiés.
- **Implémenté** : équivalent 2.0 développé.
- **Testé** : tests automatisés et/ou manuels passés.
- **Validé** : tests d'acceptation et revue de sécurité passés.

Aucun domaine ne sera déclaré validé sur la seule base d'un écran ou d'un endpoint présent.
