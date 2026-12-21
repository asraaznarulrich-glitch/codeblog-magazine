# Codeblog Magazine

Codeblog est un magazine numérique éditorial entièrement en français, doté d'un design épuré à dominante bleue sur fond blanc et optimisé pour le référencement naturel (Google, Bing et standards Web).

## Architecture en deux dossiers

Le projet est organisé en deux espaces distincts :

- **`backend/` (`@codeblog/backend`)** : logique serveur SSR (`server.ts`, gestion des erreurs), client Supabase (`supabase.ts`), requêtes publiques et administration (`articles.ts`, `admin.ts`), assainissement HTML/URL (`sanitize.ts`), génération dynamique `sitemap.xml` / `robots.txt` (`seo-server.ts`), configuration centralisée (`site-config.ts`) et schéma SQL (`supabase/schema.sql`).
- **`front-end/` (`@codeblog/front-end`)** : application React 19 + TanStack Start + Vite 8 + Tailwind CSS 4, routes SSR (`src/routes/`), composants éditoriaux et identité visuelle (`src/components/`, `public/favicon.svg`, `public/og-default.jpg`), utilitaires SEO/JSON-LD (`src/lib/seo.ts`) et tests Vitest (`src/test/`).

## Fonctionnalités

- **Publications éditoriales SSR** : accueil avec article à la une, pages articles détaillées avec temps de lecture, auteur, date de publication/mise à jour, catégories, recherche interne et boutons de partage.
- **Espace auteur (`/admin`)** : authentification Supabase Auth, création/édition/publication/suppression d'articles, gestion des catégories, téléversement d'images vers Supabase Storage (`blog-media`), aperçu HTML sanitisé et aperçu Google SERP en direct.
- **SEO technique & données structurées** :
  - `/sitemap.xml` dynamique listant les pages publiques, catégories et articles publiés (avec balises `<image:image>`).
  - `/robots.txt` dynamique autorisant les moteurs (Googlebot, Googlebot-Image, Bingbot, etc.) et excluant `/admin` et `/recherche`.
  - URL canoniques absolues, Open Graph, Twitter Cards, balise `robots` (`max-image-preview:large`, `noindex, nofollow` sur `/admin` et `/recherche`).
  - JSON-LD Schema.org (`WebSite` avec `SearchAction`, `Organization`, `Person`, `BlogPosting`, `BreadcrumbList`).
- **Pages légales et partenariats** : conditions générales d'utilisation, politique de confidentialité, droits d'auteur, clause de non-responsabilité et partenariats.

## Configuration Supabase & variables d'environnement

1. Créez votre fichier `.env` à partir du modèle :

```sh
cp .env.example .env
```

2. Renseignez votre domaine de production canonique dans `VITE_SITE_URL` (ex. `https://votre-domaine.fr`) afin que le sitemap, `robots.txt`, les canoniques et le JSON-LD utilisent votre URL définitive.
3. Dans le **SQL Editor** de votre projet Supabase, exécutez le script `backend/supabase/schema.sql` pour créer les tables `categories` et `articles`, les politiques RLS et le bucket `blog-media`.

> **Sécurité :** ne placez jamais la clé `service_role` ni aucun secret privé dans une variable `VITE_*` ou dans le code frontend.

## Développement local et scripts

Prérequis : Node.js 22+ et npm.

```sh
npm install
npm run dev
```

Scripts disponibles depuis la racine :

- `npm run dev` : lance le front-end en développement Vite + TanStack Start sur le port 3000
- `npm run dev:backend` : lance le Worker backend Cloudflare en local avec Wrangler (port 8787)
- `npm run build` : compile l'application client et le serveur SSR Node.js dans `front-end/.output/`
- `npm run build:frontend` : compile le front-end pour **Cloudflare Workers** (`codeblog-frontend`)
- `npm run build:frontend-pages` : compile le front-end pour **Cloudflare Pages** (`front-end/dist`)
- `npm run dry-run:backend` : valide le bundle du Worker backend (`codeblog-backend`)
- `npm run deploy:backend` : déploie le Worker backend indépendamment sur Cloudflare
- `npm run deploy:frontend` : déploie le front-end indépendamment sur Cloudflare Workers
- `npm run start` : démarre le serveur de production Node.js (`node .output/server/index.mjs`)
- `npm run lint` : vérifie le code des deux dossiers avec ESLint et Prettier
- `npm run format` : formate tout le dépôt avec Prettier
- `npm test` : exécute la suite de tests Vitest

## Hébergement séparé sur Cloudflare

Consultez le guide complet **[`CLOUDFLARE.md`](./CLOUDFLARE.md)** pour déployer **`backend/`** et **`front-end/`** sur deux services Cloudflare distincts (`codeblog-backend` et `codeblog-frontend`), avec leurs configurations Wrangler, variables d'environnement, CORS, domaines personnalisés, Supabase Auth et workflows GitHub Actions.
