import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { categoriesQuery } from "@backend/articles";
import { EDITORIAL_PILLARS } from "@backend/editorial-references";
import { Page } from "@/components/blog/Layout";
import { EmptyState } from "@/components/blog/ArticleCard";
import { Breadcrumbs } from "@/components/blog/Breadcrumbs";
import {
  buildBreadcrumbJsonLd,
  buildSeoHead,
  resolveOriginFromMatches,
  type BreadcrumbItem,
} from "@/lib/seo";

const breadcrumbs: BreadcrumbItem[] = [
  { name: "Accueil", path: "/" },
  { name: "Catégories", path: "/categories" },
];

export const Route = createFileRoute("/categories")({
  head: ({ matches }) => {
    const origin = resolveOriginFromMatches(matches);
    return buildSeoHead({
      title: "Catégories d'articles",
      description:
        "Explorez toutes les rubriques et thématiques techniques de Codeblog : architecture SSR, performance Web, Supabase et sécurité applicative.",
      path: "/categories",
      origin,
      jsonLd: [buildBreadcrumbJsonLd(origin, breadcrumbs)],
    });
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(categoriesQuery()),
  component: Categories,
});

function Categories() {
  const { data } = useSuspenseQuery(categoriesQuery());
  return (
    <Page>
      <Breadcrumbs items={breadcrumbs} />
      <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
        Rubriques éditoriales
      </p>
      <h1 className="mt-2 font-serif text-3xl text-foreground sm:text-4xl md:text-5xl">
        Catégories
      </h1>
      <p className="mt-4 max-w-2xl text-base text-muted-foreground sm:text-lg">
        Retrouvez les thématiques techniques du magazine, classées par domaine d'ingénierie Web et
        de développement logiciel.
      </p>

      {data.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            title="Aucune catégorie publiée pour l'instant"
            text="Créez votre première catégorie depuis l'espace auteur (/admin) pour classer vos prochains articles."
          />
        </div>
      ) : (
        <ul className="mt-10 divide-y divide-border border-y border-border">
          {data.map((c) => (
            <li key={c.id}>
              <Link
                to="/categorie/$slug"
                params={{ slug: c.slug }}
                className="block py-5 font-serif text-2xl break-words hover:text-primary sm:py-6 sm:text-3xl"
              >
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      )}

      <section
        className="mt-14 border-t border-border pt-10 sm:mt-16 sm:pt-12"
        aria-labelledby="pillars-cat-heading"
      >
        <h2 id="pillars-cat-heading" className="font-serif text-2xl text-foreground sm:text-3xl">
          Axes éditoriaux du magazine
        </h2>
        <div className="mt-8 grid gap-px border border-border bg-border sm:grid-cols-2">
          {EDITORIAL_PILLARS.map((pillar) => (
            <article key={pillar.id} className="min-w-0 bg-background p-5 sm:p-7">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                {pillar.eyebrow}
              </p>
              <h3 className="mt-2 font-serif text-xl text-foreground sm:text-2xl">
                {pillar.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {pillar.description}
              </p>
              <p className="mt-4 text-xs font-medium text-foreground/75">
                Sujets clés : {pillar.standards.join(" · ")}
              </p>
            </article>
          ))}
        </div>
      </section>
    </Page>
  );
}
