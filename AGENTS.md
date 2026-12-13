# Règles du projet Codeblog Magazine

- **Architecture** : séparation en deux dossiers (`backend/` et `front-end/`), React 19, TypeScript, TanStack Start (SSR + file-based routing), Vite 8, Tailwind CSS 4.
- **Backend** : `backend/src/` regroupe le client Supabase externe (`supabase.ts`, clé publishable uniquement), les requêtes publiques (`articles.ts`), la gestion auteur (`admin.ts`), la génération SEO serveur (`seo-server.ts`), la configuration de domaine (`site-config.ts`) et le schéma SQL (`backend/supabase/schema.sql`).
- **Front-end** : `front-end/src/` regroupe les routes (`routes/`), composants (`components/`), styles (`styles.css`), identité visuelle (`public/favicon.svg`, `public/og-default.jpg`) et helpers SEO (`lib/seo.ts`).
- **Lectures publiques** : passent par les query options TanStack Query dans `backend/src/articles.ts`, avec des valeurs de repli vides afin que les pages s'affichent proprement même avant création des tables.
- **Fichiers générés** : ne pas modifier `front-end/src/routeTree.gen.ts` à la main (généré automatiquement par TanStack Router).
- **Langue et SEO** : toute l'interface utilisateur est en français ; le SEO par route passe par `buildSeoHead()` dans `front-end/src/lib/seo.ts`. Les pages privées/internes (`/admin`, `/recherche`) doivent rester en `noindex`.
- **Secrets** : ne jamais commiter de fichier `.env` ni de clé `service_role` ; utiliser `.env.example` comme modèle.
