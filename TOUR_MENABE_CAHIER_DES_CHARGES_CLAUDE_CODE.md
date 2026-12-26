# MENABE TRAVEL --- CAHIER DES CHARGES ET PROMPT DE DÉVELOPPEMENT POUR CLAUDE CODE

## Instructions générales

Tu es un ingénieur logiciel senior spécialisé en React, TypeScript,
Supabase, UX/UI, sécurité applicative et déploiement Vercel.

Ta mission est de faire évoluer le projet existant **Menabe-zay** en une
plateforme touristique professionnelle appelée **Menabe Travel**, dédiée
à la découverte et à la réservation de voyages dans la région Menabe de
Madagascar.

Le projet doit être moderne, dynamique, élégant, sécurisé, responsive et
particulièrement optimisé pour les téléphones Android.

**IMPORTANT :** - Le backend cible est **Supabase**. - Un projet
Supabase existe déjà : il faut l'auditer et le réutiliser. - Le frontend
cible est React + TypeScript. - Le déploiement cible est Vercel. - Ne
pas installer Laravel dans la nouvelle architecture. - Ne pas installer
MySQL ni Neon. - Ne pas créer un nouveau projet Supabase sans
nécessité. - Ne jamais supprimer ou écraser des données existantes sans
sauvegarde et validation explicite. - Ne pas commencer par coder
immédiatement : effectuer d'abord un audit du dépôt et du projet
Supabase, puis présenter un plan d'exécution.

------------------------------------------------------------------------

# 1. Vision et objectifs

Créer une plateforme permettant aux touristes de :

1.  Découvrir les destinations touristiques du Menabe.
2.  Consulter les descriptions, photos, tarifs, activités et
    localisations.
3.  Découvrir des circuits et excursions organisés.
4.  Consulter les hébergements et services proposés.
5.  Réserver en ligne.
6.  Payer par Mobile Money ou virement bancaire.
7.  Suivre leur réservation et leur paiement.
8.  Télécharger leurs confirmations et factures.
9.  Contacter facilement l'agence.
10. Donner un avis après leur voyage.

La plateforme doit inspirer confiance et donner une image
professionnelle de l'agence.

Nom de travail : **MENABE TRAVEL**\
Signature proposée : **Discover Menabe --- Experience Madagascar**

------------------------------------------------------------------------

# 2. Identité visuelle et expérience utilisateur

## Palette de couleurs

-   Bleu ciel principal : `#87CEEB`
-   Blanc : `#FFFFFF`
-   Bleu profond : `#123B50`
-   Orange sable : `#F2A65A`
-   Vert nature : `#244B36`
-   Gris clair pour les surfaces : `#F5F7FA`

Le bleu ciel doit être la couleur dominante, associé au blanc et au bleu
profond. L'orange sable sert aux appels à l'action et aux accents. Le
vert est réservé aux éléments liés à la nature et à l'écotourisme.

## Direction artistique

Créer une interface : - Premium, moderne et élégante. - Inspirée des
meilleures plateformes internationales de voyage. - Avec de grandes
photographies panoramiques. - Avec des cartes de destinations
soignées. - Avec une typographie lisible et moderne. - Avec des
animations légères et fluides. - Avec des boutons accessibles et bien
visibles. - Avec une navigation simple. - Sans surcharge visuelle.

## Priorité mobile

Adopter une approche **Mobile First** : - Interface parfaitement adaptée
aux écrans Android. - Menu mobile simple. - Boutons suffisamment grands
pour le tactile. - Formulaires faciles à remplir. - Images optimisées en
WebP ou AVIF. - Lazy loading. - Pagination ou chargement progressif. -
Gestion des connexions lentes. - PWA installable si cela est
pertinent. - Accessibilité et contrastes lisibles.

Ne pas sacrifier les performances mobiles au profit des animations.

------------------------------------------------------------------------

# 3. Technologies

## Frontend

-   React
-   TypeScript
-   Vite
-   Tailwind CSS
-   shadcn/ui
-   React Router
-   TanStack Query
-   React Hook Form
-   Zod
-   Framer Motion
-   Lucide React

## Backend et services

