import { createFileRoute } from "@tanstack/react-router";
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
  { name: "Droits d'auteur", path: "/droits-auteur" },
];

export const Route = createFileRoute("/droits-auteur")({
  head: ({ matches }) => {
    const origin = resolveOriginFromMatches(matches);
    return buildSeoHead({
      title: "Droits d'auteur",
      description:
        "Propriété intellectuelle de Codeblog : citations, extraits de code, fichiers, réutilisation, extraction automatisée et signalement.",
      path: "/droits-auteur",
      origin,
      jsonLd: [buildBreadcrumbJsonLd(origin, breadcrumbs)],
    });
  },
  component: () => (
    <Prose title="Droits d'auteur" breadcrumbs={breadcrumbs}>
      <p className="text-sm text-muted-foreground">Dernière mise à jour : {LAST_UPDATE}</p>
      <p>
        La présente page précise les droits applicables aux contenus publiés sur Codeblog et les
        usages autorisés. Elle ne limite pas les exceptions et droits impératifs reconnus par la
        loi, notamment les exceptions de citation, de critique, d'enseignement ou de recherche
        lorsque leurs conditions sont réunies.
      </p>

      <h2 id="titulaire">1. Titulaire des droits</h2>
      <p>
        Sauf mention contraire, l'ensemble des contenus originaux de Codeblog est la propriété de{" "}
        {SITE_OWNER} ou est publié avec l'autorisation de leurs titulaires. Ces contenus sont
        protégés par le Code de la propriété intellectuelle, le droit des marques lorsqu'il
        s'applique et les conventions internationales.
      </p>
      <p>
        Cette protection couvre notamment les articles, titres et formulations originales,
        illustrations, photographies, vidéos, enregistrements audio, documents PDF, présentations,
        fichiers numériques, mise en page, charte graphique, logo et nom « Codeblog ».
      </p>

      <h2 id="absence-cession">2. Absence de cession par la consultation</h2>
      <p>
        La consultation, la lecture, l'écoute ou le téléchargement d'un contenu ne transfère aucun
        droit de propriété intellectuelle. Une autorisation d'utilisation ne vaut que pour l'usage
        expressément indiqué et ne permet pas de céder ou de sous-licencier ce droit à des tiers.
      </p>

      <h2 id="usages-autorises">3. Usages autorisés sans demande préalable</h2>
      <p>Vous pouvez :</p>
      <ul className="list-disc space-y-2 pl-6">
        <li>partager librement l'adresse publique d'un article ou d'une catégorie ;</li>
        <li>
          citer de courts extraits, proportionnés à votre propos, à des fins de critique,
          d'information, de recherche ou d'enseignement ;
        </li>
        <li>
          mentionner clairement la source « Codeblog », le nom de l'auteur et un lien direct vers la
          page originale ;
        </li>
        <li>
          télécharger les fichiers lorsque cette fonction est proposée, pour votre usage personnel
          et non commercial ;
        </li>
        <li>utiliser les courts extraits de code selon les conditions de la section 6.</li>
      </ul>
      <p>
        La citation doit conserver le sens du contenu et ne doit pas laisser croire que Codeblog ou
        son auteur approuve votre publication, votre produit ou vos opinions.
      </p>

      <h2 id="usages-interdits">4. Usages interdits sans autorisation écrite</h2>
      <p>Sauf exception légale ou autorisation écrite préalable, il est interdit de :</p>
      <ul className="list-disc space-y-2 pl-6">
        <li>
          reproduire ou republier tout ou partie substantielle d'un article, d'une image, d'une
          vidéo, d'un enregistrement ou d'un document ;
        </li>
        <li>
          traduire, adapter, modifier, compiler ou créer une œuvre dérivée destinée à une diffusion
          publique ou commerciale ;
        </li>
        <li>
          vendre, louer, concéder ou intégrer les contenus dans une formation payante, un livre, une
          application ou une base de données commerciale ;
        </li>
        <li>
          retirer les signatures, mentions de source, avis de propriété ou informations de licence ;
        </li>
        <li>
          présenter les contenus comme les vôtres ou exploiter le nom et le logo Codeblog pour
          suggérer une affiliation inexistante.
        </li>
      </ul>

      <h2 id="reutilisation">5. Réutilisation sur d'autres sites et services</h2>
      <p>
        La publication sur un réseau social, un forum, une chaîne vidéo, une newsletter, un site ou
        une application ne rend pas le contenu libre de droits. Une reprise autorisée doit conserver
        la source et respecter la portée de l'autorisation accordée.
      </p>
      <p>
        L'intégration d'une page complète dans un cadre donnant l'impression qu'elle appartient à un
        autre service, la copie automatisée suivie d'une republication et la substitution du nom de
        Codeblog sont interdites. Les liens profonds vers les fichiers sont déconseillés :
        privilégiez le lien vers l'article qui les présente.
      </p>

      <h2 id="extraits-code">6. Extraits de code</h2>
      <p>
        Sauf licence différente clairement jointe à un extrait, les courts exemples de code publiés
        dans les articles peuvent être reproduits, adaptés et intégrés dans vos propres projets, y
        compris commerciaux. Cette autorisation porte sur l'extrait lui-même, non sur l'article, ses
        explications, ses illustrations ou sa structure éditoriale.
      </p>
      <p>
        La republication d'extraits sous forme de tutoriel, de compilation substantielle ou de
        documentation concurrente nécessite une autorisation. Les bibliothèques, logiciels et
        dépendances mentionnés restent soumis à leurs licences propres, que vous devez consulter et
        respecter.
      </p>
      <p>
        Les exemples sont fournis sans garantie. L'autorisation d'utilisation ne fait pas peser sur
        l'Éditeur une obligation de support, de maintenance ou de correction.
      </p>

      <h2 id="fichiers">7. Fichiers téléchargeables et licences particulières</h2>
      <p>
        Les fichiers proposés au téléchargement sont destinés à un usage personnel et non
        commercial, sauf indication différente sur la page ou dans une licence jointe. La licence
        particulière prévaut alors pour le fichier concerné.
      </p>
      <p>
        La revente, le partage public du fichier, sa mise à disposition dans une bibliothèque de
        ressources et son utilisation comme élément d'un produit distribué nécessitent une
        autorisation écrite lorsque la licence ne les prévoit pas expressément.
      </p>

      <h2 id="tiers">8. Contenus de tiers et marques</h2>
      <p>
        Certains logos, captures d'écran, noms de produits, marques, citations ou illustrations
        peuvent appartenir à des tiers. Leur présence sur Codeblog s'effectue à titre d'information,
        de commentaire ou avec autorisation, sans transfert de droits au lecteur.
      </p>
      <p>
        Vous devez obtenir séparément les autorisations nécessaires auprès des titulaires concernés
        avant de réutiliser ces éléments. La présence d'un contenu tiers sur Codeblog ne signifie
        pas que vous pouvez le reproduire librement.
      </p>

      <h2 id="avis">9. Avis des lecteurs</h2>
      <p>
        Les avis écrits et vocaux restent la propriété de leurs auteurs. Leur publication emporte
        l'octroi à Codeblog de la licence d'affichage et de diffusion décrite dans les conditions
        d'utilisation. Les autres lecteurs ne sont pas autorisés à reprendre ces avis pour une
        exploitation commerciale ou publique sans l'accord de leur auteur.
      </p>

      <h2 id="extraction-ia">10. Extraction automatisée et intelligence artificielle</h2>
      <p>
        Sans autorisation écrite, il est interdit d'extraire massivement ou systématiquement les
        contenus pour les republier, constituer un jeu de données, entraîner, affiner ou évaluer un
        modèle d'intelligence artificielle, alimenter un service de génération ou contourner les
        accès normalement proposés aux lecteurs.
      </p>
      <p>
        Cette interdiction ne s'oppose pas aux usages rendus licites par une règle impérative
        applicable. Les robots d'indexation des moteurs de recherche restent régis par les
        indications techniques publiées par le Site et par la loi applicable.
      </p>

      <h2 id="autorisation">11. Demande d'autorisation</h2>
      <p>
        Pour demander une autorisation, écrivez à{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary underline">
          {CONTACT_EMAIL}
        </a>{" "}
        en précisant :
      </p>
      <ul className="list-disc space-y-2 pl-6">
        <li>votre nom, votre qualité et vos coordonnées ;</li>
        <li>l'adresse de la page et la description précise du contenu concerné ;</li>
        <li>la nature et la taille de l'extrait ou du fichier envisagé ;</li>
        <li>
          le support, le public, le territoire, la durée et le caractère commercial ou non du projet
          ;
        </li>
        <li>les modifications, traductions ou associations de marque prévues.</li>
      </ul>
      <p>
        L'absence de réponse ne vaut pas autorisation. Toute autorisation écrite est limitée à son
        objet ; une nouvelle demande est nécessaire pour un usage différent.
      </p>

      <h2 id="signalement">12. Signaler une atteinte à vos droits</h2>
      <p>
        Si vous estimez qu'un contenu ou un avis publié sur Codeblog porte atteinte à vos droits,
        envoyez votre signalement à{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary underline">
          {CONTACT_EMAIL}
        </a>
        . Pour permettre un examen efficace, joignez :
      </p>
      <ul className="list-disc space-y-2 pl-6">
        <li>
          vos nom et prénom ou la dénomination de votre organisation, ainsi que vos coordonnées ;
        </li>
        <li>
          la description de l'œuvre ou du droit concerné et les éléments établissant votre qualité
          de titulaire ou de mandataire ;
        </li>
        <li>l'adresse exacte de la page et la localisation du passage ou du fichier litigieux ;</li>
        <li>les motifs précis du signalement et les faits allégués ;</li>
        <li>
          les pièces utiles, notamment une preuve de publication antérieure ou une autorisation de
          représentation.
        </li>
      </ul>
      <p>
        Un signalement doit être effectué de bonne foi. Les accusations sciemment inexactes peuvent
        engager la responsabilité de leur auteur. Les informations transmises sont utilisées pour
        examiner la demande et peuvent être conservées lorsque la gestion d'un litige ou une
        obligation légale le justifie.
      </p>

      <h2 id="examen">13. Examen et mesures possibles</h2>
      <p>
        L'Éditeur examine les signalements suffisamment précis et peut demander des informations
        complémentaires. Si la demande apparaît fondée, le contenu peut être modifié, dépublié ou
        supprimé, et son auteur peut être informé lorsque cela est approprié.
      </p>
      <p>
        La personne ayant publié la contribution concernée peut répondre au signalement et fournir
        ses propres justificatifs. Le retrait temporaire d'un contenu pendant l'examen ne constitue
        pas une reconnaissance définitive de contrefaçon.
      </p>

      <h2 id="sanctions">14. Sanctions et voies de droit</h2>
      <p>
        Toute reproduction, représentation, adaptation ou exploitation non autorisée peut constituer
        une contrefaçon et exposer son auteur aux sanctions civiles et pénales prévues notamment par
        les articles L.335-2 et suivants du Code de la propriété intellectuelle, sans préjudice des
        autres actions ouvertes par la loi.
      </p>
      <p>
        L'Éditeur peut demander la cessation de l'usage, le retrait des copies, la suppression des
        liens de téléchargement illicites, la réparation du préjudice et toute autre mesure relevant
        d'une juridiction compétente.
      </p>

      <h2 id="duree">15. Durée et portée territoriale</h2>
      <p>
        Les protections s'appliquent pendant toute la durée légale des droits concernés. Compte tenu
        de l'accessibilité en ligne du Site, les demandes et autorisations peuvent concerner
        plusieurs territoires ; les règles impératives du pays d'utilisation demeurent applicables.
      </p>
    </Prose>
  ),
});
