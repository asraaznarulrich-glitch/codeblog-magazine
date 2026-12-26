import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, Copy, Rss, X } from "lucide-react";
import { useEffect, useState } from "react";
import { FREE_PLAN } from "@backend/free-plan";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { buildAbsoluteUrl, CONTACT_EMAIL } from "@/lib/site";

export function FreeAccessModule() {
  const [rssUrl, setRssUrl] = useState("/rss.xml");
  const [copiedRss, setCopiedRss] = useState(false);

  useEffect(() => {
    setRssUrl(buildAbsoluteUrl(window.location.origin, "/rss.xml"));
  }, []);

  const handleCopyRss = async () => {
    try {
      await navigator.clipboard.writeText(rssUrl);
      setCopiedRss(true);
      window.setTimeout(() => setCopiedRss(false), 2500);
    } catch {
      setCopiedRss(false);
    }
  };

  return (
    <section
      id="acces-gratuit"
      className="mt-20 scroll-mt-8 border-t-2 border-dashed border-border pt-12"
      aria-labelledby="acces-gratuit-heading"
    >
      <div className="rounded-2xl border border-border bg-muted/35 p-6 sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {FREE_PLAN.eyebrow}
            </p>
            <h2
              id="acces-gratuit-heading"
              className="mt-1.5 font-serif text-2xl tracking-tight text-foreground sm:text-3xl"
            >
              Vous préférez rester en lecture gratuite ({FREE_PLAN.name}) ?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {FREE_PLAN.tagline} Cet accès ne fait pas partie des forfaits membres ci-dessus et
              utilise son propre formulaire d'inscription dédié.
            </p>
          </div>

          <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
            <span className="font-serif text-3xl text-foreground tabular-nums">
              {FREE_PLAN.priceLabel}{" "}
              <span className="font-sans text-sm text-muted-foreground">· sans engagement</span>
            </span>
            <Link
              to="/acces-gratuit"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-background px-5 text-sm font-medium text-foreground transition-colors hover:border-foreground/30 hover:bg-muted/50"
            >
              Ouvrir la page d'accès gratuit
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="mt-7 grid gap-6 border-t border-border/80 pt-6 md:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Inclus gratuitement
            </p>
            <ul className="mt-3 space-y-2 text-sm text-foreground/85">
              {FREE_PLAN.included.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0 text-foreground/70"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Non inclus (réservé aux forfaits payants)
            </p>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              {FREE_PLAN.excluded.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <X
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/60"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div
          id="rss"
          className="mt-7 flex scroll-mt-8 flex-col gap-4 border-t border-border/80 pt-6 md:flex-row md:items-center md:justify-between"
        >
          <div className="max-w-md">
            <div className="flex items-center gap-2 text-foreground">
              <Rss aria-hidden="true" className="h-4 w-4 text-muted-foreground" />
              <h3 className="font-serif text-lg text-foreground">Flux RSS public</h3>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Sans inscription dans Feedly, Inoreader, NetNewsWire ou Thunderbird.
            </p>
          </div>

          <div className="w-full max-w-md space-y-2">
            <div className="flex gap-2">
              <Input
                id="rss-feed-url"
                readOnly
                aria-label="Adresse du flux RSS"
                value={rssUrl}
                onFocus={(e) => e.currentTarget.select()}
                className="h-10 rounded-xl bg-background font-mono text-xs"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void handleCopyRss()}
                className="h-10 shrink-0 rounded-xl bg-background px-3.5"
              >
                {copiedRss ? (
                  <>
                    <Check aria-hidden="true" className="h-4 w-4 text-primary" />
                    Copié
                  </>
                ) : (
                  <>
                    <Copy aria-hidden="true" className="h-4 w-4" />
                    Copier
                  </>
                )}
              </Button>
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <a href="/rss.xml" className="font-medium text-foreground hover:underline">
                Ouvrir le flux RSS
              </a>
              <a
                href={`mailto:${CONTACT_EMAIL}?subject=Forfait%20Codeblog`}
                className="hover:text-foreground hover:underline"
              >
                Contacter la rédaction
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