-   Supabase PostgreSQL
-   Supabase Auth
-   Supabase Storage
-   Supabase Realtime lorsque nécessaire
-   Supabase Edge Functions
-   Row Level Security (RLS)

## Cartographie

-   Leaflet
-   OpenStreetMap

## Tests

-   Vitest
-   React Testing Library
-   Playwright

## Déploiement

-   GitHub
-   Vercel
-   Supabase

Utiliser les versions stables et compatibles au moment du développement.
Vérifier la documentation officielle avant d'adopter une API ou une
configuration.

------------------------------------------------------------------------

# 4. Audit obligatoire avant toute modification

Commencer par examiner le dépôt Menabe-zay existant.

Vérifier notamment : - Structure des dossiers. - `package.json` et
gestionnaire de paquets. - Routes et pages existantes. - Composants
réutilisables. - Authentification actuelle. - Connexion Supabase. -
Variables d'environnement attendues. - Tables et relations existantes. -
Politiques RLS. - Buckets Storage. - Fonctions Edge existantes. -
Fonctionnalités déjà terminées ou partiellement développées. -
Configuration Git et Vercel.

Ne jamais afficher ou recopier des secrets dans le rapport.

Si l'accès au tableau de bord Supabase n'est pas disponible, demander
les informations non sensibles nécessaires ou proposer des commandes SQL
de diagnostic à exécuter par le propriétaire du projet.

Après l'audit, fournir : 1. Un état des lieux. 2. Les fonctionnalités à
conserver. 3. Les lacunes à corriger. 4. Les risques de migration. 5. Un
plan de développement par étapes. 6. Les changements de schéma SQL
proposés.

Attendre une validation avant toute opération destructive ou migration
risquée.

------------------------------------------------------------------------

# 5. Espaces de la plateforme

## A. Espace public

Créer les pages suivantes :

-   Accueil.
-   Destinations.
-   Détails d'une destination.
-   Circuits touristiques.
-   Détails d'un circuit.
-   Activités.
-   Hébergements.
-   Galerie photos et vidéos.
-   À propos de l'agence.
-   Contact.
-   Avis et témoignages.
-   FAQ.
-   Conditions générales de vente.
-   Politique de confidentialité.
-   Conditions d'annulation.

### Page d'accueil

Elle doit être particulièrement attractive et comporter : - Une grande
bannière avec une photographie du Menabe. - Un titre et un slogan
accrocheurs. - Un moteur de recherche de destinations ou circuits. - Des
destinations populaires. - Des circuits recommandés. - Les avantages de
l'agence. - Des témoignages clients. - Une galerie. - Un appel à
l'action pour réserver. - Un pied de page complet.

## B. Catalogue touristique

Prévoir des fiches administrables pour les destinations, notamment : -
Morondava. - Allée des Baobabs. - Réserve de Kirindy. - Belo-sur-Mer. -
Tsiribihina et ses environs. - Autres sites et villages touristiques du
Menabe.

Les excursions vers les régions voisines, comme les Tsingy de Bemaraha
en région Melaky, doivent être clairement identifiées comme des
excursions hors Menabe.

Chaque fiche destination doit comporter : - Nom. - Slug. - Description
courte et détaillée. - Galerie d'images. - Localisation et coordonnées
géographiques. - Activités disponibles. - Durée indicative. -
Informations pratiques. - Tarif ou indication « sur devis ». -
Disponibilité. - Statut publié/brouillon. - Référencement SEO.

Les destinations doivent être gérées depuis l'administration, sans
modification du code.

## C. Circuits et excursions

Chaque circuit doit comporter : - Nom et description. - Destinations
incluses. - Programme jour par jour. - Durée. - Prix par personne ou
prix de groupe. - Nombre minimum et maximum de voyageurs. - Services
inclus et non inclus. - Images. - Conditions particulières. -
Disponibilités. - Statut de publication.

## D. Hébergements et activités

Permettre à l'administrateur de gérer : - Hôtels et lodges. -
Campements. - Prestataires. - Activités. - Excursions. - Tarifs. -
Disponibilités. - Photos et descriptions.

------------------------------------------------------------------------

# 6. Espace client

Créer un espace personnel sécurisé comprenant :

