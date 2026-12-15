# Roadmap Codeblog

- [x] Structure des pages (accueil, article, catégories, recherche, pages légales, partage)
- [x] Pages légales complètes (CGU, confidentialité, droits d'auteur) et page Partenariats
- [x] Script SQL complet (`backend/supabase/schema.sql`) pour le projet Supabase externe (`backend/src/supabase.ts`)
- [x] Espace auteur (`/admin`) : connexion Supabase Auth, éditeur mis en forme, brouillons, aperçu SERP, médias et pièces jointes
- [x] Avis écrits/vocaux (10 s – 5 min) avec note (1–5 étoiles) par article, réponses et suppression par l'auteur
- [x] Aperçu et téléchargement des fichiers ; sitemap.xml dynamique, robots.txt, JSON-LD et flux RSS `/rss.xml`
- [x] Bouton Menu en haut au centre (sans bouton « Publier » visible à côté)
- [ ] Exécuter `backend/supabase/schema.sql` sur l'instance Supabase et définir `VITE_SITE_URL` avec le domaine de production
