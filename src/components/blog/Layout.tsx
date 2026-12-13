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
    <header className="border-b border-border">
      <div className="mx-auto grid max-w-6xl grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 py-5 sm:px-6 sm:py-6">
        <Link
          to="/"
          className="justify-self-start font-serif text-2xl tracking-tight text-foreground sm:text-3xl"
        >
          Code<span className="text-primary">blog</span>
        </Link>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="rounded-none border-border px-3 sm:px-4"
              aria-label="Ouvrir le menu"
            >
              <MenuIcon aria-hidden="true" />
              <span>Menu</span>
              <ChevronDown aria-hidden="true" className="text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="center" sideOffset={10} className="w-64 rounded-none p-2">
            <DropdownMenuLabel className="px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Explorer Codeblog
            </DropdownMenuLabel>
            {mainLinks.map((link) => (
              <DropdownMenuItem
                key={link.to}
                asChild
                className="cursor-pointer rounded-none px-3 py-2.5"
              >
                <Link
                  to={link.to}
                  activeProps={{ className: "text-primary" }}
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
                <Link to={link.to} activeProps={{ className: "text-primary" }}>
                  {link.label}
                </Link>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <span aria-hidden="true" />
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-10 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} Codeblog — Tous droits réservés.</p>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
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
        </div>
      </div>
    </footer>
  );
}

export function Page({ children }: { children: ReactNode }) {
  return <main className="mx-auto max-w-6xl px-6 py-12">{children}</main>;
}

export function Prose({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="font-serif text-5xl leading-tight text-foreground">{title}</h1>
      <div className="mt-10 space-y-5 text-lg leading-relaxed text-foreground/85 [&_h2]:mt-10 [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:text-foreground">
        {children}
      </div>
    </main>
  );
}
