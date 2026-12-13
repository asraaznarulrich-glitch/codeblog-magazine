import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { categoriesQuery } from "@/lib/articles";
import { Page } from "@/components/blog/Layout";
import { EmptyState } from "@/components/blog/ArticleCard";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/categories")({
  head: () => ({ meta: seo("Catégories", "Toutes les catégories d'articles de Codeblog.") }),
  loader: ({ context }) => context.queryClient.ensureQueryData(categoriesQuery()),
  component: Categories,
});

function Categories() {
  const { data } = useSuspenseQuery(categoriesQuery());
  return (
    <Page>
      <h1 className="font-serif text-5xl text-foreground">Catégories</h1>
      {data.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            title="Aucune catégorie pour l'instant"
            text="Les catégories apparaîtront avec les premiers articles."
          />
        </div>
      ) : (
        <ul className="mt-10 divide-y divide-border border-y border-border">
          {data.map((c) => (
            <li key={c.id}>
              <Link
                to="/categorie/$slug"
                params={{ slug: c.slug }}
                className="block py-6 font-serif text-3xl hover:text-primary"
              >
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Page>
  );
}
