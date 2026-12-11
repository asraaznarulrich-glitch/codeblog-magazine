import { createFileRoute } from "@tanstack/react-router";
import { Prose } from "@/components/blog/Layout";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/conditions")({
  head: () => ({ meta: seo("Conditions d'utilisation", "Conditions d'utilisation du blog Codeblog.") }),
  component: () => (
    <Prose title="Conditions d'utilisation">
      <p>En utilisant Codeblog, vous acceptez les présentes conditions. Le blog est actuellement accessible gratuitement.</p>
      <h2>Avis des lecteurs</h2>
      <p>Pour laisser un avis, un prénom et une adresse Gmail sont demandés. Votre adresse n'est jamais affichée publiquement. Les avis sont publiés directement ; l'auteur peut supprimer tout avis inapproprié.</p>
      <h2>Fichiers téléchargeables</h2>
      <p>Les fichiers proposés sont fournis pour un usage personnel, sauf mention contraire.</p>
      <h2>Évolution</h2>
      <p>Ces conditions peuvent être modifiées, notamment lors de l'arrivée de forfaits payants.</p>
    </Prose>
  ),
});
