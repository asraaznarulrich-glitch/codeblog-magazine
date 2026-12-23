import { createFileRoute, Link } from "@tanstack/react-router";
import { Prose } from "@/components/blog/Layout";
import {
  buildBreadcrumbJsonLd,
  buildSeoHead,
  resolveOriginFromMatches,
  type BreadcrumbItem,
} from "@/lib/seo";
import { CONTACT_EMAIL, LAST_UPDATE, SITE_OWNER } from "@/lib/site";

const breadcrumbs: BreadcrumbItem[] = [
  { name: "Accueil", path: "/" },
  { name: "Clause de non-responsabilité", path: "/non-responsabilite" },
];

export const Route = createFileRoute("/non-responsabilite")({
  head: ({ matches }) => {
    const origin = resolveOriginFromMatches(matches);
    return buildSeoHead({
      title: "Clause de non-responsabilité",
      description:
        "Limites de responsabilité de Codeblog : informations, code, fichiers, liens externes, avis et disponibilité du site.",
      path: "/non-responsabilite",
      origin,
      jsonLd: [buildBreadcrumbJsonLd(origin, breadcrumbs)],
    });
  },
  component: () => (
    <Prose title="Clause de non-responsabilité" breadcrumbs={breadcrumbs}>
      <p className="text-sm text-muted-foreground">Dernière mise à jour : {LAST_UPDATE}</p>
      <p>
        La présente clause précise les limites dans lesquelles les contenus et services de Codeblog
        sont proposés. Elle complète les{" "}
        <Link to="/conditions" className="text-primary underline">
          Conditions générales d'utilisation
        </Link>{" "}
        et ne prive aucun utilisateur des droits impératifs dont il bénéficie en vertu de la loi
        applicable.
      </p>

      <h2 id="champ">1. Champ d'application</h2>
      <p>
        Cette clause s'applique à toute consultation du site Codeblog, à la lecture de ses articles,
        à l'utilisation des extraits de code, à la consultation ou au téléchargement des fichiers, à
        l'écoute des messages vocaux et à l'usage des liens de partage ou des liens vers des
        services tiers.
      </p>

      <h2 id="informatif">2. Contenus fournis à titre informatif</h2>
      <p>
        Les articles, tutoriels, analyses, exemples et fichiers publiés par {SITE_OWNER} ont une
        vocation générale d'information, de documentation et de partage d'expérience. Ils ne
        constituent ni un conseil professionnel personnalisé, ni une recommandation adaptée à votre
        situation particulière.
      </p>
      <p>
        Les contenus ne remplacent notamment pas l'avis d'un professionnel qualifié en matière
        juridique, financière, fiscale, médicale, de sécurité informatique ou de conformité. Avant
        toute décision importante, vous devez vérifier les informations utiles et solliciter, si
        nécessaire, un conseil indépendant.
      </p>

      <h2 id="opinions">3. Opinions et indépendance éditoriale</h2>
      <p>
        Les opinions exprimées dans les articles sont celles de leur auteur à la date de
        publication. Elles peuvent évoluer avec l'expérience, l'évolution des technologies ou la
        découverte de nouvelles informations. Une présentation favorable d'un outil ne garantit pas
        qu'il conviendra à vos besoins, à votre infrastructure ou à votre budget.
      </p>

      <h2 id="exactitude">4. Exactitude, actualité et exhaustivité</h2>
      <p>
        Un soin raisonnable est apporté à la préparation des contenus. Toutefois, malgré les
        vérifications effectuées, ils peuvent comporter des erreurs, des omissions, des imprécisions
        ou des références devenues obsolètes. Les logiciels, interfaces, prix, licences et
        documentation de services tiers évoluent sans que Codeblog en soit nécessairement informé.
      </p>
      <p>
        Aucune garantie expresse ou implicite n'est donnée quant à l'exactitude, l'actualité,
        l'exhaustivité ou l'adéquation des contenus à un objectif particulier. Les dates de
        publication ou de mise à jour doivent être prises en compte avant toute utilisation.
      </p>

      <h2 id="code">5. Extraits de code et expérimentations techniques</h2>
      <p>
        Les extraits de code, commandes, configurations et procédures sont fournis « en l'état », à
        titre d'exemple. Ils peuvent nécessiter une adaptation à votre environnement, à vos versions
        logicielles, à vos contraintes de sécurité et aux règles de votre organisation.
      </p>
      <p>
        Avant toute exécution, vous devez relire le code, en comprendre les effets, vérifier sa
        provenance, tester son comportement dans un environnement isolé et sauvegarder vos données.
        Il vous appartient notamment de contrôler les permissions demandées, les dépendances
        installées, les accès au réseau, les secrets utilisés et les opérations irréversibles.
      </p>
      <p>
        Codeblog ne garantit pas qu'un extrait sera exempt d'erreur, sécurisé, compatible avec votre
        système ou adapté à un environnement de production. L'Éditeur ne saurait répondre des
        conséquences d'une exécution effectuée sans vérification ou sans sauvegarde.
      </p>

      <h2 id="fichiers">6. Fichiers, téléchargements et contenus multimédias</h2>
      <p>
        Les images, vidéos, enregistrements audio, PDF et autres fichiers sont proposés pour
        faciliter la consultation et l'apprentissage. Leur disponibilité, leur compatibilité avec
        vos logiciels et leur absence de défauts ne sont pas garanties.
      </p>
      <p>
        Vous êtes responsable de la protection de votre appareil, de l'utilisation d'un antivirus à
        jour, de l'ouverture prudente des fichiers et du respect des licences associées. Un
        téléchargement ne vous confère aucun droit de redistribution ou d'exploitation commerciale,
        sauf mention écrite contraire.
      </p>

      <h2 id="liens-externes">7. Liens et services externes</h2>
      <p>
        Codeblog peut renvoyer vers des sites, outils, dépôts de code, plateformes de partage,
        réseaux sociaux ou services exploités par des tiers. Ces liens sont proposés pour votre
        commodité et ne valent pas contrôle, approbation ou garantie de leur contenu.
      </p>
      <p>
        L'Éditeur ne maîtrise pas les pratiques, la sécurité, la disponibilité ou les modifications
        de ces services. Vous les utilisez sous votre propre responsabilité et devez consulter leurs
        conditions et leurs politiques de confidentialité. La présence d'un lien ne crée aucune
        relation de mandat, de société ou de garantie entre Codeblog et le service concerné.
      </p>

      <h2 id="partenariats">8. Partenariats et contenus sponsorisés</h2>
      <p>
        Certains contenus peuvent être réalisés dans le cadre d'un partenariat. Ils sont alors
        identifiés comme tels. Un partenariat, un échange de liens, un test de produit ou la
        fourniture gratuite d'un accès ne garantit ni une opinion favorable ni la qualité future du
        produit présenté.
      </p>
      <p>
        Toute décision d'achat, d'abonnement ou d'utilisation d'un service partenaire vous
        appartient. Le contrat conclu avec un partenaire est régi par les conditions de ce
        partenaire ; Codeblog n'est pas partie à ce contrat sauf stipulation expresse.
      </p>

      <h2 id="avis">9. Avis, notes et messages des lecteurs</h2>
      <p>
        Les avis écrits ou vocaux et les notes reflètent exclusivement l'expérience et l'opinion de
        leurs auteurs. Ils ne constituent pas des déclarations de Codeblog et ne sont pas
        nécessairement vérifiés avant leur publication.
      </p>
      <p>
        Les moyennes affichées sont des indications calculées à partir des avis reçus pour chaque
        contenu ou fichier. Elles ne garantissent ni la qualité, ni l'utilité, ni l'adéquation du
        contenu à vos besoins. L'Éditeur peut supprimer un avis ou y répondre, sans que cette
        intervention vaille validation de son contenu.
      </p>

      <h2 id="disponibilite">10. Disponibilité et fonctionnement du Site</h2>
      <p>
        Le Site est fourni « en l'état » et « selon disponibilité ». Aucune garantie n'est donnée
        quant à un accès ininterrompu, à l'absence d'erreurs, à la compatibilité avec tous les
        appareils ou à la conservation permanente d'une adresse de page.
      </p>
      <p>
        Des interruptions peuvent survenir pour maintenance, mise à jour, incident, panne d'un
        prestataire, problème de réseau ou cas de force majeure. L'Éditeur ne garantit pas que tous
        les défauts seront corrigés ni qu'un contenu retiré pourra être restauré.
      </p>

      <h2 id="limitation">11. Limitation de responsabilité</h2>
      <p>
        Dans toute la mesure permise par la loi applicable, {SITE_OWNER} ne pourra être tenu
        responsable des pertes de données, pertes d'exploitation, interruptions d'activité,
        détériorations de matériel, dommages indirects ou conséquences résultant de l'utilisation ou
        de l'impossibilité d'utiliser le Site, ses contenus, ses fichiers ou un service tiers.
      </p>
      <p>
        Aucune disposition ne vise à exclure ou limiter une responsabilité qui ne peut légalement
        être exclue ou limitée, notamment en cas de dol, de faute lourde, d'atteinte à la personne
        ou lorsqu'une règle impérative de protection du consommateur le prévoit.
      </p>

      <h2 id="utilisateur">12. Responsabilité de l'utilisateur</h2>
      <p>
        Vous demeurez seul responsable de vos décisions, de vos installations, de vos sauvegardes,
        de la sécurité de vos équipements et de l'usage que vous faites des informations obtenues
        sur Codeblog. Vous devez respecter les lois, les droits des tiers et les licences
        applicables aux outils ou contenus que vous utilisez.
      </p>

      <h2 id="signalement">13. Signaler une erreur ou un contenu litigieux</h2>
      <p>
        Si vous constatez une erreur importante, un risque de sécurité, une atteinte aux droits d'un
        tiers ou un contenu manifestement illicite, écrivez à{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary underline">
          {CONTACT_EMAIL}
        </a>{" "}
        en indiquant l'adresse de la page, le passage concerné et les éléments permettant de
        vérifier votre signalement. Les demandes relatives à la propriété intellectuelle suivent
        également la procédure décrite sur la page{" "}
        <Link to="/droits-auteur" className="text-primary underline">
          Droits d'auteur
        </Link>
        .
      </p>

      <h2 id="droit-contact">14. Droit applicable et contact</h2>
      <p>
        La présente clause est régie par le droit français, sans préjudice des dispositions
        impératives applicables dans votre pays de résidence. Pour toute question, contactez{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary underline">
          {CONTACT_EMAIL}
        </a>
        .
      </p>
    </Prose>
  ),
});
