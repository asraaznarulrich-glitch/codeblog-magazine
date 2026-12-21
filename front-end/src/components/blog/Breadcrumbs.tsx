import { Link } from "@tanstack/react-router";
import type { BreadcrumbItem } from "@/lib/seo";

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  if (items.length === 0) return null;

  return (
    <nav aria-label="Fil d'Ariane" className="text-xs text-muted-foreground">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={item.path} className="inline-flex min-w-0 max-w-full items-center gap-2">
              {idx > 0 && (
                <span aria-hidden="true" className="shrink-0 text-border">
                  /
                </span>
              )}
              {isLast ? (
                <span aria-current="page" className="font-medium text-foreground break-words">
                  {item.name}
                </span>
              ) : (
                <Link
                  to={item.path}
                  className="break-words transition-colors hover:text-primary hover:underline"
                >
                  {item.name}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
