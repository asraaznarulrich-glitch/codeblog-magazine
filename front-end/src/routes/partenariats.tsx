import { createFileRoute } from "@tanstack/react-router";
import { Page } from "@/components/blog/Layout";
import { Breadcrumbs } from "@/components/blog/Breadcrumbs";
import {
  buildBreadcrumbJsonLd,
  buildSeoHead,
  resolveOriginFromMatches,
  type BreadcrumbItem,
} from "@/lib/seo";
import { CONTACT_EMAIL } from "@/lib/site";

const breadcrumbs: BreadcrumbItem[] = [
  { name: "Accueil", path: "/" },
  { name: "Partenariats", path: "/partenariats" },
];

export const Route = createFileRoute("/partenariats")({
  head: ({ matches }) => {
    const origin = resolveOriginFromMatches(matches);
    return buildSeoHead({
      title: "Partenariats éditoriaux",
      description:
        "Collaborer avec Codeblog : articles sponsorisés, tests d'outils, ressources techniques et transparence éditoriale.",
      path: "/partenariats",
      origin,
      jsonLd: [buildBreadcrumbJsonLd(origin, breadcrumbs)],
    });
  },
  component: Partnerships,
});

const offers = [
  {
    t: "Articles sponsorisés",
    d: "Un article de fond consacré à votre outil, votre service ou votre technologie, rédigé dans le style du magazine et clairement signalé comme partenariat.",
  },
  {
    t: "Tests et revues",
    d: "Une prise en main documentée de votre produit, avec ses cas d'usage, ses points forts, ses limites et les conditions réelles du test.",
  },
  {
    t: "Ressources et fichiers",
    d: "Guides, modèles, extraits de code ou documents téléchargeables co-créés pour apporter une utilité concrète aux lecteurs.",
  },
  {
    t: "Événements et formations",
    d: "Présentation d'un webinaire, d'une conférence, d'un atelier ou d'une formation directement liée aux sujets traités par Codeblog.",
  },
  {
    t: "Démonstrations techniques",
    d: "Un cas pratique ou un tutoriel construit autour d'un usage réel, avec le code, les prérequis et les contraintes nécessaires pour le reproduire.",
  },
  {
    t: "Projets éditoriaux communs",
    d: "Une série d'articles, une interview ou un dossier thématique conçu avec des experts, sans reprise publicitaire déguisée.",
  },
];

const principles = [
  "Tout contenu sponsorisé est identifié comme tel, de manière visible.",
  "L'avis exprimé reste libre, indépendant et fondé sur l'expérience réelle.",
  "Seuls les projets cohérents avec les sujets et utiles aux lecteurs sont étudiés.",
  "Aucune donnée personnelle individuelle des lecteurs n'est transmise aux partenaires.",
  "Aucun partenaire ne peut acheter une note, un avis lecteur ou une conclusion favorable.",
  "Les erreurs factuelles peuvent être corrigées sans modifier l'opinion éditoriale.",
];

const steps = [
  {
    n: "01",
    t: "Présentation du projet",
    d: "Vous décrivez votre produit, votre public, l'objectif de la collaboration, les dates envisagées et les éventuelles contraintes techniques.",
  },
  {
    n: "02",
    t: "Étude et proposition",
    d: "Codeblog vérifie la cohérence éditoriale, précise le format et vous adresse une proposition avec le calendrier, les livrables et les conditions financières éventuelles.",
  },
  {
    n: "03",
    t: "Préparation et réalisation",
    d: "Les accès, documents et sources nécessaires sont réunis. Le contenu est rédigé ou testé de manière indépendante, avec identification du partenariat.",
  },
  {
    n: "04",
    t: "Publication et suivi",
    d: "Après les vérifications convenues, le contenu est publié. Les résultats éventuellement communiqués restent globaux et ne révèlent aucun lecteur.",
  },
];

