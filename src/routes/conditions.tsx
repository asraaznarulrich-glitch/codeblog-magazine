import { createFileRoute, Link } from "@tanstack/react-router";
import { Prose } from "@/components/blog/Layout";
import { seo } from "@/lib/seo";
import { CONTACT_EMAIL, LAST_UPDATE, SITE_OWNER } from "@/lib/site";

export const Route = createFileRoute("/conditions")({
  head: () => ({ meta: seo("Conditions d'utilisation", "Conditions générales d'utilisation du blog Codeblog : accès, avis, fichiers, responsabilités.") }),
  component: () => (
    <Prose title="Conditions générales d'utilisation">
      <p className="text-sm text-muted-foreground">Dernière mise à jour : {LAST_UPDATE}</p>
      <h2>1. Objet</h2>
      <p>Les présentes conditions générales d'utilisation (« CGU ») encadrent l'accès et l'utilisation du blog Codeblog (le « Site »), édité par {SITE_OWNER} (l'« Éditeur »). Toute visite du Site vaut acceptation pleine et entière des CGU. Si vous ne les acceptez pas, veuillez ne pas utiliser le Site.</p>
      <h2>2. Accès au Site</h2>
      <p>Le Site est accessible gratuitement, sans création de compte. L'Éditeur se réserve le droit de proposer ultérieurement des contenus ou services payants ; les conditions applicables seront alors portées à votre connaissance avant toute souscription, et aucune somme ne vous sera demandée sans votre accord exprès.</p>
      <p>L'Éditeur s'efforce d'assurer un accès continu au Site mais ne peut le garantir. Il peut suspendre, limiter ou interrompre l'accès, notamment pour maintenance, sans préavis ni indemnité.</p>
      <h2>3. Contenus publiés</h2>
      <p>Les articles et fichiers (textes, images, vidéos, audio, PDF et autres documents) sont publiés par l'Éditeur à titre informatif. Malgré le soin apporté, ils peuvent contenir des erreurs ou devenir obsolètes. Le code et les conseils partagés sont fournis « en l'état », sans garantie d'adéquation à un usage particulier : vous les utilisez sous votre seule responsabilité.</p>
      <h2>4. Fichiers téléchargeables</h2>
      <p>Les fichiers proposés au téléchargement sont réservés à un usage personnel et non commercial, sauf licence contraire indiquée sur la page concernée. Leur revente, redistribution ou mise à disposition sur un autre service est interdite. Il vous appartient de disposer d'un équipement et d'un antivirus à jour.</p>
      <h2>5. Avis des lecteurs</h2>
      <p>Vous pouvez publier un avis écrit ou vocal (de 10 secondes à 5 minutes), accompagné d'une note de 1 à 5 étoiles, en indiquant un prénom et une adresse Gmail. Votre adresse n'est jamais affichée publiquement. Les avis sont publiés immédiatement, sans modération préalable.</p>
      <p>En publiant un avis, vous vous engagez à ce qu'il soit sincère et respectueux, et qu'il ne contienne aucun propos injurieux, diffamatoire, haineux, discriminatoire, obscène, violent, publicitaire ou contraire à la loi, ni aucune donnée personnelle d'un tiers, ni aucun contenu dont vous ne détenez pas les droits. Vous êtes seul responsable de vos avis.</p>
      <p>Vous accordez à l'Éditeur, pour la durée de protection légale et pour le monde entier, une licence gratuite et non exclusive pour reproduire et afficher votre avis sur le Site. L'Éditeur peut supprimer à tout moment, sans justification, tout avis qu'il juge contraire aux présentes CGU, et peut y répondre publiquement.</p>
      <h2>6. Comportements interdits</h2>
      <p>Il est interdit de tenter de porter atteinte au fonctionnement du Site, d'y accéder de manière frauduleuse, d'en extraire massivement le contenu par des moyens automatisés, d'usurper l'identité d'autrui ou de publier des avis en masse ou de manière trompeuse.</p>
      <h2>7. Propriété intellectuelle</h2>
      <p>Les contenus du Site sont protégés. Les règles de réutilisation sont détaillées sur la page <Link to="/droits-auteur" className="text-primary underline">Droits d'auteur</Link>.</p>
      <h2>8. Liens externes</h2>
      <p>Le Site peut contenir des liens vers des sites tiers, y compris des partenaires. L'Éditeur n'exerce aucun contrôle sur ces sites et décline toute responsabilité quant à leur contenu.</p>
      <h2>9. Responsabilité</h2>
      <p>Dans les limites autorisées par la loi, l'Éditeur ne saurait être tenu responsable des dommages directs ou indirects résultant de l'utilisation du Site, des contenus ou des fichiers téléchargés, ni d'une indisponibilité du Site.</p>
      <h2>10. Données personnelles</h2>
      <p>Le traitement de vos données est décrit dans la <Link to="/confidentialite" className="text-primary underline">Politique de confidentialité</Link>.</p>
      <h2>11. Modification des CGU</h2>
      <p>L'Éditeur peut modifier les CGU à tout moment. La version applicable est celle en ligne au jour de votre visite.</p>
      <h2>12. Droit applicable et litiges</h2>
      <p>Les CGU sont régies par le droit français. En cas de litige, une solution amiable sera recherchée en priorité. À défaut, les tribunaux compétents seront saisis, sous réserve des règles protectrices applicables aux consommateurs.</p>
      <h2>13. Contact</h2>
      <p>Pour toute question : <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary underline">{CONTACT_EMAIL}</a>.</p>
    </Prose>
  ),
});
