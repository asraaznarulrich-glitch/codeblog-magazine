import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { categoryArticlesQuery } from "@backend/articles";
import { Page } from "@/components/blog/Layout";
import { ArticleCard, EmptyState } from "@/components/blog/ArticleCard";
import { Breadcrumbs } from "@/components/blog/Breadcrumbs";
import {
  buildBreadcrumbJsonLd,
  buildSeoHead,
  resolveOriginFromMatches,
  type BreadcrumbItem,
} from "@/lib/seo";

export const Route = createFileRoute("/categorie/$slug")({
  loader: async ({ context, params }) => {
    const r = await context.queryClient.ensureQueryData(categoryArticlesQuery(params.slug));
    return {
      name: r.category?.name ?? null,
      slug: r.category?.slug ?? params.slug,
      articleCount: r.articles.length,
    };
  },
  head: ({ loaderData, matches, params }) => {
    const origin = resolveOriginFromMatches(matches);
    const slug = loaderData?.slug ?? params.slug;
    const path = `/categorie/${encodeURIComponent(slug)}`;

    if (!loaderData?.name) {
      return buildSeoHead({
        title: "Catégorie introuvable",
        description: "Cette catégorie n'existe pas ou ne contient pas encore d'article.",
        path,
        origin,
        noindex: true,
      });
    }

    const breadcrumbs: BreadcrumbItem[] = [
      { name: "Accueil", path: "/" },
      { name: "Catégories", path: "/categories" },
      { name: loaderData.name, path },
    ];

    return buildSeoHead({
      title: loaderData.name,
      description: `Retrouvez tous les articles de la rubrique ${loaderData.name} publiés sur Codeblog Magazine.`,
      path,
      origin,
      noindex: loaderData.articleCount === 0,
      jsonLd: [buildBreadcrumbJsonLd(origin, breadcrumbs)],
    });
  },
  component: CategoryPage,
  errorComponent: () => (
    <Page>
      <p>Cette catégorie n'a pas pu être chargée.</p>
    </Page>
  ),
  notFoundComponent: () => (
    <Page>
      <p>Catégorie introuvable.</p>
    </Page>
  ),
});

function CategoryPage() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(categoryArticlesQuery(slug));
  const categoryName = data.category?.name ?? slug;
  const breadcrumbs: BreadcrumbItem[] = [
    { name: "Accueil", path: "/" },
    { name: "Catégories", path: "/categories" },
    { name: categoryName, path: `/categorie/${encodeURIComponent(slug)}` },
  ];

  return (
    <Page>
      <Breadcrumbs items={breadcrumbs} />
      <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
        Catégorie
      </p>
      <h1 className="mt-2 font-serif text-3xl text-foreground break-words sm:text-4xl md:text-5xl">
        {categoryName}
      </h1>
      <div className="mt-12">
        {data.articles.length === 0 ? (
          <EmptyState
            title="Aucun article ici"
            text="Cette catégorie ne contient pas encore d'article."
          />
        ) : (
          <div className="grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {data.articles.map((a) => (
              <ArticleCard key={a.id} a={a} />
            ))}
          </div>
        )}
      </div>
    </Page>
  );
}