function Partnerships() {
  return (
    <Page>
      <Breadcrumbs items={breadcrumbs} />
      <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
        Collaborer
      </p>
      <h1 className="mt-2 max-w-3xl font-serif text-3xl leading-tight text-foreground break-words sm:text-5xl md:text-6xl">
        Partenariats
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-muted-foreground sm:mt-6 sm:text-xl">
        Vous êtes une entreprise, un créateur d'outils, un organisme de formation ou un
        professionnel du numérique ? Codeblog étudie des collaborations qui apportent une
        information utile, vérifiable et clairement présentée à ses lecteurs.
      </p>

      <section className="mt-12 sm:mt-16" aria-labelledby="formats">
        <h2 id="formats" className="scroll-mt-8 font-serif text-2xl text-foreground sm:text-3xl">
          Formats de collaboration
        </h2>
        <p className="mt-4 max-w-3xl text-muted-foreground">
          Chaque proposition est étudiée individuellement. Les formats ci-dessous sont des points de
          départ : le contenu définitif dépend de la pertinence du projet, du temps disponible et de
          l'intérêt pour le public de Codeblog.
        </p>
        <div className="mt-8 grid gap-px border border-border bg-border sm:grid-cols-2">
          {offers.map((o) => (
            <div key={o.t} className="min-w-0 bg-background p-5 sm:p-8">
              <h3 className="font-serif text-xl text-foreground sm:text-2xl">{o.t}</h3>
              <p className="mt-3 text-muted-foreground">{o.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-14 sm:mt-20" aria-labelledby="methode">
        <h2 id="methode" className="scroll-mt-8 font-serif text-2xl text-foreground sm:text-3xl">
          Comment se déroule une collaboration ?
        </h2>
        <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <div key={step.n} className="min-w-0 border-t-2 border-primary pt-5">
              <p className="text-sm font-semibold text-primary">{step.n}</p>
              <h3 className="mt-2 font-serif text-xl text-foreground">{step.t}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{step.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-14 grid gap-8 sm:mt-20 sm:gap-10 md:grid-cols-2">
        <div className="min-w-0">
          <h2
            id="engagements"
            className="scroll-mt-8 font-serif text-2xl text-foreground sm:text-3xl"
          >
            Nos engagements éditoriaux
          </h2>
          <ul className="mt-6 space-y-3">
            {principles.map((p) => (
              <li key={p} className="border-l-2 border-primary pl-4 text-foreground/85">
                {p}
              </li>
            ))}
          </ul>
        </div>
        <div className="min-w-0 bg-accent p-5 sm:p-8">
          <h2
            id="transparence"
            className="scroll-mt-8 font-serif text-2xl text-foreground sm:text-3xl"
          >
            Transparence commerciale
          </h2>
          <p className="mt-4 text-foreground/85">
            La mention « Partenariat », « Contenu sponsorisé » ou une formulation équivalente
            accompagne les contenus concernés. Les liens commerciaux peuvent recevoir une
            qualification technique appropriée, notamment <code>rel=&quot;sponsored&quot;</code>.
          </p>
          <p className="mt-4 text-foreground/85">
            Une remise de produit, un accès gratuit ou une rémunération sont signalés lorsque cela
            est pertinent pour comprendre le contenu. Aucun partenariat ne garantit une conclusion
            positive.
          </p>
        </div>
      </section>

      <section className="mt-14 grid gap-8 border-y border-border py-10 sm:mt-20 sm:gap-10 sm:py-12 md:grid-cols-2">
        <div className="min-w-0">
          <h2 id="cadre" className="scroll-mt-8 font-serif text-2xl text-foreground sm:text-3xl">
            Cadre et conditions pratiques
          </h2>
          <ul className="mt-6 list-disc space-y-3 pl-5 text-foreground/85">
            <li>
              <strong>Devis et accord :</strong> les livrables, dates, droits d'utilisation et
              tarifs sont précisés avant le début de la collaboration. Aucune prestation payante
              n'est engagée sans accord.
            </li>
            <li>
              <strong>Calendrier :</strong> les délais dépendent de la complexité du sujet et des
              accès fournis. Une date de publication n'est confirmée qu'après validation du format.
            </li>
            <li>
              <strong>Relecture :</strong> le partenaire peut vérifier les informations factuelles
              qui le concernent, sans imposer une opinion ni supprimer une critique justifiée.
            </li>
            <li>
              <strong>Propriété intellectuelle :</strong> chaque partie conserve ses contenus et
              marques. Les autorisations de reproduction et de promotion sont définies dans
              l'accord.
            </li>
            <li>
              <strong>Modification ou annulation :</strong> toute modification de périmètre fait
              l'objet d'un nouvel accord. Les conditions d'annulation d'une prestation payante
              figurent sur le devis.
            </li>
            <li>
              <strong>Archivage :</strong> un contenu publié peut rester en ligne ou être retiré
              pour des raisons éditoriales, légales, de sécurité ou d'obsolescence.
            </li>
          </ul>
        </div>
        <div className="min-w-0">
          <h2 id="refus" className="scroll-mt-8 font-serif text-2xl text-foreground sm:text-3xl">
            Ce que Codeblog n'accepte pas
          </h2>
          <ul className="mt-6 list-disc space-y-3 pl-5 text-foreground/85">
            <li>Les allégations fausses, impossibles à vérifier ou volontairement trompeuses.</li>
            <li>
              Les contenus illicites, contrefaits, dangereux ou portant atteinte aux droits de
              tiers.
            </li>
            <li>
              Les demandes de faux avis, de notes artificielles ou de témoignages non authentiques.
            </li>
            <li>
              La publicité dissimulée, l'achat d'une garantie de résultat ou la suppression d'une
              réserve fondée.
            </li>
            <li>
              La collecte de données lecteurs, le pistage individuel ou l'installation de traceurs
              publicitaires au nom d'un partenaire.
            </li>
            <li>
              Les projets sans lien suffisant avec le code, les technologies ou les ressources
              numériques du magazine.
            </li>
          </ul>
          <p className="mt-6 text-sm text-muted-foreground">
            Une demande peut être refusée sans obligation de motiver le refus lorsque la loi ne
            l'exige pas. Un partenariat passé ne garantit pas l'acceptation d'une nouvelle
            collaboration.
          </p>
        </div>
      </section>

      <section className="mt-14 grid gap-8 sm:mt-20 sm:gap-10 md:grid-cols-2">
        <div className="min-w-0">
          <h2
            id="resultats"
            className="scroll-mt-8 font-serif text-2xl text-foreground sm:text-3xl"
          >
            Résultats et protection des lecteurs
          </h2>
          <p className="mt-4 text-foreground/85">
            Aucune audience, position dans les moteurs de recherche, vente ou performance
            commerciale n'est garantie. Les résultats dépendent de nombreux facteurs indépendants de
            Codeblog.
          </p>
          <p className="mt-4 text-foreground/85">
            Seules des statistiques globales peuvent être partagées, par exemple un nombre de
            visites ou de clics. Aucun nom, prénom, adresse Gmail, avis nominatif ou identifiant
            individuel n'est transmis.
          </p>
        </div>
        <div className="min-w-0 bg-accent p-5 sm:p-8">
          <h2 id="proposer" className="scroll-mt-8 font-serif text-2xl text-foreground sm:text-3xl">
            Proposer un partenariat
          </h2>
          <p className="mt-4 text-foreground/85">
            Indiquez votre organisation, votre produit, le format souhaité, le public visé, les
            dates, le budget éventuel et les liens utiles. Les informations servent uniquement à
            étudier votre demande et à organiser la collaboration.
          </p>
          <a
            href={`mailto:${CONTACT_EMAIL}?subject=Partenariat%20Codeblog`}
            className="mt-6 inline-block bg-primary px-6 py-3 font-medium text-primary-foreground hover:bg-primary/90"
          >
            Nous écrire
          </a>
          <p className="mt-4 break-all text-sm text-muted-foreground">{CONTACT_EMAIL}</p>
        </div>
      </section>
    </Page>
  );
}