-   Inscription et connexion.
-   Vérification de l'adresse e-mail.
-   Mot de passe oublié.
-   Profil.
-   Coordonnées.
-   Historique des réservations.
-   Détails d'une réservation.
-   État du paiement.
-   Factures et confirmations.
-   Notifications.
-   Demandes d'annulation.
-   Avis après voyage.
-   Déconnexion et gestion des sessions.

Un client ne doit accéder qu'à ses propres données.

------------------------------------------------------------------------

# 7. Système de réservation

Créer un parcours de réservation clair et fonctionnel.

Étapes : 1. Choisir une destination ou un circuit. 2. Choisir les dates.
3. Indiquer le nombre de voyageurs. 4. Choisir les options et activités.
5. Vérifier les disponibilités. 6. Calculer le prix total côté serveur.
7. Saisir les coordonnées des voyageurs. 8. Accepter les conditions. 9.
Créer la réservation. 10. Choisir le moyen de paiement. 11. Suivre le
statut de la réservation.

Prévoir : - Référence unique de réservation. - Statut de réservation. -
Date de création. - Date du voyage. - Nombre de voyageurs. - Prix
unitaire et total. - Devise clairement définie. - Historique des
changements de statut. - Politique d'annulation. - Gestion des
disponibilités et prévention des doubles réservations.

Le montant final ne doit jamais être calculé uniquement par le
navigateur. Le serveur doit recalculer et vérifier les prix à partir des
données fiables de la base.

------------------------------------------------------------------------

# 8. Paiements

Prévoir les moyens suivants, sous réserve de disponibilité des API et
d'ouverture d'un compte marchand :

-   MVola.
-   Orange Money.
-   Airtel Money.
-   Virement bancaire.

Étudier un prestataire agrégateur tel que Papi, ou les intégrations
officielles des opérateurs.

## Paiement Mobile Money

Utiliser des Supabase Edge Functions pour : - Créer une demande de
paiement auprès du prestataire. - Conserver la référence de
transaction. - Recevoir les notifications serveur (webhooks). - Vérifier
l'authenticité des notifications. - Vérifier le montant, la devise et la
référence. - Mettre à jour le paiement après confirmation réelle. -
Empêcher le traitement répété d'un même webhook. - Enregistrer les
événements de transaction.

Ne jamais considérer le retour du navigateur comme une preuve de
paiement.

Ne jamais simuler une transaction réelle ou afficher un paiement comme
confirmé sans preuve provenant du prestataire.

## Virement bancaire

-   Afficher les coordonnées bancaires officielles de l'agence.
-   Générer une référence de paiement.
-   Permettre le dépôt d'un justificatif.
-   Conserver le justificatif dans un bucket privé.
-   Placer le paiement en attente de vérification.
-   Permettre au responsable financier de valider ou refuser.
-   Enregistrer la personne qui a effectué la validation et la date.

Un justificatif téléchargé ne confirme jamais automatiquement un
virement.

## Statuts suggérés

Paiement : - `pending` - `processing` - `paid` - `failed` - `rejected` -
`refunded` - `partially_refunded`

Réservation : - `pending` - `awaiting_payment` - `confirmed` -
`cancelled` - `completed`

Prévoir une gestion cohérente des paiements partiels et acomptes si
l'agence le souhaite.

------------------------------------------------------------------------

# 9. Espace administrateur

Créer un tableau de bord professionnel, responsive et sécurisé.

## Modules

1.  Dashboard.
2.  Destinations.
3.  Circuits.
4.  Activités.
5.  Hébergements.
6.  Réservations.
7.  Paiements.
8.  Clients.
9.  Promotions.
10. Avis clients.
11. Messages.
12. Galerie.
13. Documents.
14. SafeBox.
15. Backup Manager.
16. Security Center.
17. Activity Monitor.
18. Gestion des utilisateurs.
19. Rôles et permissions.
20. Paramètres du site.

## Dashboard

Afficher des indicateurs calculés à partir des données réelles : -
Nombre de réservations. - Réservations en attente. - Réservations
confirmées. - Paiements en attente. - Paiements confirmés. - Chiffre
d'affaires réellement encaissé. - Destinations populaires. - Évolution
des réservations. - Dernières activités.

