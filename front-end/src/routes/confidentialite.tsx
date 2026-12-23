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
  { name: "Politique de confidentialité", path: "/confidentialite" },
];

export const Route = createFileRoute("/confidentialite")({
  head: ({ matches }) => {
    const origin = resolveOriginFromMatches(matches);
    return buildSeoHead({
      title: "Politique de confidentialité",
      description:
        "Données traitées par Codeblog, avis écrits et vocaux, mesure d'audience, cookies, services tiers, conservation et droits RGPD.",
      path: "/confidentialite",
      origin,
      jsonLd: [buildBreadcrumbJsonLd(origin, breadcrumbs)],
    });
  },
  component: () => (
    <Prose title="Politique de confidentialité" breadcrumbs={breadcrumbs}>
      <p className="text-sm text-muted-foreground">Dernière mise à jour : {LAST_UPDATE}</p>
      <p>
        Cette politique explique quelles données personnelles sont traitées lorsque vous utilisez
        Codeblog, pour quelles raisons, pendant combien de temps et comment exercer vos droits. Elle
        est rédigée au regard du Règlement général sur la protection des données (RGPD) et de la loi
        Informatique et Libertés.
      </p>

      <h2 id="responsable">1. Responsable du traitement et contact</h2>
      <p>
        Le responsable du traitement est {SITE_OWNER}, éditeur de Codeblog. Pour toute question
        relative à vos données ou à cette politique, écrivez à{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary underline">
          {CONTACT_EMAIL}
        </a>
        .
      </p>

      <h2 id="donnees">2. Données concernées selon votre utilisation</h2>
      <p>
        La simple lecture des articles ne vous demande ni compte, ni nom, ni adresse e-mail. Des
        données techniques de visite sont néanmoins traitées pour la mesure d'audience, la sécurité
        et le fonctionnement du Site, comme décrit plus bas.
      </p>
      <p>
        Lorsque vous laissez un avis, sont traités : le prénom affiché, votre adresse Gmail, la note
        attribuée, le texte de l'avis ou l'enregistrement vocal, la date de publication et l'article
        ou fichier concerné. Lorsque vous écrivez à l'Éditeur, les données contenues dans votre
        message et vos échanges sont également traitées pour répondre à votre demande.
      </p>

      <h2 id="avis-ecrits">3. Avis écrits : données publiques et données privées</h2>
      <p>
        Votre prénom, votre note, votre texte et sa date de publication sont publics. Votre adresse
        Gmail est utilisée pour la gestion de l'avis, la prévention des abus et, si nécessaire, le
        contact avec vous ; elle n'est jamais affichée publiquement.
      </p>
      <p>
        N'incluez pas dans un avis de données inutiles ou sensibles, de coordonnées privées, de mots
        de passe, d'identifiants, ni de données concernant une autre personne sans fondement légal.
        Le caractère public de votre contribution doit être pris en compte avant son envoi.
      </p>

      <h2 id="avis-vocaux">4. Avis vocaux et protection de votre voix</h2>
      <p>
        Un avis vocal contient un enregistrement de votre voix, qui peut permettre de vous
        reconnaître. L'enregistrement est réalisé depuis votre navigateur avec votre autorisation
        d'accès au microphone. Il doit durer entre 10 secondes et 5 minutes.
      </p>
      <p>
        L'enregistrement publié est accessible aux visiteurs au même titre qu'un avis écrit. Évitez
        d'y prononcer votre nom complet, votre adresse, des informations de santé, des données
        bancaires ou toute information concernant un tiers. La voix n'est pas utilisée pour établir
        une empreinte biométrique ni pour vous identifier automatiquement.
      </p>

      <h2 id="finalites">5. Finalités et bases légales</h2>
      <p>Les traitements poursuivent les finalités suivantes :</p>
      <ul className="list-disc space-y-2 pl-6">
        <li>
          publier les avis et calculer une note moyenne distincte pour chaque article ou fichier :
          votre consentement, exprimé par l'envoi de la contribution ;
        </li>
        <li>
          répondre aux demandes, signalements et exercices de droits : l'intérêt légitime à gérer le
          Site et, selon le cas, le respect d'une obligation légale ;
        </li>
        <li>
          prévenir les abus, les spams, les atteintes aux droits et les incidents de sécurité :
          l'intérêt légitime de l'Éditeur à protéger le Site et ses utilisateurs ;
        </li>
        <li>
          mesurer l'audience, la performance et la fiabilité du Site : l'intérêt légitime à assurer
          et améliorer son fonctionnement, dans les conditions décrites ci-dessous ;
        </li>
        <li>
          gérer les demandes de partenariat : les mesures précontractuelles et l'intérêt légitime à
          échanger avec les professionnels qui contactent l'Éditeur.
        </li>
      </ul>
      <p>
        Lorsque le traitement repose sur votre consentement, vous pouvez le retirer pour l'avenir,
        sans remettre en cause la licéité des traitements déjà effectués.
      </p>

      <h2 id="conservation">6. Durées de conservation</h2>
      <p>
        Vos avis, le prénom associé et votre adresse Gmail sont conservés tant que l'avis reste en
        ligne. Ils sont supprimés sur demande, lorsque l'avis est retiré ou lors de la suppression
        du contenu concerné, sauf conservation plus limitée rendue nécessaire par une obligation
        légale, un litige ou un incident de sécurité.
      </p>
      <p>
        Les messages adressés à l'Éditeur sont conservés pendant le temps nécessaire au traitement
        de la demande et au suivi des échanges, puis supprimés ou archivés lorsque la loi ou la
        gestion d'un litige le justifie. Les demandes de partenariat sans suite ne sont pas
        conservées indéfiniment.
      </p>
      <p>
        Les durées propres aux statistiques de visite sont précisées dans la section suivante.
        Lorsque plusieurs finalités s'appliquent, la conservation la plus longue strictement
        nécessaire à l'une d'elles peut s'appliquer à un ensemble restreint de données.
      </p>

      <h2 id="statistiques">7. Statistiques de visite</h2>
      <p>
        Codeblog n'utilise ni traceur publicitaire ni outil d'analyse comportementale basé sur des
        cookies publicitaires. Des journaux techniques d'accès strictement nécessaires peuvent être
        traités par l'hébergeur technique du Site pour assurer la disponibilité, mesurer la charge
        du serveur et détecter d'éventuelles anomalies.
      </p>
      <p>
        Ces informations techniques (telles que les pages demandées, le code de réponse HTTP, la
        date et l'heure d'accès ou les caractéristiques générales du navigateur) ne servent pas à
        établir un profil publicitaire ni à vous suivre sur d'autres sites.
      </p>

      <h2 id="erreurs">8. Rapports d'erreurs techniques</h2>
      <p>
        Lorsqu'une erreur survient dans l'affichage ou le fonctionnement du Site, des informations
        techniques peuvent être enregistrées dans les journaux applicatifs pour permettre le
        diagnostic : message d'erreur, pile technique associée et adresse de la page concernée. Ces
        journaux ne sont pas destinés à contenir votre adresse Gmail ou le contenu de vos messages.
      </p>
      <p>
        Ces informations sont utilisées uniquement pour rétablir le fonctionnement et la sécurité du
        Site. Vous ne devez pas intégrer de données personnelles dans des champs ou contenus qui ne
        les demandent pas.
      </p>

      <h2 id="cookies">9. Cookies et stockage sur votre appareil</h2>
      <p>
        Notre hébergeur dépose un seul cookie strictement nécessaire. Il garantit que chaque page
        que vous chargez provient de la même version du Site. Il ne contient aucune information vous
        concernant et expire sous 7 jours.
      </p>
      <p>
        L'outil de mesure d'audience décrit ci-dessus n'utilise pas de cookie. Aucun cookie
        publicitaire ni cookie de réseau social n'est déposé par Codeblog. Les services externes que
        vous choisissez de consulter peuvent toutefois appliquer leurs propres règles après votre
        départ du Site.
      </p>

      <h2 id="prestataires">10. Prestataires techniques et services tiers</h2>
      <p>
        <strong>Hébergement applicatif :</strong> l'infrastructure d'hébergement du Site assure la
        mise en ligne des pages et le traitement des journaux techniques de sécurité et de
        diagnostic décrits ci-dessus.
      </p>
      <p>
        <strong>Base de données et fichiers :</strong> les articles, fichiers et avis sont hébergés
        au moyen de Supabase, prestataire technique agissant pour le compte de l'Éditeur. Les
        données nécessaires à l'affichage des contenus publics sont transmises lors du chargement
        des pages.
      </p>
      <p>
        <strong>Polices d'écriture :</strong> le Site charge ses polices depuis Google Fonts. Pour
        les afficher, votre navigateur transmet à Google votre adresse IP et des informations
        techniques telles que le navigateur et la page consultée. Google traite ces données selon sa
        propre politique de confidentialité.
      </p>
      <p>
        <strong>Boutons de partage :</strong> les boutons X, Facebook, LinkedIn et WhatsApp sont des
        liens. Lorsque vous cliquez, vous êtes redirigé vers le service choisi et l'adresse de la
        page ou le texte de partage peut lui être transmis. Ce service applique alors ses propres
        conditions et sa politique de confidentialité.
      </p>

      <h2 id="partenariats">11. Partenariats et statistiques communiquées</h2>
      <p>
        Aucune donnée personnelle individuelle des lecteurs n'est vendue ou transmise aux
        partenaires. Des statistiques globales peuvent être présentées à un partenaire, par exemple
        un nombre de visites ou de clics, sans liste de lecteurs, adresse e-mail ni information
        permettant de vous identifier.
      </p>
      <p>
        Si vous contactez directement un partenaire ou souscrivez à son offre, ce partenaire devient
        responsable de ses propres traitements. Consultez sa politique de confidentialité avant de
        lui communiquer des données.
      </p>

      <h2 id="transferts">12. Destinataires et transferts hors de l'Union européenne</h2>
      <p>
        Vos données ne sont ni vendues ni louées. Elles sont accessibles à l'Éditeur et, dans la
        limite nécessaire à leurs missions, aux prestataires techniques mentionnés dans cette
        politique. Elles peuvent aussi être communiquées à une autorité lorsque la loi l'exige ou
        pour faire valoir des droits.
      </p>
      <p>
        Certains prestataires peuvent traiter des données hors de l'Union européenne. Dans ce cas,
        les transferts doivent reposer sur un mécanisme prévu par le RGPD, tel qu'une décision
        d'adéquation, des clauses contractuelles types ou une autre garantie appropriée, selon le
        prestataire et le traitement concerné.
      </p>

      <h2 id="securite">13. Sécurité et incidents</h2>
      <p>
        Des mesures techniques et organisationnelles raisonnables sont mises en œuvre : connexion
        chiffrée, limitation des accès et recours à des prestataires spécialisés. Aucun système
        n'étant infaillible, une sécurité absolue ne peut être garantie.
      </p>
      <p>
        En cas de violation de données, l'Éditeur analyse l'incident, prend les mesures correctives
        appropriées et effectue les notifications requises par la loi lorsque les conditions sont
        remplies.
      </p>

      <h2 id="droits">14. Vos droits</h2>
      <p>
        Selon les conditions prévues par le RGPD, vous disposez d'un droit d'accès, de
        rectification, d'effacement, de limitation, d'opposition et de portabilité de vos données,
        ainsi que du droit de retirer votre consentement et de définir des directives sur le sort de
        vos données après votre décès.
      </p>
      <p>
        Pour exercer un droit, écrivez à{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary underline">
          {CONTACT_EMAIL}
        </a>{" "}
        en précisant votre demande. Pour un avis, utilisez si possible l'adresse Gmail employée lors
        de sa publication et indiquez la page, le prénom affiché et la date approximative. Une
        preuve raisonnable peut être demandée uniquement lorsque cela est nécessaire pour éviter la
        divulgation ou la modification de données par une personne non autorisée.
      </p>
      <p>
        Une réponse est apportée dans un délai d'un mois, sauf prolongation légalement prévue pour
        une demande complexe ou de multiples demandes. L'exercice de vos droits est gratuit, sauf
        exception permise par la loi en cas de demandes manifestement infondées ou excessives.
      </p>

      <h2 id="mineurs">15. Mineurs</h2>
      <p>
        Les avis sont réservés aux personnes de 15 ans et plus. En dessous de cet âge, l'accord d'un
        parent ou du titulaire de l'autorité parentale est nécessaire. Un parent peut contacter
        l'Éditeur pour demander la suppression de la contribution d'un mineur.
      </p>

      <h2 id="cnil">16. Réclamation auprès de la CNIL</h2>
      <p>
        Si vous estimez que vos droits ne sont pas respectés, vous pouvez introduire une réclamation
        auprès de la Commission nationale de l'informatique et des libertés (CNIL) sur{" "}
        <a
          href="https://www.cnil.fr"
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary underline"
        >
          www.cnil.fr
        </a>{" "}
        ou auprès de l'autorité de protection des données compétente dans votre pays.
      </p>

      <h2 id="modifications">17. Modifications de cette politique</h2>
      <p>
        Cette politique peut évoluer en cas de modification du Site, de ses prestataires, de la
        réglementation ou de l'introduction de forfaits payants. La date de mise à jour figure en
        haut de page. Les changements importants seront présentés de manière appropriée lorsque la
        loi l'exige.
      </p>

      <h2 id="documents-associes">18. Documents associés</h2>
      <p>
        Pour connaître les règles d'utilisation, de propriété intellectuelle et de responsabilité,
        consultez également les{" "}
        <Link to="/conditions" className="text-primary underline">
          Conditions générales d'utilisation
        </Link>
        , les{" "}
        <Link to="/droits-auteur" className="text-primary underline">
          Droits d'auteur
        </Link>{" "}
        et la{" "}
        <Link to="/non-responsabilite" className="text-primary underline">
          Clause de non-responsabilité
        </Link>
        .
      </p>
    </Prose>
  ),
});
