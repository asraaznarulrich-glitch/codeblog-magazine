# Guide d'hébergement séparé sur Cloudflare (`backend/` + `front-end/`)

Codeblog Magazine est configuré pour déployer le **backend** et le **front-end** comme **deux projets Cloudflare totalement indépendants**, tout en conservant le même dépôt, `Supabase` externe et le fonctionnement local/Node.js par défaut.

## Architecture déployée

| Service               | Dossier      | Nom Cloudflare                                                  | URL recommandée                | Rôle                                                                                                          |
| --------------------- | ------------ | --------------------------------------------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| **Backend API & SEO** | `backend/`   | `codeblog-backend` (Cloudflare Worker)                          | `https://api.votre-domaine.fr` | Endpoints JSON publics, flux `sitemap.xml`, `rss.xml`, `robots.txt`, CORS et sécurité                         |
| **Front-end SSR**     | `front-end/` | `codeblog-frontend` (Cloudflare Workers Static Assets ou Pages) | `https://votre-domaine.fr`     | Site public React 19 + TanStack Start SSR, interface auteur `/admin`, assets statiques et en-têtes `_headers` |

_(Le front-end continue de fonctionner avec repli local si `BACKEND_URL` / `VITE_BACKEND_URL` n'est pas encore renseigné.)_

---

## Dépendances et fichiers ajoutés

- **Dépendances communes** (`package.json`) : `wrangler` et `@cloudflare/workers-types`.
- **Backend indépendant (`backend/`)** :
  - `backend/wrangler.jsonc` : configuration Wrangler dédiée (`codeblog-backend`).
  - `backend/src/worker.ts` : point d'entrée HTTP Cloudflare Worker (CORS, sécurité, JSON, XML, texte).
  - `backend/.dev.vars.example` : variables locales pour tester le Worker backend.
  - Scripts dans `backend/package.json` (`dev`, `deploy`, `dry-run`, `check`).
- **Front-end indépendant (`front-end/`)** :
  - `front-end/wrangler.jsonc` : configuration Wrangler dédiée (`codeblog-frontend`).
  - `front-end/public/_headers` : en-têtes de sécurité (`Permissions-Policy` conservant `microphone=(self)` pour les avis vocaux) et cache HTTP.
  - `front-end/src/lib/backend-client.ts` : relais des routes SEO (`/sitemap.xml`, `/rss.xml`, `/robots.txt`) vers le Worker backend lorsqu'il est configuré.
  - `front-end/.dev.vars.example` : variables locales du front-end.
  - Scripts dans `front-end/package.json` (`build:cloudflare`, `build:cloudflare-pages`, `preview:cloudflare`, `deploy:cloudflare`, `deploy:cloudflare-pages`).

---

## 1. Déployer le Backend (`codeblog-backend`)

### Variables d'environnement du Worker backend

À configurer dans **Cloudflare Dashboard → Workers & Pages → codeblog-backend → Settings → Variables and Secrets** (ou dans `backend/.dev.vars` en local) :

| Variable                   | Obligatoire | Exemple                                                 | Rôle                                                                                  |
| -------------------------- | ----------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `SITE_URL`                 | Oui         | `https://votre-domaine.fr`                              | Domaine public du **front-end** utilisé dans `sitemap.xml`, `rss.xml` et `robots.txt` |
| `ALLOWED_ORIGINS`          | Recommandé  | `https://votre-domaine.fr,https://www.votre-domaine.fr` | Liste des origines autorisées en CORS                                                 |
| `SUPABASE_URL`             | Oui         | `https://xxx.supabase.co`                               | URL du projet Supabase                                                                |
| `SUPABASE_PUBLISHABLE_KEY` | Oui         | `sb_publishable_...`                                    | Clé **publishable** Supabase uniquement                                               |

### Test local et déploiement CLI

```sh
cp backend/.dev.vars.example backend/.dev.vars
npm run dev:backend        # http://localhost:8787
npm run dry-run:backend    # Vérifie le bundle Worker
npx wrangler login
npm run deploy:backend     # Déploie uniquement le Worker backend
```

### Routes exposées par `codeblog-backend`

- `GET /health`
- `GET /api/articles`
- `GET /api/articles/:slug`
- `GET /api/articles/:id/attachments`
- `GET /api/articles/:id/reviews` (jamais d'adresse Gmail exposée)
- `GET /api/categories`
- `GET /api/categories/:slug`
- `GET /api/search?q=...`
- `GET /api/sitemap.xml` (et `/sitemap.xml`)
- `GET /api/rss.xml` (et `/rss.xml`)
- `GET /api/robots.txt` (et `/robots.txt`)

### Configuration Git dans Cloudflare (Workers Builds) — Backend

- **Root directory** : `backend`
- **Build command** : _(laisser vide ou `npm run check`)_
- **Deploy command** : `npx wrangler deploy`
- **Variables** : `NODE_VERSION=22`, `SITE_URL`, `ALLOWED_ORIGINS`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`

---

## 2. Déployer le Front-end (`codeblog-frontend`)

### Variables d'environnement du front-end

À configurer dans **Cloudflare Dashboard → Workers & Pages → codeblog-frontend → Settings → Variables and Secrets** (ou dans `front-end/.dev.vars` en local) :

| Variable                        | Type    | Exemple                        | Rôle                                                                                 |
| ------------------------------- | ------- | ------------------------------ | ------------------------------------------------------------------------------------ |
| `VITE_SITE_URL`                 | Build   | `https://votre-domaine.fr`     | URL canonique du site public                                                         |
| `SITE_URL`                      | Runtime | `https://votre-domaine.fr`     | URL canonique SSR côté serveur                                                       |
| `VITE_BACKEND_URL`              | Build   | `https://api.votre-domaine.fr` | URL du Worker backend déployé                                                        |
| `BACKEND_URL`                   | Runtime | `https://api.votre-domaine.fr` | URL du Worker backend pour le relais SSR (`/sitemap.xml`, `/rss.xml`, `/robots.txt`) |
| `VITE_SUPABASE_URL`             | Build   | `https://xxx.supabase.co`      | URL Supabase (utilisée par `/admin`, les avis et le repli SSR)                       |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Build   | `sb_publishable_...`           | Clé **publishable** Supabase uniquement                                              |

> **Sécurité :** ne placez jamais de clé `service_role` Supabase dans une variable `VITE_*` ni dans `wrangler.jsonc`.

### Option A — Cloudflare Workers avec Static Assets (recommandé)

```sh
cp front-end/.dev.vars.example front-end/.dev.vars
npm run build:frontend
npm run preview:frontend   # http://localhost:8788
npm run deploy:frontend    # Déploie uniquement le front-end
```

Dans **Cloudflare Workers Builds** (service séparé `codeblog-frontend`) :

- **Root directory** : `/`
- **Build command** : `npm run build:frontend`
- **Deploy command** : `npx wrangler deploy --config front-end/.output/server/wrangler.json`

### Option B — Cloudflare Pages (pour le front-end uniquement)

```sh
npm run build:frontend-pages
npm run deploy:frontend-pages
```

Dans **Cloudflare Pages** (**Create project → Connect to Git**) :

- **Build command** : `npm run build:frontend-pages`
- **Build output directory** : `front-end/dist`

---

## 3. Domaines personnalisés, SSL et Supabase Auth

1. Associez deux domaines/sous-domaines distincts dans Cloudflare :
   - `api.votre-domaine.fr` → Worker `codeblog-backend`
   - `votre-domaine.fr` → Worker/Pages `codeblog-frontend`
2. Réglez SSL/TLS sur **Full (strict)**.
3. Dans **Supabase → Authentication → URL Configuration** :
   - **Site URL** : `https://votre-domaine.fr`
   - **Redirect URLs** : `https://votre-domaine.fr/**` et `https://votre-domaine.fr/admin`.
4. Vérifiez après déploiement :
   - `https://api.votre-domaine.fr/health`
   - `https://api.votre-domaine.fr/api/articles`
   - `https://votre-domaine.fr/`
   - `https://votre-domaine.fr/sitemap.xml`
   - `https://votre-domaine.fr/rss.xml`
   - `https://votre-domaine.fr/robots.txt`

---

## 4. Workflows GitHub Actions séparés (optionnel)

Créez `CLOUDFLARE_API_TOKEN` et `CLOUDFLARE_ACCOUNT_ID` dans les secrets GitHub.

### `.github/workflows/deploy-backend.yml`

```yaml
name: Deploy Backend Worker
on:
  push:
    branches: [main]
    paths: ["backend/**", "package.json"]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - uses: cloudflare/wrangler-action@v3
        with:
          apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          accountId: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
          command: deploy --config backend/wrangler.jsonc
```

### `.github/workflows/deploy-frontend.yml`

```yaml
name: Deploy Frontend Worker
on:
  push:
    branches: [main]
    paths: ["front-end/**", "backend/src/**", "package.json"]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run build:frontend
        env:
          VITE_SITE_URL: ${{ vars.VITE_SITE_URL }}
          VITE_BACKEND_URL: ${{ vars.VITE_BACKEND_URL }}
          VITE_SUPABASE_URL: ${{ secrets.VITE_SUPABASE_URL }}
          VITE_SUPABASE_PUBLISHABLE_KEY: ${{ secrets.VITE_SUPABASE_PUBLISHABLE_KEY }}
      - uses: cloudflare/wrangler-action@v3
        with:
          apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          accountId: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
          command: deploy --config front-end/.output/server/wrangler.json
```