Ne jamais confondre montant réservé et montant réellement encaissé.

## Rôles

Prévoir : - `super_admin` - `admin` - `booking_manager` -
`finance_manager` - `content_manager` - `customer`

Créer des permissions précises et vérifier chaque opération côté serveur
et dans les politiques RLS.

Les rôles ne doivent pas être modifiables librement par les clients.

------------------------------------------------------------------------

# 10. SafeBox et Security Center

Créer un coffre-fort numérique professionnel dans l'administration.

## SafeBox

Fonctionnalités : - Création de dossiers. - Classement de documents. -
Téléversement et téléchargement. - Recherche et filtres. - Catégories de
documents. - Permissions d'accès. - Historique des consultations et
modifications. - Suppression contrôlée. - Gestion de la rétention des
documents.

Documents possibles : - Contrats. - Factures. - Documents
administratifs. - Justificatifs de paiement. - Documents de l'agence. -
Documents des partenaires.

Les fichiers confidentiels doivent être dans des buckets privés.

Mettre en place un chiffrement côté application pour les documents qui
le nécessitent. Utiliser un mécanisme éprouvé, par exemple AES-256-GCM
avec gestion sécurisée des clés. Les clés de chiffrement ne doivent
jamais être stockées dans le même bucket que les fichiers chiffrés ni
exposées au frontend.

Ne pas prétendre que le simple fait d'utiliser un bucket privé constitue
un chiffrement de bout en bout.

## Password Manager

Si ce module est développé : - Ne pas stocker de mots de passe en
clair. - Ne pas créer un gestionnaire improvisé pour les mots de passe
des comptes utilisateurs. - Pour les secrets techniques, privilégier les
variables d'environnement et le gestionnaire de secrets de la
plateforme. - Si un coffre de secrets est réellement nécessaire,
concevoir un modèle de chiffrement et de récupération adapté avant de
coder.

## Backup Manager

-   Prévoir des sauvegardes régulières de PostgreSQL.
-   Documenter la restauration.
-   Conserver les sauvegardes hors du stockage temporaire Vercel.
-   Vérifier périodiquement qu'une sauvegarde est restaurable.
-   Ne pas annoncer une sauvegarde réussie sans confirmation.

## Activity Monitor

Tracer les événements importants : - Connexion et déconnexion. - Échecs
de connexion. - Création et modification de réservation. - Validation et
refus de paiement. - Modification des tarifs. - Ajout ou suppression de
destination. - Modification des rôles. - Accès aux documents sensibles.

Les utilisateurs ordinaires ne doivent pas pouvoir modifier ou supprimer
les journaux de sécurité.

## Security Center

Afficher : - État des configurations de sécurité. - Alertes
pertinentes. - Événements suspects. - Sessions et connexions. - État des
sauvegardes. - Contrôles des permissions.

------------------------------------------------------------------------

# 11. Base de données Supabase

Auditer le schéma existant avant de proposer des changements.

Tables envisagées : - `profiles` - `user_roles` - `destinations` -
`destination_images` - `circuits` - `circuit_destinations` -
`activities` - `accommodations` - `bookings` - `booking_travelers` -
`booking_items` - `payments` - `payment_proofs` - `payment_events` -
`reviews` - `promotions` - `messages` - `notifications` -
`activity_logs` - `vault_folders` - `vault_files` - `security_events` -
`site_settings`

Adapter les noms et relations aux tables déjà existantes lorsqu'elles
sont pertinentes. Éviter les doublons.

Créer des migrations SQL versionnées dans le dépôt Git.

Prévoir : - Clés primaires. - Clés étrangères. - Contraintes. - Index. -
Colonnes de dates. - Statuts contrôlés. - Relations cohérentes. -
Fonctions SQL uniquement lorsqu'elles sont utiles.

Utiliser des transactions pour les opérations qui doivent être
atomiques, notamment la création de réservation et la gestion des
disponibilités.

------------------------------------------------------------------------

# 12. Sécurité Supabase

La sécurité est obligatoire dès le début du projet.

-   Activer RLS sur toutes les tables exposées.
-   Écrire des politiques explicites pour chaque rôle et chaque
    opération.
