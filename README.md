# Evolution FC

Application Next.js pour calculer les stats EA FC 26, sauvegarder des joueurs et gerer un acces `admin` / `user`.

## Lancer en local

```bash
npm install
npm run dev
```

## Variables d'environnement

Copier `.env.example` vers `.env.local`, puis renseigner :

```env
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
AUTH_SECRET=<une-cle-longue-et-aleatoire>
```

`AUTH_SECRET` sert a signer la session de connexion.

## Configurer Supabase

1. Creer un projet Supabase.
2. Dans `Project Settings > API`, recuperer :
   `Project URL` pour `SUPABASE_URL`
   `service_role` pour `SUPABASE_SERVICE_ROLE_KEY`
3. Executer [supabase-schema.sql](C:\Users\oscar\Desktop\Evolution\supabase-schema.sql) dans le SQL Editor.
4. Redemarrer `npm run dev`.

## Premier compte

La premiere visite sur `/login` permet de creer le tout premier compte `admin` si aucun utilisateur n'existe encore.

Ensuite :

- un `admin` peut sauvegarder/modifier tous les joueurs et creer d'autres comptes
- un `user` peut sauvegarder ses joueurs et modifier uniquement ses propres evolutions
- un visiteur non connecte peut utiliser le calculateur sans voir ni creer d'evolutions

## Deployer sur Vercel

1. Pousser le projet sur GitHub.
2. Importer le depot dans Vercel.
3. Ajouter `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` et `AUTH_SECRET` dans les variables d'environnement.
4. Lancer le deploiement.
