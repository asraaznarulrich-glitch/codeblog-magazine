import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import {
  articleAttachmentsQuery,
  articleQuery,
  articleReviewsQuery,
  estimateReadingMinutes,
  formatDate,
  recordArticleReading,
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
import { SITE_OWNER } from "@/lib/site";
import { supabase } from "@backend/supabase";
import { ArticleAttachments } from "@/components/blog/ArticleAttachments";
import { ArticleReviews } from "@/components/blog/ArticleReviews";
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

  useEffect(() => {
    if (!a?.id) return;
    let activeSeconds = 0;
    let isAdmin = false;
    let disposed = false;
    void import("@backend/supabase").then(({ supabase }) =>
      supabase.auth.getSession().then(({ data }) => { isAdmin = data.session?.user.app_metadata?.role === "admin"; }),
    );
    const flush = () => {
      const seconds = activeSeconds;
      activeSeconds = 0;
      if (!isAdmin && seconds >= 3) void recordArticleReading(a.id, seconds);
    };
    const ticker = window.setInterval(() => { if (!disposed && document.visibilityState === "visible") activeSeconds += 1; }, 1000);
    const flushTimer = window.setInterval(() => { if (activeSeconds >= 15) flush(); }, 15000);
    const onVisibilityChange = () => { if (document.visibilityState !== "visible") flush(); };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      disposed = true;
      window.clearInterval(ticker);
      window.clearInterval(flushTimer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      flush();
    };
  }, [a?.id]);

  useEffect(() => {
    if (!a?.id || typeof document === "undefined") return;
    const sessionId = crypto.randomUUID();
    let authReady = false;
    let isAdmin = false;
    let activeSeconds = 0;
    let flushing = false;
    void supabase.auth.getSession().then(({ data }) => {
      isAdmin = data.session?.user.app_metadata?.role === "admin";
      authReady = true;
    });
    const flushReadingTime = async () => {
      if (!authReady || isAdmin || flushing || activeSeconds < 1) return;
      const seconds = Math.min(activeSeconds, 30);
      activeSeconds -= seconds;
      flushing = true;
      const { error } = await supabase.from("article_reading_sessions").insert({
        article_id: a.id, session_id: sessionId, seconds_read: seconds,
      });
      if (error) activeSeconds += seconds;
      flushing = false;
    };
    const timer = window.setInterval(() => {
      if (authReady && !isAdmin && document.visibilityState === "visible" && document.hasFocus()) {
        activeSeconds += 1;
        if (activeSeconds >= 15) void flushReadingTime();
      }
    }, 1000);
    const handleVisibilityChange = () => {
      if (document.visibilityState !== "visible") void flushReadingTime();
    };
    const handlePageHide = () => void flushReadingTime();
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pagehide", handlePageHide);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pagehide", handlePageHide);
      void flushReadingTime();
    };
  }, [a?.id]);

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
            Par <strong className="font-medium text-foreground">{authorName}</strong>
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

      <ArticleReviews articleId={a.id} reviews={reviews} />
    </article>
  );
}