-   Vérifier l'identité et les autorisations côté serveur.
-   Utiliser uniquement la clé publique/anon ou publishable dans le
    frontend.
-   Ne jamais exposer `service_role` ou une clé secrète.
-   Ne jamais placer de secret dans une variable `VITE_*`.
-   Stocker les secrets dans les environnements sécurisés des Edge
    Functions.
-   Utiliser des buckets privés pour les documents sensibles.
-   Générer des URL signées de courte durée.
-   Vérifier les types, tailles et contenus des fichiers téléversés.
-   Limiter les tentatives de connexion et les abus.
-   Protéger les fonctions Edge.
-   Vérifier les webhooks.
-   Prévoir une journalisation des opérations sensibles.

Écrire et tester les politiques RLS avec plusieurs profils : visiteur,
client, responsable réservation, responsable financier et
administrateur.

------------------------------------------------------------------------

# 13. Stockage Supabase

Buckets proposés :

  Bucket                   Visibilité
  ------------------------ -----------------
  `destination-images`     Public
  `circuit-images`         Public
  `accommodation-images`   Public
  `user-avatars`           Selon politique
  `booking-documents`      Privé
  `payment-proofs`         Privé
  `safebox`                Privé
  `invoices`               Privé

Configurer les politiques d'upload, de lecture et de suppression.
Limiter les types MIME et la taille des fichiers.

------------------------------------------------------------------------

# 14. Notifications

Prévoir : - Confirmation de création de réservation. - Demande de
paiement. - Paiement confirmé. - Paiement refusé. - Réservation
confirmée. - Modification ou annulation. - Rappel avant le voyage. -
Réponse à une demande client.

Utiliser Supabase Realtime pour les mises à jour utiles dans
l'interface.

Pour les e-mails, utiliser un fournisseur transactionnel externe via une
fonction serveur. Ne pas envoyer de secrets depuis le navigateur.

WhatsApp peut être proposé comme canal de contact ou intégré via une API
officielle si l'agence dispose des accès nécessaires.

------------------------------------------------------------------------

# 15. Carte interactive et destinations

Utiliser Leaflet avec OpenStreetMap.

Afficher : - Les destinations du Menabe. - Les points d'intérêt. - Les
hébergements partenaires. - Les activités. - Les itinéraires lorsque les
données sont disponibles.

Distinguer les lieux du Menabe des excursions vers les régions voisines.
Ne pas présenter le Tsingy de Bemaraha comme situé dans le Menabe : il
se trouve dans la région Melaky.

Les coordonnées et descriptions doivent être vérifiées avant
publication.

------------------------------------------------------------------------

# 16. PWA et performances Android

Préparer une PWA si elle apporte une réelle valeur : - Manifest. -
Icônes. - Installation sur Android. - Écran de démarrage. - Cache
prudent des pages publiques. - Mise à jour de l'application.

Ne jamais mettre en cache les pages privées, les documents confidentiels
ou les réponses contenant des données personnelles sans stratégie de
sécurité adaptée.

Optimiser : - Images. - Polices. - JavaScript. - Chargement des pages. -
Requêtes Supabase. - Pagination. - Gestion des erreurs réseau.

Tester sur des écrans Android de petite taille et avec une connexion
limitée.

------------------------------------------------------------------------

# 17. Déploiement Vercel

Configurer : - Projet Vercel lié à GitHub. - Commandes de build adaptées
à Vite. - Réécriture des routes SPA si nécessaire. - Variables
d'environnement de production. - Domaine personnalisé si disponible. -
HTTPS. - Prévisualisations de déploiement. - Vérification du build.

Variables frontend typiques : - `VITE_SUPABASE_URL` -
`VITE_SUPABASE_ANON_KEY` ou la clé publishable appropriée.

Ces variables ne doivent contenir que des informations destinées au
client. Tous les secrets restent côté serveur dans Supabase Edge
Functions ou les environnements sécurisés appropriés.

Vérifier les quotas et limites des offres gratuites de Vercel et
Supabase. Ne pas promettre une exploitation commerciale entièrement
gratuite : les paiements, e-mails, stockage, trafic et services tiers
peuvent entraîner des coûts.

