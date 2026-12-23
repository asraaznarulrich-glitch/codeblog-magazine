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
  { name: "Conditions d'utilisation", path: "/conditions" },
];

export const Route = createFileRoute("/conditions")({
  head: ({ matches }) => {
    const origin = resolveOriginFromMatches(matches);
    return buildSeoHead({
      title: "Conditions générales d'utilisation",
      description:
        "Conditions générales d'utilisation de Codeblog : accès, articles, fichiers, avis, partenariats, responsabilités et droits des utilisateurs.",
      path: "/conditions",
      origin,
      jsonLd: [buildBreadcrumbJsonLd(origin, breadcrumbs)],
    });
  },
  component: () => (
    <Prose title="Conditions générales d'utilisation" breadcrumbs={breadcrumbs}>
      <p className="text-sm text-muted-foreground">Dernière mise à jour : {LAST_UPDATE}</p>
      <p>
        Les présentes conditions générales d'utilisation (« CGU ») définissent les règles
        applicables à l'accès et à l'utilisation de Codeblog. Elles doivent être lues avec la{" "}
        <Link to="/confidentialite" className="text-primary underline">
          Politique de confidentialité
        </Link>
        , la page{" "}
        <Link to="/droits-auteur" className="text-primary underline">
          Droits d'auteur
        </Link>{" "}
        et la{" "}
        <Link to="/non-responsabilite" className="text-primary underline">
          Clause de non-responsabilité
        </Link>
        .
      </p>

      <h2 id="definitions">1. Définitions et champ d'application</h2>
      <p>
        Le « Site » désigne Codeblog, ses pages, articles et fonctionnalités accessibles en ligne.
        L'« Éditeur » désigne {SITE_OWNER}. Le terme « Utilisateur » désigne toute personne qui
        consulte le Site ou utilise l'une de ses fonctions.
      </p>
      <p>
        Les « Contenus » comprennent notamment les textes, extraits de code, images, vidéos,
        enregistrements audio, documents PDF et autres fichiers. Les « Avis » désignent les
        contributions écrites ou vocales et les notes publiées par les lecteurs.
      </p>
      <p>
        Les CGU s'appliquent à toute utilisation du Site, y compris gratuite et sans création de
        compte. Des conditions particulières peuvent compléter les présentes pour un partenariat,
        une licence ou une offre payante ; elles devront alors être acceptées séparément.
      </p>

      <h2 id="acceptation">2. Acceptation et capacité</h2>
      <p>
        L'utilisation du Site vaut acceptation des CGU dans leur version en ligne au jour de la
        visite. Si vous ne les acceptez pas, vous devez cesser d'utiliser le Site. Si vous utilisez
        le Site au nom d'une organisation, vous déclarez avoir le pouvoir de l'engager.
      </p>
      <p>
        La publication d'un avis est réservée aux personnes de 15 ans et plus. En dessous de cet
        âge, l'autorisation d'un parent ou du titulaire de l'autorité parentale est nécessaire.
      </p>

      <h2 id="objet">3. Objet du Site</h2>
      <p>
        Codeblog est un blog éditorial consacré au code, aux technologies et aux ressources
        numériques. Il ne constitue pas un réseau social. L'Éditeur sélectionne et publie les
        articles ; les lecteurs peuvent consulter les contenus, utiliser les fonctions de recherche
        et de partage, télécharger les fichiers proposés et laisser des avis selon les règles
        ci-dessous.
      </p>

      <h2 id="acces">4. Accès au Site et gratuité</h2>
      <p>
        Le Site est actuellement accessible gratuitement et sans compte lecteur. L'espace de
        publication est réservé à l'Éditeur ; aucune inscription publique ne permet de devenir
        auteur.
      </p>
      <p>
        Des contenus, fonctionnalités ou forfaits payants pourront être proposés ultérieurement.
        Leur prix, leur durée, leurs conditions de renouvellement et leurs modalités de résiliation
        seront présentés avant toute souscription. Aucun paiement ne pourra être exigé sans votre
        accord exprès. L'introduction éventuelle d'offres payantes ne modifie pas rétroactivement
        les contenus déjà consultés gratuitement.
      </p>
      <p>
        L'Éditeur s'efforce d'assurer un accès continu, mais peut interrompre tout ou partie du Site
        pour maintenance, sécurité, mise à jour, difficulté technique ou raison indépendante de sa
        volonté, sans préavis ni indemnité lorsque la loi le permet.
      </p>

      <h2 id="utilisation-code">5. Utilisation des articles et du code</h2>
      <p>
        Les contenus sont publiés à titre informatif et peuvent comporter des erreurs ou devenir
        obsolètes. Les conseils, configurations et extraits de code sont fournis « en l'état », sans
        garantie de résultat, de compatibilité ou d'adéquation à un usage particulier.
      </p>
      <p>
        Vous devez examiner et tester tout code avant de l'exécuter, notamment dans un environnement
        isolé, et effectuer les sauvegardes nécessaires. Vous restez responsable des commandes
        exécutées, des dépendances installées, des autorisations accordées et des conséquences sur
        vos systèmes ou données.
      </p>

      <h2 id="fichiers">6. Fichiers consultables et téléchargeables</h2>
      <p>
        Les fichiers intégrés aux articles peuvent être prévisualisés et, lorsqu'un bouton de
        téléchargement est proposé, téléchargés pour un usage personnel et non commercial, sauf
        licence différente expressément indiquée sur la page.
      </p>
      <p>
        La revente, la redistribution, la mise à disposition sur un autre service, la suppression
        des mentions de propriété ou l'utilisation dans une offre commerciale sont interdites sans
        autorisation écrite. Le téléchargement n'emporte aucune cession de propriété intellectuelle.
      </p>
      <p>
        Il vous appartient de vérifier la compatibilité des fichiers avec votre matériel et vos
        logiciels, de maintenir vos protections antivirus à jour et de conserver les sauvegardes
        utiles. Les limites de responsabilité sont précisées dans la{" "}
        <Link to="/non-responsabilite" className="text-primary underline">
          Clause de non-responsabilité
        </Link>
        .
      </p>

      <h2 id="publication-avis">7. Publication d'un avis</h2>
      <p>
        Pour laisser un avis, vous devez indiquer un prénom et une adresse Gmail valide. Seules les
        adresses Gmail sont acceptées. Votre adresse n'est jamais affichée publiquement ; votre
        prénom, votre note et le contenu de votre avis sont visibles des autres visiteurs.
      </p>
      <p>
        Un avis est soit écrit, soit enregistré oralement depuis le navigateur. Un message vocal
        doit durer au moins 10 secondes et au plus 5 minutes. Chaque avis comporte une note de 1 à 5
        étoiles. Les avis sont publiés directement, sans modération préalable.
      </p>
      <p>
        Chaque article ou fichier possède ses propres avis et sa propre note moyenne. La note
        attribuée à un contenu n'est pas reportée sur les autres contenus. Les moyennes sont
        indicatives et peuvent évoluer à mesure que des avis sont ajoutés ou supprimés.
      </p>

      <h2 id="engagements-avis">8. Engagements relatifs aux avis</h2>
      <p>En publiant un avis, vous déclarez :</p>
      <ul className="list-disc space-y-2 pl-6">
        <li>exprimer une opinion sincère fondée sur votre propre expérience ;</li>
        <li>être l'auteur du texte ou de l'enregistrement et disposer des droits nécessaires ;</li>
        <li>
          ne pas usurper l'identité d'une autre personne ni publier en son nom sans autorisation ;
        </li>
        <li>
          ne fournir aucune donnée personnelle d'un tiers et limiter les informations vous
          concernant à celles nécessaires ;
        </li>
        <li>ne pas recevoir d'avantage dissimulé en échange d'un avis ou d'une note.</li>
      </ul>
      <p>
        Sont notamment interdits les propos injurieux, diffamatoires, haineux, discriminatoires,
        obscènes, violents, harcelants, trompeurs ou contraires à la loi, ainsi que la publicité non
        sollicitée, les liens malveillants, les spams, les chaînes, les appels à la violence et les
        contenus portant atteinte à la vie privée ou à la propriété intellectuelle.
      </p>
      <p>
        Un enregistrement vocal rend votre voix accessible au public. Ne communiquez pas
        d'informations sensibles, de coordonnées privées, de secrets commerciaux ou de données
        concernant des tiers.
      </p>

      <h2 id="gestion-avis">9. Licence, gestion et suppression des avis</h2>
      <p>
        Vous conservez la propriété de votre avis. Vous accordez à l'Éditeur, pour le monde entier
        et pendant la durée légale de protection, une licence gratuite, non exclusive et sans droit
        de sous-licence commerciale indépendante, permettant de l'héberger, le reproduire, le lire,
        le diffuser et l'afficher sur le Site, notamment avec une réponse de l'Éditeur.
      </p>
      <p>
        L'Éditeur peut, sans obligation de surveillance générale ni modération préalable, supprimer
        à tout moment un avis qu'il estime contraire aux CGU, manifestement abusif ou susceptible
        d'engager sa responsabilité. Il peut également y répondre publiquement. Ces interventions ne
        signifient pas qu'il approuve les autres avis.
      </p>
      <p>
        Vous pouvez demander la suppression de votre propre avis ou signaler celui d'un tiers en
        écrivant à{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary underline">
          {CONTACT_EMAIL}
        </a>
        . La demande doit préciser la page, le prénom affiché, la date approximative et le motif du
        signalement.
      </p>

      <h2 id="propriete">10. Propriété intellectuelle</h2>
      <p>
        Le Site et ses contenus sont protégés par le droit de la propriété intellectuelle. Les
        autorisations et interdictions relatives aux citations, au code, aux fichiers, aux liens, à
        l'extraction automatisée et à l'entraînement de systèmes d'intelligence artificielle
        figurent sur la page{" "}
        <Link to="/droits-auteur" className="text-primary underline">
          Droits d'auteur
        </Link>
        .
      </p>

      <h2 id="partenariats">11. Partenariats et liens commerciaux</h2>
      <p>
        Les contenus sponsorisés ou réalisés avec un partenaire sont identifiés comme tels.
        L'existence d'un partenariat ne garantit ni la performance d'un produit, ni la conclusion
        d'un contrat avec son fournisseur. Les règles éditoriales et les engagements applicables
        sont décrits sur la page{" "}
        <Link to="/partenariats" className="text-primary underline">
          Partenariats
        </Link>
        .
      </p>

      <h2 id="liens-tiers">12. Liens et services tiers</h2>
      <p>
        Le Site peut contenir des liens vers des sites, outils, réseaux sociaux ou services
        exploités par des tiers. L'Éditeur n'en contrôle ni le contenu, ni la sécurité, ni la
        disponibilité. Votre relation avec ces services est régie par leurs propres conditions et
        politiques, et Codeblog n'est pas partie aux opérations que vous réalisez avec eux.
      </p>

      <h2 id="interdits">13. Comportements interdits</h2>
      <p>Il est notamment interdit de :</p>
      <ul className="list-disc space-y-2 pl-6">
        <li>
          contourner une mesure de sécurité, sonder une vulnérabilité sans autorisation ou perturber
          le fonctionnement du Site ;
        </li>
        <li>
          accéder à un espace réservé, à des données non publiques ou à des identifiants appartenant
          à autrui ;
        </li>
        <li>
          extraire massivement les contenus, utiliser des robots abusifs ou contourner les limites
          techniques ;
        </li>
        <li>
          publier des avis en masse, manipuler les notes ou organiser de fausses évaluations ;
        </li>
        <li>
          introduire un logiciel malveillant, usurper une identité ou utiliser le Site pour une
          activité illicite.
        </li>
      </ul>
      <p>
        L'Éditeur peut bloquer ou limiter l'accès d'un utilisateur, supprimer une contribution et
        conserver les éléments nécessaires à la gestion d'un incident ou aux obligations légales.
      </p>

      <h2 id="responsabilite">14. Responsabilité</h2>
      <p>
        Dans les limites autorisées par la loi, l'Éditeur ne saurait être tenu responsable des
        dommages directs ou indirects résultant de l'utilisation du Site, de l'interprétation des
        contenus, de l'exécution du code, du téléchargement des fichiers ou de l'utilisation de
        services tiers.
      </p>
      <p>
        Aucune clause n'exclut une responsabilité qui ne peut légalement être exclue, notamment en
        cas de faute lourde, de dol, d'atteinte à la personne ou de règle impérative de protection
        du consommateur. Le détail des avertissements figure dans la{" "}
        <Link to="/non-responsabilite" className="text-primary underline">
          Clause de non-responsabilité
        </Link>
        .
      </p>

      <h2 id="donnees">15. Données personnelles</h2>
      <p>
        Les catégories de données traitées, leurs finalités, leurs durées de conservation, les
        services destinataires et vos droits sont décrits dans la{" "}
        <Link to="/confidentialite" className="text-primary underline">
          Politique de confidentialité
        </Link>
        .
      </p>

      <h2 id="modification">16. Modification des CGU et évolution du Site</h2>
      <p>
        L'Éditeur peut modifier les CGU pour tenir compte d'une évolution du Site, de la loi ou de
        ses pratiques. La date de mise à jour figure en haut de cette page. La version applicable
        est celle accessible au jour de votre utilisation. Si une offre payante est concernée, les
        règles impératives relatives à l'information et à l'acceptation de ces modifications restent
        applicables.
      </p>
      <p>
        L'Éditeur peut également ajouter, modifier ou retirer une rubrique, un article, un fichier
        ou une fonctionnalité, sans que cela crée un droit au maintien définitif du service.
      </p>

      <h2 id="nullite">17. Nullité partielle, non-renonciation et intégralité</h2>
      <p>
        Si une stipulation est déclarée invalide ou inapplicable, les autres dispositions demeurent
        en vigueur dans la mesure permise par la loi. Le fait de ne pas invoquer immédiatement un
        droit ou une clause ne constitue pas une renonciation à ce droit.
      </p>
      <p>
        Les CGU et les documents auxquels elles renvoient forment l'accord applicable à
        l'utilisation gratuite du Site, sous réserve des conditions particulières acceptées pour un
        service déterminé.
      </p>

      <h2 id="litiges">18. Droit applicable et règlement des litiges</h2>
      <p>
        Les CGU sont régies par le droit français, sans priver les consommateurs des protections
        impératives de leur pays de résidence. En cas de difficulté, contactez d'abord l'Éditeur
        afin de rechercher une solution amiable.
      </p>
      <p>
        À défaut d'accord, toute juridiction compétente peut être saisie selon les règles
        applicables. Les consommateurs conservent la possibilité de recourir aux modes de médiation
        ou de règlement des litiges qui leur sont ouverts par la loi ; les coordonnées d'un
        médiateur seront communiquées lorsqu'une telle obligation est applicable à l'Éditeur.
      </p>

      <h2 id="contact">19. Contact</h2>
      <p>
        Pour toute question, réclamation ou demande concernant les CGU :{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary underline">
          {CONTACT_EMAIL}
        </a>
        .
      </p>
    </Prose>
  ),
});
