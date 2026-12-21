import { Link } from "@tanstack/react-router";
import { ChevronDown, Menu as MenuIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { BlogMark } from "./BrandMark";
import { Breadcrumbs } from "./Breadcrumbs";
import type { BreadcrumbItem } from "@/lib/seo";

const mainLinks = [
  { to: "/", label: "Accueil" },
  { to: "/categories", label: "Catégories" },
  { to: "/recherche", label: "Recherche" },
  { to: "/partenariats", label: "Partenariats" },
] as const;

const informationLinks = [
  { to: "/confidentialite", label: "Confidentialité" },
  { to: "/conditions", label: "Conditions d'utilisation" },
  { to: "/droits-auteur", label: "Droits d'auteur" },
  { to: "/non-responsabilite", label: "Clause de non-responsabilité" },
] as const;

export function SiteHeader() {
  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 pt-[max(0.875rem,env(safe-area-inset-top))] pr-[max(1rem,env(safe-area-inset-right))] pb-3.5 pl-[max(1rem,env(safe-area-inset-left))] sm:grid sm:grid-cols-[1fr_auto_1fr] sm:gap-4 sm:py-5 sm:pr-[max(1.5rem,env(safe-area-inset-right))] sm:pl-[max(1.5rem,env(safe-area-inset-left))]">
        <Link
          to="/"
          className="inline-flex min-w-0 items-center gap-2 justify-self-start whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary sm:gap-2.5"
          aria-label="Codeblog — Retour à l'accueil du magazine"
        >
          <BlogMark className="h-7 w-7 shrink-0 sm:h-8 sm:w-8" />
          <span className="font-serif text-xl tracking-tight text-foreground sm:text-3xl">
            Code<span className="text-primary">blog</span>
          </span>
        </Link>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="shrink-0 rounded-none border-border px-3 whitespace-nowrap sm:px-4"
              aria-label="Ouvrir le menu"
            >
              <MenuIcon aria-hidden="true" />
              <span>Menu</span>
              <ChevronDown aria-hidden="true" className="text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="center"
            collisionPadding={16}
            sideOffset={10}
            className="w-64 max-w-[calc(100vw-2rem)] rounded-none p-2"
          >
            <DropdownMenuLabel className="px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Explorer le blog
            </DropdownMenuLabel>
            {mainLinks.map((link) => (
              <DropdownMenuItem
                key={link.to}
                asChild
                className="cursor-pointer rounded-none px-3 py-2.5"
              >
                <Link
                  to={link.to}
                  activeProps={{ className: "text-primary font-medium" }}
                  activeOptions={{ exact: link.to === "/" }}
                >
                  {link.label}
                </Link>
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator className="my-2" />
            <DropdownMenuLabel className="px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Informations
            </DropdownMenuLabel>
            {informationLinks.map((link) => (
              <DropdownMenuItem
                key={link.to}
                asChild
                className="cursor-pointer rounded-none px-3 py-2.5"
              >
                <Link to={link.to} activeProps={{ className: "text-primary font-medium" }}>
                  {link.label}
                </Link>
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator className="my-2" />
            <DropdownMenuItem asChild className="cursor-pointer rounded-none px-3 py-2.5">
              <Link to="/admin" activeProps={{ className: "text-primary font-medium" }}>
                Espace auteur (Admin)
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="hidden justify-self-end sm:block" aria-hidden="true" />
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border bg-background sm:mt-24">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 pt-8 pr-[max(1rem,env(safe-area-inset-right))] pb-[max(2rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] text-sm text-muted-foreground sm:py-10 sm:pr-[max(1.5rem,env(safe-area-inset-right))] sm:pb-[max(2.5rem,env(safe-area-inset-bottom))] sm:pl-[max(1.5rem,env(safe-area-inset-left))] md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <BlogMark className="h-6 w-6 shrink-0" />
          <div>
            <p className="font-medium text-foreground">
              © {new Date().getFullYear()} Codeblog — Magazine numérique
            </p>
            <p className="text-xs text-muted-foreground">
              Articles éditoriaux, guides techniques et ressources sur le code.
            </p>
          </div>
        </div>
        <nav
          aria-label="Navigation pied de page"
          className="flex flex-wrap gap-x-5 gap-y-2.5 sm:gap-x-6"
        >
          <Link to="/categories" className="hover:text-primary">
            Catégories
          </Link>
          <Link to="/partenariats" className="hover:text-primary">
            Partenariats
          </Link>
          <Link to="/confidentialite" className="hover:text-primary">
            Confidentialité
          </Link>
          <Link to="/conditions" className="hover:text-primary">
            Conditions d'utilisation
          </Link>
          <Link to="/droits-auteur" className="hover:text-primary">
            Droits d'auteur
          </Link>
          <Link to="/non-responsabilite" className="hover:text-primary">
            Non-responsabilité
          </Link>
          <a href="/rss.xml" className="hover:text-primary">
            Flux RSS
          </a>
        </nav>
      </div>
    </footer>
  );
}

export function Page({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto w-full min-w-0 max-w-6xl flex-1 py-8 pr-[max(1rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))] sm:py-12 sm:pr-[max(1.5rem,env(safe-area-inset-right))] sm:pl-[max(1.5rem,env(safe-area-inset-left))]">
      {children}
    </main>
  );
}

export function Prose({
  title,
  breadcrumbs,
  children,
}: {
  title: string;
  breadcrumbs?: BreadcrumbItem[];
  children: ReactNode;
}) {
  return (
    <main className="mx-auto w-full min-w-0 max-w-2xl flex-1 py-10 pr-[max(1rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))] sm:py-16 sm:pr-[max(1.5rem,env(safe-area-inset-right))] sm:pl-[max(1.5rem,env(safe-area-inset-left))]">
      {breadcrumbs && (
        <div className="mb-6">
          <Breadcrumbs items={breadcrumbs} />
        </div>
      )}
      <h1 className="font-serif text-3xl leading-tight text-foreground break-words sm:text-4xl md:text-5xl">
        {title}
      </h1>
      <div className="mt-8 space-y-5 text-base leading-relaxed text-foreground/85 break-words sm:mt-10 sm:text-lg [&_h2]:mt-8 sm:[&_h2]:mt-10 [&_h2]:font-serif [&_h2]:text-xl sm:[&_h2]:text-2xl [&_h2]:text-foreground">
        {children}
      </div>
    </main>
  );
}
