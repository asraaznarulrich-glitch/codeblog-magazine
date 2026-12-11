# Codeblog Magazine

Construis Codeblog avec le style magazine épuré bleu, en commençant par la structure des pages et la connexion de mon projet Supabase.

Codeblog est un blog (pas un réseau social), entièrement en français, gratuit pour l'instant (des forfaits payants viendront plus tard, quand les visites augmenteront).

Auteur : moi seul. Je publie des articles avec un texte mis en forme et des fichiers intégrés (images, vidéos, audio, PDF et autres fichiers numériques), une image de couverture, des brouillons, des catégories et des tags. Je peux gérer les avis (en supprimer, y répondre).

Lecteurs : ils lisent les articles (page d'accueil avec les derniers articles, une page par article, catégories, recherche), voient un aperçu des fichiers et peuvent les télécharger. Ils laissent des avis sans créer de compte : un prénom et une adresse Gmail suffisent (seules les adresses Gmail sont acceptées, et l'adresse n'est jamais affichée publiquement). Un avis est soit écrit, soit oral (message vocal enregistré depuis le navigateur, minimum 10 secondes, maximum 5 minutes). Les avis sont publiés directement. Chaque avis contient une note (par exemple 1 à 5 étoiles), et chaque fichier/contenu est évalué séparément : il a sa propre note moyenne et ses propres avis.

Aussi : bon référencement Google, liens de partage, pages légales (conditions d'utilisation, droits d'auteur).

Design : magazine épuré — fond blanc, grandes images, typographie élégante très lisible, bleu comme couleur principale.

Base de données : utiliser mon propre projet Supabase, pas Lovable Cloud (n'active pas Lovable Cloud). URL du projet : https://ewohoqtpwarempsglefq.supabase.co (clé publishable : sb_publishable_giiyB6u5W0d0YtxAwBO3Qw_NEQYSDW4). Je connecterai le projet via Settings → General → External Supabase → Connect. Une fois connecté, créer toutes les tables et tous les espaces de stockage nécessaires (articles, catégories, tags, fichiers, avis, notes, réponses, images, vidéos, documents, messages vocaux).

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/a0531e3a-3cbf-4fe2-b8c1-7ce0e7a84327).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
