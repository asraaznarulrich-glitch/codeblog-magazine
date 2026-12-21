import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { latestArticlesQuery } from "@backend/articles";
import { EDITORIAL_PILLARS, VERIFIED_WEB_RESOURCES } from "@backend/editorial-references";
import { ArticleCard, EmptyState } from "@/components/blog/ArticleCard";
import { Page } from "@/components/blog/Layout";
import { buildSeoHead, resolveOriginFromMatches } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: ({ matches }) =>
    buildSeoHead({
      title: "Codeblog — Le magazine du développement web et du numérique",
      description:
        "Explorez le développement web, le code et les outils numériques avec des guides pratiques, des analyses accessibles et des ressources fiables en français.",
      path: "/",
      origin: resolveOriginFromMatches(matches),
      includeSiteNameSuffix: false,
    }),
  loader: ({ context }) => context.queryClient.ensureQueryData(latestArticlesQuery()),
  component: Index,
});

function Index() {
  const { data } = useSuspenseQuery(latestArticlesQuery());
  const [first, ...rest] = data;

  return (
    <Page>
      <section className="border-b border-border pb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
          Magazine éditorial &amp; blog technique
        </p>
        <h1 className="mt-3 max-w-3xl font-serif text-3xl leading-tight text-foreground sm:text-4xl md:text-6xl">
          Le journal du code, des architectures web et des ressources pratiques.
        </h1>
        <p className="mt-4 max-w-2xl text-base text-muted-foreground sm:text-lg">
          Analyses approfondies, retours d'expérience, veille des standards du Web et fichiers
          numériques en français.
        </p>
        <div className="mt-6 flex flex-wrap gap-6 text-sm font-medium">
          <Link to="/categories" className="text-primary hover:underline">
            Parcourir les catégories
          </Link>
          <Link to="/recherche" className="text-foreground/80 hover:text-primary hover:underline">
            Rechercher un article
          </Link>
        </div>
      </section>

      <section className="mt-12" aria-labelledby="latest-articles-heading">
        <h2
          id="latest-articles-heading"
          className="text-xs font-semibold uppercase tracking-[0.2em] text-primary"
        >
          Derniers articles
        </h2>
        {!first ? (
          <div className="mt-8">
            <EmptyState
              title="Bientôt les premiers articles"
              text="La rédaction prépare les premières publications. Utilisez l'espace auteur pour publier un article ou parcourez ci-dessous nos thématiques et références officielles du Web."
            />
          </div>
        ) : (
          <>
            <div className="mt-6">
              <ArticleCard a={first} large />
            </div>
            {rest.length > 0 && (
              <div className="mt-16 grid gap-x-10 gap-y-14 border-t border-border pt-14 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((a) => (
                  <ArticleCard key={a.id} a={a} />
                ))}
              </div>
            )}
          </>
        )}
      </section>

      <section className="mt-20 border-t border-border pt-14" aria-labelledby="pillars-heading">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              Ligne éditoriale
            </p>
            <h2 id="pillars-heading" className="mt-2 font-serif text-3xl text-foreground">
              Thématiques couvertes par Codeblog
            </h2>
          </div>
          <Link to="/categories" className="text-sm font-medium text-primary hover:underline">
            Voir toutes les rubriques
          </Link>
        </div>

        <div className="mt-8 grid gap-px border border-border bg-border sm:grid-cols-2">
          {EDITORIAL_PILLARS.map((pillar) => (
            <article key={pillar.id} className="min-w-0 bg-background p-5 sm:p-7 lg:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                {pillar.eyebrow}
              </p>
              <h3 className="mt-2 font-serif text-xl leading-snug text-foreground sm:text-2xl">
                {pillar.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {pillar.description}
              </p>
              <p className="mt-4 text-xs font-medium text-foreground/75">
                Repères : {pillar.standards.join(" · ")}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section
        className="mt-16 border-t border-border pt-12 sm:mt-20 sm:pt-14"
        aria-labelledby="web-watch-heading"
      >
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            Références &amp; Réseaux du Web
          </p>
          <h2
            id="web-watch-heading"
            className="mt-2 font-serif text-2xl text-foreground sm:text-3xl"
          >
            Sources techniques officielles et communautés développeurs
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Sélection vérifiée de documentations officielles, standards du Web et réseaux
            francophones et internationaux utilisés en veille technique par la rédaction.
          </p>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {VERIFIED_WEB_RESOURCES.map((res) => (
            <article
              key={res.id}
              className="flex min-w-0 flex-col justify-between border border-border bg-background p-5 transition-colors hover:border-primary/60 sm:p-6"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold uppercase tracking-[0.14em] text-primary">
                    {res.category}
                  </span>
                  <span className="font-mono break-all text-muted-foreground">{res.domain}</span>
                </div>
                <h3 className="mt-3 font-serif text-xl text-foreground">{res.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {res.description}
                </p>
              </div>
              <a
                href={res.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
              >
                <span>Consulter la ressource</span>
                <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
              </a>
            </article>
          ))}
        </div>
      </section>
    </Page>
  );
}
