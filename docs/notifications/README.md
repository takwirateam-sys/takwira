# Notifications internes TAKWIRA

Ce dossier décrit les notifications enregistrées dans la table `public.notifications`.
Les notifications push Expo sont hors périmètre de cette première étape.

## Types configurés

Les neuf templates suivants existent dans `public.notification_templates`.
Au dernier contrôle, ils étaient tous actifs avec `internal_enabled = true` et
`push_enabled = false`. Seules les traductions françaises étaient présentes.

| Code | Événement métier | État du déclenchement interne |
| --- | --- | --- |
| `waitlist_promoted` | Une réservation passe de la liste d'attente à confirmée | À implémenter |
| `match_cancelled` | Un match publié est annulé | À implémenter |
| `match_postponed` | Un match est reporté | À implémenter |
| `match_reminder` | Rappel avant le début du match | À implémenter (nécessite une planification) |
| `match_updated` | L'horaire du match change | Implémenté par la migration `20261220130000_add_match_updated_internal_notification.sql` |
| `attendance_present` | La présence d'un joueur est enregistrée | À implémenter |
| `attendance_absent` | L'absence d'un joueur est enregistrée | À implémenter |
| `reliability_unlocked` | Le joueur débloque un niveau de fiabilité | À implémenter |
| `reliability_updated` | Le score ou statut de fiabilité du joueur évolue | À implémenter |

## Règles de la première notification implémentée

- Déclenchement côté PostgreSQL après modification de `starts_at` ou `ends_at`.
- Le match doit être au statut `published`.
- Seules les réservations au statut `confirmed` sont destinataires.
- Le texte est lu depuis `notification_translations`, avec repli sur le français.
- `event_key` évite l'insertion en double pour un même destinataire et une même mise à jour.
- Le contenu de `data` contient `type = match`, `match_id`, les champs modifiés et les anciennes/nouvelles dates.
- Aucun envoi push n'est effectué.

## Séparation interne / push

Une notification interne est une ligne persistée dans `public.notifications`, visible dans le centre de notifications de l'application.
Le push est un canal de livraison séparé. Il sera ajouté dans une étape ultérieure sans remplacer ni conditionner la création de la notification interne.

## Vérifications à effectuer pour chaque nouveau type

1. Identifier l'action métier qui produit l'événement.
2. Déclencher la création côté base ou dans le service métier approprié, une seule fois.
3. Déterminer les destinataires et leurs règles d'éligibilité.
4. Utiliser le template et la langue du destinataire avec un repli explicite.
5. Construire une clé d'événement stable pour éviter les doublons.
6. Tester le cas positif, le cas sans destinataire et les mises à jour sans changement.
