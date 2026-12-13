# Codeblog Magazine

Codeblog est un magazine numérique éditorial entièrement en français, doté d'un design épuré à dominante bleue sur fond blanc.

## Fonctionnalités

- **Publications éditoriales** : page d'accueil avec les derniers articles, pages articles détaillées, catégories, recherche et liens de partage.
- **Pages légales et partenariats** : conditions générales d'utilisation, politique de confidentialité, droits d'auteur, clause de non-responsabilité et page Partenariats.
- **Backend externe Supabase** : connexion directe au projet Supabase du propriétaire (`src/lib/supabase.ts`) via une clé publishable, avec repli gracieux en l'absence de tables.
- **Évolutions prévues** : espace auteur, gestion complète des fichiers intégrés (images, vidéos, audio, PDF) et système d'avis écrits et vocaux (voir `roadmap.md`).

## Architecture technique

- **Framework** : React 19 + TypeScript + TanStack Start (rendu SSR via Nitro `node-server` et routage basé sur les fichiers dans `src/routes/`)
- **Bundler** : Vite 8
- **Styles** : Tailwind CSS 4 (`@tailwindcss/vite`) + composants UI Radix / shadcn
- **Requêtes & cache** : TanStack React Query (`src/lib/articles.ts`)
- **Base de données & stockage** : Supabase (`@supabase/supabase-js`)

## Configuration et variables d'environnement

Le projet utilise les variables d'environnement suivantes (optionnelles grâce aux valeurs de repli configurées pour la clé publique Supabase) :

```sh
cp .env.example .env
```

Variables disponibles dans `.env.example` :

- `VITE_SUPABASE_URL` : URL du projet Supabase
- `VITE_SUPABASE_PUBLISHABLE_KEY` : clé publishable (publique) Supabase

> **Sécurité :** ne placez jamais la clé `service_role` ni aucun secret privé dans une variable `VITE_*` ou dans le code frontend.

## Développement local

Prérequis : Node.js 22+ et npm.

```sh
npm install
npm run dev
```

Le serveur de développement démarre sur `http://0.0.0.0:3000`.

## Scripts disponibles

- `npm run dev` : lance le serveur de développement Vite + TanStack Start sur le port 3000
- `npm run build` : compile l'application client et le serveur SSR Node.js dans `.output/`
- `npm start` : démarre le serveur de production Node.js (`node .output/server/index.mjs`)
- `npm run lint` : vérifie la qualité du code avec ESLint et Prettier
- `npm run format` : formate le code avec Prettier
- `npm test` : exécute les tests unitaires avec Vitest
