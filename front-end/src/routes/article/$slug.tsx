import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  articleAttachmentsQuery,
  articleQuery,
  articleReviewsQuery,
  estimateReadingMinutes,
  formatDate,
  type Article,
} from "@backend/articles";
import { sanitizeArticleHtml, sanitizeSafeUrl } from "@backend/sanitize";
import {
  buildBlogPostingJsonLd,
  buildBreadcrumbJsonLd,
  buildSeoHead,
  resolveOriginFromMatches,
  type BreadcrumbItem,
} from "@/lib/seo";
import { CONTACT_EMAIL, SITE_NAME, SITE_OWNER } from "@/lib/site";
import { ArticleAttachments } from "@/components/blog/ArticleAttachments";
import { ArticleReviews } from "@/components/blog/ArticleReviews";
import { BlogMark } from "@/components/blog/BrandMark";
import { ShareLinks } from "@/components/blog/ShareLinks";
import { Breadcrumbs } from "@/components/blog/Breadcrumbs";

function articleBreadcrumbs(article: Article): BreadcrumbItem[] {
  const items: BreadcrumbItem[] = [{ name: "Accueil", path: "/" }];
  if (article.category) {
    items.push({
      name: article.category.name,
      path: `/categorie/${encodeURIComponent(article.category.slug)}`,
    });
  }
  items.push({
    name: article.title,
    path: `/article/${encodeURIComponent(article.slug)}`,
  });
  return items;
}

export const Route = createFileRoute("/article/$slug")({
  loader: async ({ context, params }) => {
    const a = await context.queryClient.ensureQueryData(articleQuery(params.slug));
    if (!a) throw notFound();
    await Promise.all([
      context.queryClient.ensureQueryData(articleAttachmentsQuery(a.id)),
      context.queryClient.ensureQueryData(articleReviewsQuery(a.id)),
    ]);
    return { article: a };
  },
  head: ({ loaderData, matches, params }) => {
    const origin = resolveOriginFromMatches(matches);
    const path = `/article/${encodeURIComponent(params.slug)}`;

    if (!loaderData?.article) {
      return buildSeoHead({
        title: "Article introuvable",
        description: "Cet article n'existe pas ou n'est plus publié sur Codeblog.",
        path,
        origin,
        noindex: true,
      });
    }

    const a = loaderData.article;
    const breadcrumbs = articleBreadcrumbs(a);

    return buildSeoHead({
      title: a.title,
      description: a.excerpt?.trim() || `${a.title} — Article publié sur Codeblog Magazine.`,
      path: `/article/${encodeURIComponent(a.slug)}`,
      origin,
      type: "article",
      image: a.cover_url,
      imageAlt: a.cover_alt?.trim() || a.title,
      publishedTime: a.published_at,
      modifiedTime: a.updated_at ?? a.published_at,
      author: a.author_name?.trim() || SITE_OWNER,
      section: a.category?.name ?? null,
      jsonLd: [buildBlogPostingJsonLd(origin, a), buildBreadcrumbJsonLd(origin, breadcrumbs)],
    });
  },
  component: ArticlePage,
  notFoundComponent: () => (
    <main className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6 sm:py-24">
      <h1 className="font-serif text-3xl sm:text-4xl">Article introuvable</h1>
      <Link to="/" className="mt-6 inline-block text-primary hover:underline">
        Retour à l'accueil
      </Link>
    </main>
  ),
  errorComponent: () => (
    <main className="mx-auto max-w-2xl px-4 py-16 text-center font-serif text-2xl sm:px-6 sm:py-24 sm:text-3xl">
      Cet article n'a pas pu être chargé.
    </main>
  ),
});

