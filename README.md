# Menabe Travel

Site touristique (React, TypeScript, Vite, Tailwind CSS), pensé d'abord pour Android.

```bash
npm install
npm run dev      # développement
npm run build    # vérification TypeScript + build de production
npm run preview  # aperçu du build (PWA active)
```

## Configuration

Copier `.env.example` en `.env.local` et renseigner le WhatsApp et l'e-mail de l'agence.
Ces valeurs sont publiques : ne jamais y placer de secret.

## État d'avancement

Fait : pages publiques, recherche et filtres, carte, galerie créditée, demande de devis, PWA, configuration Vercel,
comptes clients (Supabase Auth), demandes enregistrées et suivi, administration (`/admin`) et catalogue lu depuis la base,
abonnés, messages aux clients, journal, maintenance, couleurs, mode sombre, langues (FR, EN, MG : menus et accueil).

Pas encore fait : gestion des rôles depuis le site, envoi de photos,
disponibilités, calcul des prix côté serveur, paiements, factures, notifications, SafeBox, journaux et sauvegardes.
Tests Vitest et Playwright à ajouter.

Avant publication : valider les textes, coordonnées GPS et circuits, fournir les textes légaux et les tarifs.

## Base de données

Migrations dans `supabase/migrations/`, à exécuter dans l'ordre depuis le SQL Editor.
Sur Vercel, définir les quatre variables `VITE_*`, puis ajouter l'adresse du site dans
Supabase > Authentication > URL Configuration.

## Premier administrateur

Après avoir créé son compte sur le site, exécuter dans le SQL Editor (en remplaçant l'adresse) :

```sql
insert into public.user_roles (user_id, role)
select id, 'super_admin' from auth.users where email = 'VOTRE_EMAIL';
```
