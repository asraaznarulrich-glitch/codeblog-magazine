import { Link } from "@tanstack/react-router";
import { ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { getAdminSession, onAdminAuthChange } from "@backend/admin";
import { isVerifiedBlogAdmin, SUBSCRIPTIONS_LOCKED } from "@backend/subscription-lock";
import { Page } from "@/components/blog/Layout";
import { CONTACT_EMAIL } from "@/lib/site";

type SubscriptionAccessGateProps = {
  children: ReactNode;
};

/**
 * Verrouille les pages liées à « S'abonner » (/abonnement, /souscrire, /acces-gratuit).
 * État initial et rendu SSR fermés par défaut (fail-closed) : aucune offre ni formulaire
 * n'est exposé au visiteur tant qu'une session administrateur Supabase vérifiée
 * (app_metadata.role === "admin") n'est pas confirmée.
 */
export function SubscriptionAccessGate({ children }: SubscriptionAccessGateProps) {
  const [allowed, setAllowed] = useState(!SUBSCRIPTIONS_LOCKED);
  const [checked, setChecked] = useState(!SUBSCRIPTIONS_LOCKED);

  useEffect(() => {
    if (!SUBSCRIPTIONS_LOCKED) {
      setAllowed(true);
      setChecked(true);
      return;
    }

    let active = true;

    void getAdminSession().then((session) => {
      if (!active) return;
      setAllowed(isVerifiedBlogAdmin(session));
      setChecked(true);
    });

    const unsubscribe = onAdminAuthChange((session) => {
      if (!active) return;
      setAllowed(isVerifiedBlogAdmin(session));
      setChecked(true);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  if (!allowed) {
    return (
      <Page>
        <section
          aria-labelledby="locked-subscriptions-heading"
          className="mx-auto my-12 max-w-xl rounded-2xl border border-border bg-background p-8 text-center shadow-sm sm:my-20 sm:p-10"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-muted text-foreground">
            <Lock aria-hidden="true" className="h-5 w-5" />
          </div>

          <h1
            id="locked-subscriptions-heading"
            className="mt-5 font-serif text-3xl tracking-tight text-foreground"
          >
            Section verrouillée
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {checked
              ? "La partie « S'abonner » est actuellement bloquée et inaccessible aux visiteurs publics."
              : "Vérification de l'accès en cours..."}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              Retour au magazine
            </Link>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-border bg-background px-5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              Contacter la rédaction
            </a>
          </div>
        </section>
      </Page>
    );
  }

  return (
    <>
      {SUBSCRIPTIONS_LOCKED && (
        <div
          role="status"
          className="border-b border-primary/25 bg-accent/45 px-4 py-2.5 text-center text-xs text-foreground"
        >
          <span className="inline-flex items-center gap-2 font-medium">
            <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5 text-primary" />
            Accès administrateur vérifié — cette section est bloquée pour les visiteurs publics.
          </span>
        </div>
      )}
      {children}
    </>
  );
}