------------------------------------------------------------------------

# 18. Planning de développement

## Semaine 1 --- Audit et conception

-   Audit du dépôt.
-   Audit Supabase.
-   Vérification des données existantes.
-   Architecture.
-   Maquettes UI/UX.
-   Plan de migration.
-   Validation du schéma.

Livrable : rapport d'audit et architecture validée.

## Semaine 2 --- Fondations

-   Configuration React/TypeScript.
-   Configuration Supabase.
-   Authentification.
-   Profils.
-   Rôles.
-   Politiques RLS.
-   Layout public et administration.

Livrable : socle sécurisé.

## Semaine 3 --- Site touristique

-   Accueil.
-   Destinations.
-   Circuits.
-   Activités.
-   Hébergements.
-   Galerie.
-   Carte.
-   SEO de base.

Livrable : site public dynamique.

## Semaine 4 --- Réservations

-   Formulaire.
-   Disponibilités.
-   Voyageurs.
-   Calcul des prix côté serveur.
-   Espace client.
-   Historique.

Livrable : réservation fonctionnelle.

## Semaine 5 --- Paiements

-   Intégration du prestataire choisi.
-   Mobile Money selon les accès.
-   Virement bancaire.
-   Justificatifs.
-   Webhooks.
-   Factures.
-   Notifications.

Livrable : parcours de paiement testé.

## Semaine 6 --- Administration et SafeBox

-   Dashboard.
-   Gestion des contenus.
-   Gestion des réservations.
-   Gestion des paiements.
-   Gestion des utilisateurs.
-   SafeBox.
-   Activity Monitor.
-   Backup Manager.
-   Security Center.

Livrable : administration opérationnelle.

## Semaine 7 --- Qualité et déploiement

-   Tests automatisés.
-   Tests RLS.
-   Tests de réservation.
-   Tests de paiement en environnement de test.
-   Tests Android.
-   Optimisation.
-   PWA.
-   Déploiement Vercel.
-   Vérification en production.

Livrable : première version de production.

Le calendrier est indicatif et dépend notamment de la disponibilité des
accès de paiement et de l'état réel du projet existant.

------------------------------------------------------------------------

# 19. Méthode de travail obligatoire pour Claude Code

Travailler par étapes, sans tenter de développer toute la plateforme en
une seule opération.

Pour chaque étape : 1. Examiner les fichiers concernés. 2. Expliquer
brièvement les changements prévus. 3. Réutiliser les composants
existants. 4. Éviter les doublons. 5. Respecter TypeScript. 6. Appliquer
les règles de sécurité. 7. Tester les fonctionnalités. 8. Corriger les
erreurs. 9. Résumer les fichiers modifiés. 10. Indiquer les prochaines
étapes.

Ne pas inventer de clés API, de coordonnées bancaires, de tarifs, de
comptes marchands ou de données touristiques non vérifiées.

Utiliser des données de démonstration clairement identifiées lorsque les
informations réelles ne sont pas encore disponibles.

Ne jamais faire croire qu'un paiement, un e-mail, une sauvegarde ou une
réservation a réellement fonctionné si l'intégration n'est pas
opérationnelle.

Ne pas supprimer de données, de tables ou de fichiers existants sans
sauvegarde et validation.

------------------------------------------------------------------------

# 20. PREMIÈRE TÂCHE À EXÉCUTER

Commence maintenant par :

1.  Auditer le projet Menabe-zay présent dans le workspace.
2.  Identifier sa structure et ses fonctionnalités existantes.
3.  Vérifier comment Supabase est actuellement connecté.
4.  Identifier les tables, buckets, politiques RLS et fonctions
    existantes accessibles.
5.  Identifier ce qui peut être conservé.
6.  Détecter les incompatibilités avec l'architecture React + Supabase.
7.  Proposer un plan de migration sans perte de données.
8.  Présenter un rapport clair avec les fichiers concernés et les
    commandes nécessaires.

**Ne commence pas les modifications destructives ou la migration avant
validation du rapport.**

L'objectif final est de produire une véritable plateforme touristique
fonctionnelle, et non une simple maquette statique.
