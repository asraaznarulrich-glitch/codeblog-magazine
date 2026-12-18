import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { searchQuery } from "@backend/articles";
import { Page } from "@/components/blog/Layout";
import { ArticleCard } from "@/components/blog/ArticleCard";
import { buildSeoHead, resolveOriginFromMatches } from "@/lib/seo";

export const Route = createFileRoute("/recherche")({
  validateSearch: z.object({ q: z.string().optional() }),
  head: ({ matches }) =>
    buildSeoHead({
      title: "Recherche d'articles",
      description: "Recherchez un article ou un sujet technique publié sur Codeblog.",
      path: "/recherche",
      origin: resolveOriginFromMatches(matches),
      noindex: true,
    }),
  component: SearchPage,
});

function SearchPage() {
  const { q = "" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data = [], isFetching } = useQuery(searchQuery(q));

  return (
    <Page>
      <h1 className="font-serif text-3xl text-foreground sm:text-4xl md:text-5xl">Recherche</h1>
      <label htmlFor="article-search" className="sr-only">
        Rechercher un article
      </label>
      <input
        id="article-search"
        type="search"
        aria-label="Rechercher un article"
        placeholder="Titre, sujet…"
        value={q}
        onChange={(e) =>
          void navigate({
            to: ".",
            search: e.target.value ? { q: e.target.value } : {},
            replace: true,
          })
        }
        className="mt-8 w-full border-b-2 border-foreground bg-transparent py-3 font-serif text-xl outline-hidden focus:border-primary sm:text-2xl"
      />
      <div className="mt-12" aria-live="polite">
        {q.trim().length >= 2 && !isFetching && data.length === 0 && (
          <p className="text-muted-foreground">Aucun résultat pour « {q} ».</p>
        )}
        <div className="grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((a) => (
            <ArticleCard key={a.id} a={a} />
          ))}
        </div>
      </div>
    </Page>
  );
}
