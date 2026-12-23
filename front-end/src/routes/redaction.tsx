import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, Copy, Mail, Rss } from "lucide-react";
import { useState } from "react";
import { categoriesQuery, latestArticlesQuery } from "@backend/articles";
import { ArticleCard, EmptyState } from "@/components/blog/ArticleCard";
import { BlogMark } from "@/components/blog/BrandMark";
import { Breadcrumbs } from "@/components/blog/Breadcrumbs";
import { Page } from "@/components/blog/Layout";
import { Button } from "@/components/ui/button";
import {
  buildBreadcrumbJsonLd,
  buildProfilePageJsonLd,
  buildSeoHead,
  resolveOriginFromMatches,
  type BreadcrumbItem,
} from "@/lib/seo";
import { CONTACT_EMAIL, LAST_UPDATE, SITE_NAME } from "@/lib/site";

const breadcrumbs: BreadcrumbItem[] = [
  { name: "Accueil", path: "/" },
  { name: "La rédaction", path: "/redaction" },
];

const editorialStandards = [
  {
    title: "Vérification technique",
    text: "Chaque guide, configuration ou extrait de code est relu et documenté avec son contexte d'usage, ses prérequis et ses limites connues.",
  },
  {
    title: "Indépendance éditoriale",
    text: "Les analyses publiées reflètent un point de vue éditorial libre. Tout contenu sponsorisé ou partenariat est signalé de manière visible.",
  },
  {
    title: "Mises à jour et corrections",
    text: "Lorsqu'une erreur factuelle ou une évolution majeure d'un outil est identifiée, l'article est mis à jour et sa date de révision est affichée.",
  },
  {
    title: "Accessibilité des sources",
    text: "Les articles renvoient autant que possible vers la documentation officielle et des ressources techniques vérifiables.",
  },
];

export const Route = createFileRoute("/redaction")({
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(latestArticlesQuery()),
      context.queryClient.ensureQueryData(categoriesQuery()),
    ]);
  },
  head: ({ matches }) => {
    const origin = resolveOriginFromMatches(matches);
    return buildSeoHead({
      title: "La rédaction",
      description:
        "Profil éditorial de Codeblog : ligne éditoriale, standards de vérification, archives d'articles publiés, contact direct et suivi RSS.",
      path: "/redaction",
      origin,
      jsonLd: [buildProfilePageJsonLd(origin), buildBreadcrumbJsonLd(origin, breadcrumbs)],
    });
  },
  component: EditorialPage,
});

function EditorialPage() {
  const { data: articles } = useSuspenseQuery(latestArticlesQuery());
  const { data: categories } = useSuspenseQuery(categoriesQuery());
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      setCopiedEmail(false);
    }
  };

  return (
    <Page>
      <Breadcrumbs items={breadcrumbs} />

      <section
        id="presentation"
        className="mt-6 grid scroll-mt-8 gap-8 border-b border-border pb-10 md:grid-cols-[auto_1fr] md:items-start md:gap-10 sm:pb-12"
      >
        <div className="flex h-20 w-20 shrink-0 items-center justify-center border border-border bg-accent/50 sm:h-24 sm:w-24">
          <BlogMark className="h-12 w-12 sm:h-14 sm:w-14" />
        </div>

        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            Profil éditorial &amp; archives
          </p>
          <h1 className="mt-2 font-serif text-3xl leading-tight text-foreground sm:text-4xl md:text-5xl">
            La rédaction {SITE_NAME}
          </h1>
          <p className="mt-2 text-sm font-medium text-foreground/80">
            Magazine numérique indépendant · Guides techniques, code et ressources Web
          </p>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            La rédaction publie en français des articles de fond, des tutoriels pratiques et des
            ressources téléchargeables dédiés au développement Web, aux architectures modernes et à
            la qualité logicielle.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href={`mailto:${CONTACT_EMAIL}?subject=Contact%20r%C3%A9daction%20Codeblog`}
              className="inline-flex min-h-10 items-center gap-2 bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <Mail aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>Contacter la rédaction</span>
            </a>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void handleCopyEmail()}
              className="min-h-10 rounded-none border-border px-3.5"
            >
              {copiedEmail ? (
                <>
                  <Check aria-hidden="true" className="h-4 w-4 text-primary" />
                  <span>E-mail copié</span>
                </>
              ) : (
                <>
                  <Copy aria-hidden="true" className="h-4 w-4 text-muted-foreground" />
                  <span>Copier l'e-mail</span>
                </>
              )}
            </Button>
            <a
              href="/rss.xml"
              className="inline-flex min-h-10 items-center gap-2 border border-border px-3.5 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              <Rss aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>Flux RSS</span>
            </a>
          </div>

          {categories.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Rubriques suivies :
              </span>
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to="/categorie/$slug"
                  params={{ slug: cat.slug }}
                  className="font-medium text-primary hover:underline"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section id="charte" className="mt-12 scroll-mt-8" aria-labelledby="charte-heading">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              Méthode &amp; transparence
            </p>
            <h2
              id="charte-heading"
              className="mt-2 font-serif text-2xl text-foreground sm:text-3xl"
            >
              Charte éditoriale
            </h2>
          </div>
          <p className="text-xs text-muted-foreground">Dernière révision : {LAST_UPDATE}</p>
        </div>

        <div className="mt-8 grid gap-px border border-border bg-border sm:grid-cols-2">
          {editorialStandards.map((item) => (
            <div key={item.title} className="min-w-0 bg-background p-5 sm:p-7">
              <h3 className="font-serif text-xl text-foreground">{item.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
                {item.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section id="articles" className="mt-14 scroll-mt-8" aria-labelledby="archive-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-border pb-4">
          <h2 id="archive-heading" className="font-serif text-2xl text-foreground sm:text-3xl">
            Archives des publications
          </h2>
          <p className="text-sm text-muted-foreground tabular-nums">
            {articles.length === 0
              ? "Aucun article publié"
              : `${articles.length} ${articles.length > 1 ? "articles publiés" : "article publié"}`}
          </p>
        </div>

        {articles.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              title="Premiers articles en préparation"
              text="Les prochaines publications de la rédaction apparaîtront dans cette archive dès leur mise en ligne."
            />
          </div>
        ) : (
          <div className="mt-10 grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <ArticleCard key={article.id} a={article} />
            ))}
          </div>
        )}
      </section>

      <section
        id="contact"
        className="mt-14 scroll-mt-8 border border-border bg-accent/40 p-6 sm:p-8"
        aria-labelledby="contact-heading"
      >
        <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
          <div className="min-w-0">
            <h2 id="contact-heading" className="font-serif text-2xl text-foreground">
              Contacter ou signaler une correction
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Une question sur un article, une erreur technique à signaler ou une proposition de
              collaboration ? Écrivez directement à{" "}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="break-all font-medium text-primary underline underline-offset-2"
              >
                {CONTACT_EMAIL}
              </a>
              .
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/partenariats"
              className="inline-flex min-h-10 items-center justify-center border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              Partenariats
            </Link>
            <Link
              to="/conditions"
              className="inline-flex min-h-10 items-center justify-center border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              Conditions
            </Link>
          </div>
        </div>
      </section>
    </Page>
  );
}
