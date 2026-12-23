import { createFileRoute, Link } from "@tanstack/react-router";
import { Prose } from "@/components/blog/Layout";
import {
  buildBreadcrumbJsonLd,
  buildSeoHead,
  resolveOriginFromMatches,
  type BreadcrumbItem,
} from "@/lib/seo";
import { CONTACT_EMAIL, LAST_UPDATE, SITE_NAME } from "@/lib/site";

const breadcrumbs: BreadcrumbItem[] = [
  { name: "Accueil", path: "/" },
  { name: "S'abonner", path: "/abonnement" },
  { name: "Politique d'adhésion", path: "/politique-adhesion" },
];

export const Route = createFileRoute("/politique-adhesion")({
  head: ({ matches }) => {
    const origin = resolveOriginFromMatches(matches);
    return buildSeoHead({
      title: "Politique d'adhésion",
      description:
        "Politique d'adhésion aux forfaits Codeblog : inscription, activation, facturation mensuelle ou annuelle, changement de forfait, résiliation et protection des données.",
      path: "/politique-adhesion",
      origin,
      jsonLd: [buildBreadcrumbJsonLd(origin, breadcrumbs)],
    });
  },
  component: () => (
    <Prose title="Politique d'adhésion" breadcrumbs={breadcrumbs}>
      <p className="text-sm text-muted-foreground">Dernière mise à jour : {LAST_UPDATE}</p>
      <p>
        La présente politique d'adhésion encadre la souscription aux forfaits proposés sur la page{" "}
        <Link to="/abonnement" className="text-primary underline">
          S'abonner
        </Link>{" "}
        de {SITE_NAME}. Elle complète nos{" "}
        <Link to="/conditions" className="text-primary underline">
          Conditions d'utilisation
        </Link>
        , notre{" "}
        <Link to="/confidentialite" className="text-primary underline">
          Politique de confidentialité
        </Link>{" "}
        et la page{" "}
        <Link to="/droits-auteur" className="text-primary underline">
          Droits d'auteur
        </Link>
        .
      </p>

      <h2 id="objet">1. Objet et champ d'application</h2>
      <p>
        L'adhésion permet au lecteur de choisir un niveau d'accès et de suivi éditorial adapté à ses
        besoins. Toute inscription ou demande de souscription effectuée depuis {SITE_NAME} implique
        l'acceptation sans réserve de la présente politique.
      </p>

      <h2 id="forfaits">2. Les 5 forfaits d'adhésion</h2>
      <p>{SITE_NAME} propose cinq formules distinctes :</p>
      <ul className="list-disc space-y-1.5 pl-6">
        <li>
          <strong>Découverte (gratuit)</strong> : lecture des articles publics, newsletter
          hebdomadaire, flux RSS et dépôt d'avis.
        </li>
        <li>
          <strong>Lecteur</strong> : accès complet aux archives éditoriales, choix libre de la
          fréquence d'envoi et suivi des rubriques favorites.
        </li>
        <li>
          <strong>Développeur</strong> : guides PDF, fiches techniques téléchargeables, extraits de
          code commentés et alertes ciblées par thème.
        </li>
        <li>
          <strong>Pro</strong> : études de cas d'architecture approfondies, ressources audio/vidéo,
          accès anticipé aux grands dossiers et support prioritaire.
        </li>
        <li>
          <strong>Équipe</strong> : accès partagé jusqu'à 10 lecteurs d'une même organisation,
          partage interne des ressources et interlocuteur dédié.
        </li>
      </ul>
      <p>
        Pour comparer ces formules en détail, consultez le guide{" "}
        <Link to="/abonnement" hash="choisir-un-plan" className="text-primary underline">
          Pourquoi choisir un plan plutôt que l'autre
        </Link>{" "}
        ainsi que le{" "}
        <Link to="/abonnement" hash="comparatif" className="text-primary underline">
          tableau comparatif des forfaits
        </Link>
        .
      </p>

      <h2 id="inscription">3. Inscription et activation</h2>
      <p>
        Le forfait <strong>Découverte</strong> est gratuit et actif dès validation du formulaire
        d'inscription. Pour les forfaits payants (<em>Lecteur</em>, <em>Développeur</em>,{" "}
        <em>Pro</em> et <em>Équipe</em>), aucun débit bancaire n'est effectué automatiquement depuis
        le site : la demande est enregistrée avec le forfait et le cycle choisis, puis la rédaction
        communique par e-mail les modalités de règlement et d'activation.
      </p>
      <p>
        Chaque adhérent s'engage à fournir une adresse e-mail exacte et à en informer la rédaction
        en cas de changement afin de continuer à recevoir ses publications et notifications.
      </p>

      <h2 id="facturation">4. Cycle mensuel et cycle annuel</h2>
      <p>
        Les forfaits payants sont proposés selon deux cycles : <strong>mensuel</strong> (sans
        engagement de durée longue) ou <strong>annuel</strong> (avec une remise de 20 % par rapport
        au tarif mensuel équivalent). Les tarifs affichés sont indiqués en euros sur la page{" "}
        <Link to="/abonnement" hash="forfaits" className="text-primary underline">
          Nos 5 forfaits
        </Link>
        .
      </p>
      <p>
        Toute évolution tarifaire éventuelle est annoncée par e-mail avant renouvellement et ne
        s'applique jamais rétroactivement à une période déjà confirmée.
      </p>

      <h2 id="evolution">5. Changement de forfait et préférences</h2>
      <p>
        Un adhérent peut passer d'un forfait à un autre (évolution vers une formule supérieure ou
        retour vers une formule inférieure) ou modifier sa fréquence d'envoi et ses rubriques
        favorites à tout moment en écrivant à{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary underline">
          {CONTACT_EMAIL}
        </a>
        .
      </p>

      <h2 id="resiliation">6. Résiliation et désabonnement</h2>
      <p>
        La résiliation d'un forfait ou la désinscription de la newsletter peut être demandée à tout
        moment par simple e-mail à{" "}
        <a
          href={`mailto:${CONTACT_EMAIL}?subject=D%C3%A9sabonnement%20Codeblog`}
          className="text-primary underline"
        >
          {CONTACT_EMAIL}
        </a>
        . La demande est traitée dans les meilleurs délais et entraîne l'arrêt des envois éditoriaux
        liés au compte concerné.
      </p>
      <p>
        Le lecteur reste libre de continuer à suivre gratuitement les publications publiques de{" "}
        {SITE_NAME} via le{" "}
        <a href="/rss.xml" className="text-primary underline">
          flux RSS
        </a>
        .
      </p>

      <h2 id="usage-equipe">7. Usages autorisés et forfait Équipe</h2>
      <p>
        Les forfaits individuels (<em>Découverte</em>, <em>Lecteur</em>, <em>Développeur</em> et{" "}
        <em>Pro</em>) sont strictement réservés à un seul lecteur. Le forfait{" "}
        <strong>Équipe</strong> autorise le partage interne des guides, fiches PDF et ressources
        éditoriales jusqu'à 10 collaborateurs appartenant à la même organisation.
      </p>
      <p>
        La redistribution publique, la revente, l'extraction automatisée ou la mise à disposition
        libre de contenus réservés aux abonnés sur des plateformes externes demeurent interdites,
        conformément à la page{" "}
        <Link to="/droits-auteur" className="text-primary underline">
          Droits d'auteur
        </Link>
        .
      </p>

      <h2 id="donnees">8. Protection des données personnelles</h2>
      <p>
        Les informations recueillies lors de l'adhésion (adresse e-mail, prénom ou organisation
        facultatif, forfait, cycle, fréquence et rubriques choisies) sont utilisées uniquement pour
        gérer votre abonnement et vous transmettre les contenus correspondants. Elles ne sont ni
        exposées publiquement ni revendues à des tiers.
      </p>
      <p>
        Conformément au RGPD, vous disposez d'un droit d'accès, de rectification, d'opposition et de
        suppression sur vos données. Les modalités complètes figurent dans notre{" "}
        <Link to="/confidentialite" className="text-primary underline">
          Politique de confidentialité
        </Link>
        .
      </p>

      <h2 id="modifications-contact">9. Modifications et contact</h2>
      <p>
        La rédaction peut mettre à jour la présente politique d'adhésion pour refléter l'évolution
        des forfaits ou des obligations légales. La date de dernière mise à jour figure toujours en
        haut de cette page. Pour toute question relative à votre adhésion, écrivez à{" "}
        <a
          href={`mailto:${CONTACT_EMAIL}?subject=Politique%20d%27adh%C3%A9sion`}
          className="text-primary underline"
        >
          {CONTACT_EMAIL}
        </a>
        .
      </p>
    </Prose>
  ),
});
