import { Link } from "@tanstack/react-router";
import { formatDate, type ArticleSummary } from "@backend/articles";
import { sanitizeSafeUrl } from "@backend/sanitize";
import { SITE_OWNER } from "@/lib/site";
import { BlogMark } from "./BrandMark";

export function ArticleCard({ a, large = false }: { a: ArticleSummary; large?: boolean }) {
  const safeCover = sanitizeSafeUrl(a.cover_url);
  const altText = a.cover_alt?.trim() || `Illustration de l'article : ${a.title}`;
  const authorName = a.author_name?.trim() || SITE_OWNER;

  return (
    <article className="group min-w-0">
      <Link to="/article/$slug" params={{ slug: a.slug }} className="block">
        <div
          className={`overflow-hidden border border-border/60 bg-accent/40 ${large ? "aspect-[16/9]" : "aspect-[4/3]"}`}
        >
          {safeCover ? (
            <img
              src={safeCover}
              alt={altText}
              width={large ? 1200 : 800}
              height={large ? 675 : 600}
              loading={large ? "eager" : "lazy"}
              decoding="async"
              fetchPriority={large ? "high" : "auto"}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-accent via-background to-secondary p-6 text-center">
              <BlogMark className={large ? "h-12 w-12" : "h-9 w-9"} />
              <span className="max-w-xs font-serif text-sm text-muted-foreground line-clamp-2">
                {a.category?.name ?? "Codeblog Magazine"}
              </span>
            </div>
          )}
        </div>
        <div className="mt-4">
          {a.category && (
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              {a.category.name}
            </p>
          )}
          <h3
            className={`mt-2 font-serif leading-tight text-foreground break-words transition-colors group-hover:text-primary ${large ? "text-2xl sm:text-3xl md:text-5xl" : "text-xl sm:text-2xl"}`}
          >
            {a.title}
          </h3>
          {a.excerpt && <p className="mt-3 line-clamp-3 text-muted-foreground">{a.excerpt}</p>}
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span>{authorName}</span>
            {a.published_at && (
              <>
                <span aria-hidden="true">·</span>
                <time dateTime={a.published_at}>{formatDate(a.published_at)}</time>
              </>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}

export function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="border-y border-border px-4 py-14 text-center sm:py-20">
      <h2 className="font-serif text-2xl text-foreground break-words sm:text-3xl">{title}</h2>
      <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground sm:text-base">{text}</p>
    </div>
  );
}
