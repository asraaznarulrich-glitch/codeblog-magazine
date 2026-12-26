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
      <p className="rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm text-foreground">
        <strong>Information :</strong> les nouvelles inscriptions et souscriptions sont actuellement
        bloquées et fermées au public. Pour toute demande, écrivez à{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary underline">
          {CONTACT_EMAIL}
        </a>
        .
      </p>
      <p>
        La présente politique d'adhésion encadre la souscription aux forfaits de {SITE_NAME}. Elle
        complète nos{" "}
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

      <h2 id="forfaits">2. Module gratuit séparé et 4 forfaits payants</h2>
      <p>
        {SITE_NAME} sépare strictement l'<strong>accès gratuit</strong> (module indépendant
        Découverte) des <strong>4 forfaits payants</strong> gérés dans leur propre parcours de
        souscription (actuellement fermé au public) :
      </p>
      <ul className="list-disc space-y-1.5 pl-6">
        <li>
          <strong>Module gratuit — Découverte (0 €)</strong> : lecture des articles publics récents
          (30 derniers jours), résumé hebdomadaire fixe et flux RSS public, sans archives, sans PDF
          ni support dédié.
        </li>
        <li>
          <strong>Lecteur (7 €/mois · 67 €/an)</strong> : 100 % des archives éditoriales, fréquence
          au choix, alertes ciblées par rubrique, lecture sans pub et support sous 72 h.
        </li>
        <li>
          <strong>Développeur (15 €/mois · 144 €/an)</strong> : tout Lecteur plus 20 guides
          PDF/mois, extraits de code commentés, checklists d'audit et support sous 24 h ouvrées.
        </li>
        <li>
          <strong>Pro (35 €/mois · 336 €/an)</strong> : tout Développeur plus téléchargements
          illimités, études de cas d'architecture, audio/vidéo et ateliers, accès anticipé 7 jours,
          1 Q&amp;A asynchrone/mois et support sous 12 h ouvrées.
        </li>
        <li>
          <strong>Équipe (99 €/mois · 950 €/an)</strong> : tout Pro pour 10 collaborateurs, licence
          de partage interne, atelier privé trimestriel de 60 min, 2 sujets prioritaires/trimestre
          et interlocuteur dédié (SLA 4 h ouvrées).
        </li>
      </ul>
      <p>
        Les pages publiques d'inscription et de comparaison sont actuellement verrouillées. Pour
        toute question sur une offre existante, écrivez à{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary underline">
          {CONTACT_EMAIL}
        </a>
        .
      </p>

      <h2 id="inscription">3. Inscription et activation</h2>
      <p>
        Lorsque le module gratuit <strong>Découverte</strong> est ouvert, l'inscription est active
        dès validation. Pour les 4 forfaits payants (<em>Lecteur</em>, <em>Développeur</em>,{" "}
        <em>Pro</em> et <em>Équipe</em>), aucun débit bancaire n'est effectué automatiquement en
        ligne : la demande est enregistrée avec le forfait et le cycle choisis, puis la rédaction
        communique par e-mail les modalités de règlement et d'activation. Ces parcours sont
        actuellement bloqués et fermés aux nouvelles inscriptions.
      </p>
      <p>
        Chaque adhérent s'engage à fournir une adresse e-mail exacte et à en informer la rédaction
        en cas de changement afin de continuer à recevoir ses publications et notifications.
      </p>

      <h2 id="facturation">4. Cycle mensuel et cycle annuel</h2>
      <p>
        Les forfaits payants sont proposés selon deux cycles : <strong>mensuel</strong> (sans
        engagement de durée longue) ou <strong>annuel</strong> (avec une remise de 20 % par rapport
        au tarif mensuel équivalent). Les tarifs applicables sont indiqués en euros dans la section
        2 ci-dessus.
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
