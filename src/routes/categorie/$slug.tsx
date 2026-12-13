import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { categoryArticlesQuery } from "@/lib/articles";
import { Page } from "@/components/blog/Layout";
import { ArticleCard, EmptyState } from "@/components/blog/ArticleCard";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/categorie/$slug")({
  loader: async ({ context, params }) => {
    const r = await context.queryClient.ensureQueryData(categoryArticlesQuery(params.slug));
    return { name: r.category?.name ?? null };
  },
  head: ({ loaderData }) => ({
    meta: loaderData?.name
      ? seo(loaderData.name, `Articles de la catégorie ${loaderData.name}.`)
      : [...seo("Catégorie", "Catégorie Codeblog"), { name: "robots", content: "noindex" }],
  }),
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
  return (
    <Page>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Catégorie</p>
      <h1 className="mt-2 font-serif text-5xl text-foreground">{data.category?.name ?? slug}</h1>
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
