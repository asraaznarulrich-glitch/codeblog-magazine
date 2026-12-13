# Règles du projet Codeblog Magazine

- **Architecture** : React 19, TypeScript, TanStack Start (SSR + file-based routing), Vite, Tailwind CSS 4.
- **Backend** : projet Supabase externe du propriétaire via `src/lib/supabase.ts` (clé publishable uniquement côté client — ne jamais exposer de clé `service_role` dans le frontend).
- **Lectures publiques** : passent par les query options TanStack Query dans `src/lib/articles.ts`, avec des valeurs de repli vides afin que les pages s'affichent proprement même avant création complète des tables.
- **Fichiers générés** : ne pas modifier `src/routeTree.gen.ts` à la main (généré automatiquement par TanStack Router).
- **Langue et SEO** : toute l'interface utilisateur est en français ; le SEO par route passe par `seo()` dans `src/lib/seo.ts`.
- **Secrets** : ne jamais commiter de fichier `.env` ni de clé secrète dans le dépôt ; utiliser `.env.example` comme modèle.
