import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { latestArticlesQuery } from "@/lib/articles";
import { ArticleCard, EmptyState } from "@/components/blog/ArticleCard";
import { Page } from "@/components/blog/Layout";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: seo("Le blog", "Articles, fichiers et ressources sur le code, en français."),
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(latestArticlesQuery()),
  component: Index,
});

function Index() {
  const { data } = useSuspenseQuery(latestArticlesQuery());
  const [first, ...rest] = data;
  return (
    <Page>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
        Derniers articles
      </p>
      {!first ? (
        <div className="mt-8">
          <EmptyState
            title="Bientôt les premiers articles"
            text="Codeblog se prépare. Revenez très vite pour découvrir les premières publications."
          />
        </div>
      ) : (
        <>
          <div className="mt-6">
            <ArticleCard a={first} large />
          </div>
          <div className="mt-16 grid gap-x-10 gap-y-14 border-t border-border pt-14 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((a) => (
              <ArticleCard key={a.id} a={a} />
            ))}
          </div>
        </>
      )}
    </Page>
  );
}
