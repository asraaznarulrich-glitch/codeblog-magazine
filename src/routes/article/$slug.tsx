import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { articleQuery, formatDate } from "@/lib/articles";
import { seo } from "@/lib/seo";
import { ShareLinks } from "@/components/blog/ShareLinks";

export const Route = createFileRoute("/article/$slug")({
  loader: async ({ context, params }) => {
    const a = await context.queryClient.ensureQueryData(articleQuery(params.slug));
    if (!a) throw notFound();
    return { title: a.title, excerpt: a.excerpt, cover: a.cover_url };
  },
  head: ({ loaderData }) => {
    if (!loaderData)
      return {
        meta: [...seo("Article", "Article Codeblog"), { name: "robots", content: "noindex" }],
      };
    const meta = seo(loaderData.title, loaderData.excerpt ?? loaderData.title, "article");
    if (loaderData.cover?.startsWith("https://")) {
      meta.push(
        { property: "og:image", content: loaderData.cover },
        { name: "twitter:image", content: loaderData.cover },
      );
    }
    return { meta };
  },
  component: ArticlePage,
  notFoundComponent: () => (
    <main className="mx-auto max-w-2xl px-6 py-24 text-center">
      <h1 className="font-serif text-4xl">Article introuvable</h1>
      <Link to="/" className="mt-6 inline-block text-primary">
        Retour à l'accueil
      </Link>
    </main>
  ),
  errorComponent: () => (
    <main className="mx-auto max-w-2xl px-6 py-24 text-center font-serif text-3xl">
      Cet article n'a pas pu être chargé.
    </main>
  ),
});

function ArticlePage() {
  const { slug } = Route.useParams();
  const { data: a } = useSuspenseQuery(articleQuery(slug));
  if (!a) return null;
  return (
    <article>
      <header className="mx-auto max-w-3xl px-6 pt-16 text-center">
        {a.category && (
          <Link
            to="/categorie/$slug"
            params={{ slug: a.category.slug }}
            className="text-xs font-semibold uppercase tracking-[0.2em] text-primary"
          >
            {a.category.name}
          </Link>
        )}
        <h1 className="mt-4 font-serif text-5xl leading-tight text-foreground md:text-6xl">
          {a.title}
        </h1>
        {a.excerpt && <p className="mt-6 text-xl text-muted-foreground">{a.excerpt}</p>}
        <p className="mt-6 text-sm text-muted-foreground">{formatDate(a.published_at)}</p>
      </header>
      {a.cover_url && (
        <div className="mx-auto mt-12 max-w-6xl px-6">
          <img src={a.cover_url} alt="" className="aspect-[16/9] w-full object-cover" />
        </div>
      )}
      <div
        className="prose-article mx-auto mt-12 max-w-2xl px-6"
        dangerouslySetInnerHTML={{ __html: a.content ?? "" }}
      />
      <div className="mx-auto mt-12 max-w-2xl border-t border-border px-6 pt-8">
        <ShareLinks title={a.title} />
      </div>
      <section className="mx-auto mt-16 max-w-2xl px-6">
        <h2 className="font-serif text-3xl">Avis</h2>
        <p className="mt-3 text-muted-foreground">Les avis écrits et vocaux arrivent bientôt.</p>
      </section>
    </article>
  );
}