function ArticlePage() {
  const { slug } = Route.useParams();
  const { data: a } = useSuspenseQuery(articleQuery(slug));
  const { data: attachments } = useSuspenseQuery(articleAttachmentsQuery(a?.id ?? ""));
  const { data: reviews } = useSuspenseQuery(articleReviewsQuery(a?.id ?? ""));
  if (!a) return null;

  const breadcrumbs = articleBreadcrumbs(a);
  const authorName = a.author_name?.trim() || SITE_OWNER;
  const readingMinutes = estimateReadingMinutes(a.content);
  const safeCover = sanitizeSafeUrl(a.cover_url);
  const coverAlt = a.cover_alt?.trim() || `Illustration de l'article : ${a.title}`;
  const sanitizedHtml = sanitizeArticleHtml(a.content);
  const hasDistinctUpdate =
    a.updated_at && a.published_at && formatDate(a.updated_at) !== formatDate(a.published_at);

  return (
    <article className="w-full min-w-0">
      <div className="mx-auto max-w-3xl px-4 pt-6 sm:px-6 sm:pt-8">
        <Breadcrumbs items={breadcrumbs} />
      </div>

      <header className="mx-auto max-w-3xl px-4 pt-8 text-center sm:px-6 sm:pt-10">
        {a.category && (
          <Link
            to="/categorie/$slug"
            params={{ slug: a.category.slug }}
            className="text-xs font-semibold uppercase tracking-[0.2em] text-primary hover:underline"
          >
            {a.category.name}
          </Link>
        )}
        <h1 className="mt-4 font-serif text-3xl leading-tight text-foreground break-words sm:text-4xl md:text-6xl">
          {a.title}
        </h1>
        {a.excerpt && (
          <p className="mt-5 text-lg text-muted-foreground break-words sm:mt-6 sm:text-xl">
            {a.excerpt}
          </p>
        )}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          <span>
            Par{" "}
            <Link
              to="/redaction"
              className="font-medium text-foreground hover:text-primary hover:underline"
            >
              {authorName}
            </Link>
          </span>
          {a.published_at && (
            <>
              <span aria-hidden="true">·</span>
              <span>
                Publié le <time dateTime={a.published_at}>{formatDate(a.published_at)}</time>
              </span>
            </>
          )}
          {hasDistinctUpdate && a.updated_at && (
            <>
              <span aria-hidden="true">·</span>
              <span>
                Mis à jour le <time dateTime={a.updated_at}>{formatDate(a.updated_at)}</time>
              </span>
            </>
          )}
          <span aria-hidden="true">·</span>
          <span>{readingMinutes} min de lecture</span>
        </div>
      </header>

      {safeCover && (
        <figure className="mx-auto mt-10 max-w-6xl px-4 sm:mt-12 sm:px-6">
          <img
            src={safeCover}
            alt={coverAlt}
            width={1600}
            height={900}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            referrerPolicy="no-referrer"
            className="aspect-[16/9] w-full object-cover"
          />
          {a.cover_alt?.trim() && (
            <figcaption className="mt-2 text-center font-serif text-xs italic text-muted-foreground">
              {a.cover_alt.trim()}
            </figcaption>
          )}
        </figure>
      )}

      <div
        className="prose-article mx-auto mt-10 max-w-2xl px-4 sm:mt-12 sm:px-6"
        dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
      />

      <ArticleAttachments attachments={attachments} />

      <div className="mx-auto mt-12 max-w-2xl border-t border-border px-4 pt-8 sm:px-6">
        <ShareLinks title={a.title} />
      </div>

      <aside aria-label="À propos de la rédaction" className="mx-auto mt-10 max-w-2xl px-4 sm:px-6">
        <div className="flex flex-col gap-4 border border-border bg-accent/40 p-5 sm:flex-row sm:items-start sm:gap-5 sm:p-6">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-border bg-background">
            <BlogMark className="h-7 w-7" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              À propos de la rédaction
            </p>
            <p className="mt-1 font-serif text-lg text-foreground">La rédaction {SITE_NAME}</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Guides techniques, retours d'expérience et ressources pratiques vérifiés selon notre
              charte éditoriale. Signalez une correction ou contactez l'équipe à{" "}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="break-all font-medium text-primary hover:underline"
              >
                {CONTACT_EMAIL}
              </a>
              .
            </p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
              <Link to="/redaction" className="text-primary hover:underline">
                Voir tous les articles
              </Link>
              <Link
                to="/redaction"
                hash="charte"
                className="text-foreground/80 hover:text-primary hover:underline"
              >
                Charte éditoriale
              </Link>
              <a href="/rss.xml" className="text-foreground/80 hover:text-primary hover:underline">
                Flux RSS
              </a>
            </div>
          </div>
        </div>
      </aside>

      <ArticleReviews articleId={a.id} reviews={reviews} />
    </article>
  );
}
