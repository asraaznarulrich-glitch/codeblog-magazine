import { Link } from "@tanstack/react-router";
import { formatDate, type ArticleSummary } from "@/lib/articles";

export function ArticleCard({ a, large = false }: { a: ArticleSummary; large?: boolean }) {
  return (
    <Link to="/article/$slug" params={{ slug: a.slug }} className="group block">
      <div className={`overflow-hidden bg-muted ${large ? "aspect-[16/9]" : "aspect-[4/3]"}`}>
        {a.cover_url && (
          <img
            src={a.cover_url}
            alt=""
            loading={large ? "eager" : "lazy"}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
      </div>
      <div className="mt-4">
        {a.category && (
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            {a.category.name}
          </p>
        )}
        <h3
          className={`mt-2 font-serif leading-tight text-foreground group-hover:text-primary ${large ? "text-4xl md:text-5xl" : "text-2xl"}`}
        >
          {a.title}
        </h3>
        {a.excerpt && <p className="mt-3 line-clamp-3 text-muted-foreground">{a.excerpt}</p>}
        <p className="mt-3 text-sm text-muted-foreground">{formatDate(a.published_at)}</p>
      </div>
    </Link>
  );
}

export function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="border-y border-border py-20 text-center">
      <h2 className="font-serif text-3xl text-foreground">{title}</h2>
      <p className="mx-auto mt-3 max-w-md text-muted-foreground">{text}</p>
    </div>
  );
}
