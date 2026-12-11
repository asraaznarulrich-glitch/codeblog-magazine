import { createFileRoute } from "@tanstack/react-router";
import { Prose } from "@/components/blog/Layout";
import { seo } from "@/lib/seo";
import { CONTACT_EMAIL, LAST_UPDATE, SITE_OWNER } from "@/lib/site";

export const Route = createFileRoute("/droits-auteur")({
  head: () => ({ meta: seo("Droits d'auteur", "Propriété intellectuelle, citations, réutilisation et signalement des contenus de Codeblog.") }),
  component: () => (
    <Prose title="Droits d'auteur">
      <p className="text-sm text-muted-foreground">Dernière mise à jour : {LAST_UPDATE}</p>
      <h2>1. Titularité</h2>
      <p>Sauf mention contraire, l'ensemble des contenus de Codeblog (textes, articles, code, images, vidéos, enregistrements audio, documents PDF et autres fichiers, mise en page, logo et nom « Codeblog ») est la propriété exclusive de {SITE_OWNER} et est protégé par le Code de la propriété intellectuelle et les conventions internationales.</p>
      <h2>2. Ce qui est autorisé</h2>
      <p>Partager librement le lien d'un article ; citer de courts extraits à des fins de critique, d'information ou d'enseignement, avec mention claire de la source (« Codeblog ») et un lien vers l'article ; télécharger les fichiers pour votre usage personnel.</p>
      <h2>3. Ce qui est interdit sans autorisation écrite</h2>
      <p>Reproduire, copier, republier, traduire, modifier, vendre ou diffuser tout ou partie des contenus, notamment sur un autre site, une chaîne vidéo, un réseau social, une formation payante ou un jeu de données d'entraînement d'intelligence artificielle. Toute exploitation non autorisée constitue une contrefaçon (articles L.335-2 et suivants du Code de la propriété intellectuelle).</p>
      <h2>4. Extraits de code</h2>
      <p>Les courts extraits de code présentés dans les articles peuvent être utilisés dans vos propres projets, y compris commerciaux, sauf licence différente indiquée. Leur republication sous forme de tutoriel ou de compilation reste soumise à autorisation.</p>
      <h2>5. Contenus de tiers</h2>
      <p>Certains contenus (marques, logos, illustrations) appartiennent à leurs titulaires respectifs et sont cités à titre d'information. Les avis des lecteurs restent la propriété de leurs auteurs, qui en concèdent l'affichage selon les conditions d'utilisation.</p>
      <h2>6. Demande d'autorisation</h2>
      <p>Pour toute réutilisation, écrivez à <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary underline">{CONTACT_EMAIL}</a> en précisant le contenu et l'usage envisagé.</p>
      <h2>7. Signaler une atteinte à vos droits</h2>
      <p>Si vous estimez qu'un contenu publié sur Codeblog porte atteinte à vos droits, envoyez à la même adresse : vos coordonnées, le lien du contenu, la description des droits concernés et la justification de votre qualité de titulaire. Le contenu sera examiné et retiré promptement si la demande est fondée.</p>
    </Prose>
  ),
});
