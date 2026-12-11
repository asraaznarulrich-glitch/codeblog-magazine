import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

export function SiteHeader() {
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-6">
        <Link to="/" className="font-serif text-3xl tracking-tight text-foreground">
          Code<span className="text-primary">blog</span>
        </Link>
        <nav className="flex items-center gap-6 text-sm font-medium">
          <Link to="/categories" className="text-muted-foreground hover:text-primary" activeProps={{ className: "text-primary" }}>Catégories</Link>
          <Link to="/recherche" className="text-muted-foreground hover:text-primary" activeProps={{ className: "text-primary" }}>Recherche</Link>
          <Link to="/partenariats" className="text-muted-foreground hover:text-primary" activeProps={{ className: "text-primary" }}>Partenariats</Link>
        </nav>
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
          <Link to="/partenariats" className="hover:text-primary">Partenariats</Link>
          <Link to="/confidentialite" className="hover:text-primary">Confidentialité</Link>
          <Link to="/conditions" className="hover:text-primary">Conditions d'utilisation</Link>
          <Link to="/droits-auteur" className="hover:text-primary">Droits d'auteur</Link>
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
      <div className="mt-10 space-y-5 text-lg leading-relaxed text-foreground/85 [&_h2]:mt-10 [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:text-foreground">{children}</div>
    </main>
  );
}
