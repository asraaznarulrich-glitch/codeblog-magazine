import { createFileRoute } from "@tanstack/react-router";
import { Prose } from "@/components/blog/Layout";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/droits-auteur")({
  head: () => ({ meta: seo("Droits d'auteur", "Droits d'auteur et réutilisation des contenus de Codeblog.") }),
  component: () => (
    <Prose title="Droits d'auteur">
      <p>L'ensemble des textes, images, vidéos, audios et documents publiés sur Codeblog est protégé par le droit d'auteur.</p>
      <h2>Réutilisation</h2>
      <p>Toute reproduction ou diffusion, totale ou partielle, sans autorisation écrite préalable est interdite. Le partage d'un lien vers un article est libre.</p>
      <h2>Signalement</h2>
      <p>Si vous estimez qu'un contenu porte atteinte à vos droits, contactez l'auteur pour qu'il soit retiré.</p>
    </Prose>
  ),
});
