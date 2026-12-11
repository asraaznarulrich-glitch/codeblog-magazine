import { createFileRoute } from "@tanstack/react-router";
import { Prose } from "@/components/blog/Layout";
import { seo } from "@/lib/seo";
import { CONTACT_EMAIL, LAST_UPDATE, SITE_OWNER } from "@/lib/site";

export const Route = createFileRoute("/confidentialite")({
  head: () => ({ meta: seo("Politique de confidentialité", "Comment Codeblog collecte, utilise et protège vos données personnelles, et quels sont vos droits.") }),
  component: () => (
    <Prose title="Politique de confidentialité">
      <p className="text-sm text-muted-foreground">Dernière mise à jour : {LAST_UPDATE}</p>
      <p>Cette politique explique quelles données personnelles sont traitées lorsque vous utilisez Codeblog, pourquoi, combien de temps, et quels sont vos droits, conformément au Règlement général sur la protection des données (RGPD) et à la loi Informatique et Libertés.</p>
      <h2>1. Responsable du traitement</h2>
      <p>{SITE_OWNER}, éditeur de Codeblog. Contact : <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary underline">{CONTACT_EMAIL}</a>.</p>
      <h2>2. Données collectées lorsque vous laissez un avis</h2>
      <p>Prénom, adresse Gmail, note, texte de l'avis ou enregistrement vocal, date de publication et contenu concerné. Votre prénom, votre note et votre avis sont publics ; votre adresse e-mail ne l'est jamais. Un enregistrement vocal contient votre voix : n'y mentionnez pas d'informations sensibles.</p>
      <p>Finalités : publier votre avis, calculer la note moyenne des contenus, limiter les abus et, si nécessaire, vous contacter au sujet de votre avis. Base légale : votre consentement, exprimé par l'envoi de l'avis, et l'intérêt légitime de l'Éditeur à prévenir les abus.</p>
      <p>Durée : vos avis sont conservés tant qu'ils restent en ligne ; ils sont supprimés, avec votre adresse, sur simple demande ou lors de la suppression du contenu concerné.</p>
      <h2>3. Statistiques de visite</h2>
      <p>Nous mesurons l'audience du Site avec l'outil d'analyse de notre hébergeur, Lovable. Il n'utilise aucun cookie, n'enregistre rien sur votre appareil, ne conserve pas les adresses IP et ne permet pas de vous identifier. Lovable collecte ces données pour nous. <a href="https://lovable.dev/privacy" target="_blank" rel="noopener noreferrer" className="text-primary underline">La politique de confidentialité de Lovable</a> explique comment il les traite.</p>
      <p>Il enregistre : les pages visitées, le site d'où vous venez, votre pays, votre navigateur, votre système d'exploitation et votre type d'appareil, la durée de visite, la vitesse de chargement des pages, les erreurs, ainsi que les clics. Les données détaillées sont conservées 90 jours et les résumés quotidiens un an.</p>
      <p>Nous enregistrons les clics et autres actions pour chaque visiteur, sauf si votre navigateur envoie un signal Global Privacy Control. Nous comptons des statistiques de visite de base pour chaque visiteur : pages visitées, temps passé, vitesse des pages et erreurs. Cela n'utilise aucun cookie et ne vous identifie pas.</p>
      <h2>4. Cookies</h2>
      <p>Notre hébergeur dépose un seul cookie strictement nécessaire. Il garantit que chaque page que vous chargez provient de la même version du Site. Il ne contient aucune information vous concernant et expire sous 7 jours. Aucun cookie publicitaire ni de traçage n'est utilisé.</p>
      <h2>5. Services tiers</h2>
      <p>Polices d'écriture : le Site charge ses polices depuis Google Fonts (Google). Pour les afficher, votre navigateur transmet à Google votre adresse IP et des informations techniques (navigateur, page). Voir la politique de confidentialité de Google.</p>
      <p>Stockage : les articles, fichiers et avis sont hébergés par Supabase, prestataire technique agissant pour le compte de l'Éditeur.</p>
      <p>Partage : lorsque vous cliquez sur un bouton de partage (X, Facebook, LinkedIn, WhatsApp), vous êtes redirigé vers ce service, qui applique sa propre politique.</p>
      <h2>6. Destinataires et transferts</h2>
      <p>Vos données ne sont ni vendues ni louées. Elles ne sont accessibles qu'à l'Éditeur et à ses prestataires techniques, dans la limite nécessaire. Certains prestataires peuvent traiter des données hors de l'Union européenne ; ces transferts s'appuient sur les garanties prévues par le RGPD, telles que les clauses contractuelles types.</p>
      <h2>7. Sécurité</h2>
      <p>Des mesures techniques et organisationnelles raisonnables sont mises en œuvre pour protéger vos données (connexion chiffrée, accès restreint). Aucun système n'étant infaillible, une sécurité absolue ne peut être garantie.</p>
      <h2>8. Vos droits</h2>
      <p>Vous disposez d'un droit d'accès, de rectification, d'effacement, de limitation, d'opposition et de portabilité de vos données, ainsi que du droit de retirer votre consentement à tout moment et de définir des directives sur le sort de vos données après votre décès. Pour les exercer, écrivez à <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary underline">{CONTACT_EMAIL}</a> depuis l'adresse utilisée. Une réponse vous sera apportée dans un délai d'un mois.</p>
      <p>Vous pouvez aussi introduire une réclamation auprès de la CNIL (www.cnil.fr).</p>
      <h2>9. Mineurs</h2>
      <p>Les avis sont réservés aux personnes de 15 ans et plus. En dessous, l'accord d'un parent est nécessaire.</p>
      <h2>10. Modifications</h2>
      <p>Cette politique peut évoluer, notamment lors de l'arrivée de forfaits payants. La date de mise à jour figure en haut de page.</p>
    </Prose>
  ),
});
