# Evolution FC

Application Next.js qui regroupe :

- le calculateur global de `Evo complete`
- les calculateurs par statistique de `Par stats`

## Lancer en local

```bash
npm install
npm run dev
```

## Configurer Supabase

1. Créer un projet Supabase.
2. Dans `Project Settings > API`, copier :
   `Project URL` dans `SUPABASE_URL`
   `service_role` dans `SUPABASE_SERVICE_ROLE_KEY`
3. Exécuter le SQL de [supabase-schema.sql](C:\Users\oscar\Desktop\Evolution\supabase-schema.sql) dans l'éditeur SQL Supabase.
4. Copier `.env.example` en `.env.local`.
5. Remplacer les valeurs d'exemple par les vraies valeurs :

```env
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
```

6. Redémarrer `npm run dev`.

Une fois configuré, la page `/global` permet de sauvegarder un joueur avec :

- prénom
- nom
- générale saisie manuellement
- toutes les stats actuelles du calculateur

## Déployer sur Vercel

1. Pousser ce dossier dans un dépôt GitHub.
2. Importer le dépôt dans Vercel.
3. Ajouter `SUPABASE_URL` et `SUPABASE_SERVICE_ROLE_KEY` dans les variables d'environnement Vercel.
4. Vercel détectera automatiquement Next.js.
5. Lancer le déploiement.
