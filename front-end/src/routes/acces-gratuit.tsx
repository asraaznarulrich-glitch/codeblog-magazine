import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Loader2, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { FREE_PLAN, isValidFreeEmail, subscribeFreeAccess } from "@backend/free-plan";
import { Breadcrumbs } from "@/components/blog/Breadcrumbs";
import { Page } from "@/components/blog/Layout";
import { SubscriptionAccessGate } from "@/components/blog/SubscriptionAccessGate";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  buildBreadcrumbJsonLd,
  buildSeoHead,
  resolveOriginFromMatches,
  type BreadcrumbItem,
} from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";

const breadcrumbs: BreadcrumbItem[] = [
  { name: "Accueil", path: "/" },
  { name: "Accès gratuit", path: "/acces-gratuit" },
];

export const Route = createFileRoute("/acces-gratuit")({
  head: ({ matches }) => {
    const origin = resolveOriginFromMatches(matches);
    return buildSeoHead({
      title: `Accès gratuit (Newsletter) — ${SITE_NAME}`,
      description:
        "Inscrivez-vous gratuitement au résumé hebdomadaire Codeblog (module indépendant de lecture publique limitée, séparé des forfaits payants).",
      path: "/acces-gratuit",
      origin,
      noindex: true,
      jsonLd: [buildBreadcrumbJsonLd(origin, breadcrumbs)],
    });
  },
  component: () => (
    <SubscriptionAccessGate>
      <FreeAccessPage />
    </SubscriptionAccessGate>
  ),
});

function FreeAccessPage() {
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [consentAccepted, setConsentAccepted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [confirmedEmail, setConfirmedEmail] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFeedback(null);

    if (!isValidFreeEmail(email)) {
      setFeedback({ type: "error", text: "Veuillez saisir une adresse e-mail valide." });
      return;
    }

    if (!consentAccepted) {
      setFeedback({
        type: "error",
        text: "Veuillez confirmer votre accord pour recevoir le résumé hebdomadaire gratuit.",
      });
      return;
    }

    setSubmitting(true);
    const result = await subscribeFreeAccess({
      firstName,
      email,
      consentAccepted,
    });
    setSubmitting(false);

    if (result.error) {
      setFeedback({ type: "error", text: result.error });
      return;
    }

    const clean = email.trim().toLowerCase();
    setConfirmedEmail(clean);
    setFirstName("");
    setEmail("");
    setConsentAccepted(false);
  };

  return (
    <Page>
      <Breadcrumbs items={breadcrumbs} />

      <div className="mt-5">
        <Link
          to="/abonnement"
          className="inline-flex min-h-9 items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Voir les 4 forfaits payants
        </Link>
      </div>

      <header className="mt-4 max-w-2xl pb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {FREE_PLAN.eyebrow}
        </p>
        <h1 className="mt-1.5 font-serif text-3xl leading-tight tracking-tight text-foreground sm:text-4xl">
          Accès gratuit — {FREE_PLAN.name}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{FREE_PLAN.tagline}</p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
        <section
          aria-labelledby="free-form-heading"
          className="rounded-2xl border border-dashed border-border bg-muted/25 p-6 sm:p-8"
        >
          <h2 id="free-form-heading" className="font-serif text-xl text-foreground">
            Inscription au résumé hebdomadaire gratuit
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Fréquence fixe : 1 e-mail par semaine · 0 € sans engagement.
          </p>

          {confirmedEmail ? (
            <div role="status" className="mt-6 space-y-5">
              <div className="flex items-start gap-3">
                <CheckCircle2
                  aria-hidden="true"
                  className="mt-0.5 h-6 w-6 shrink-0 text-foreground"
                />
                <div className="min-w-0">
                  <h3 className="font-serif text-xl text-foreground">
                    Inscription gratuite active
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground break-words">
                    L'adresse <strong className="text-foreground">{confirmedEmail}</strong> recevra
                    le résumé hebdomadaire des articles publics (30 derniers jours).
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 border-t border-border pt-4">
                <Link
                  to="/"
                  className="inline-flex min-h-10 items-center rounded-xl border border-border bg-background px-4 text-sm font-medium text-foreground hover:bg-muted"
                >
                  Lire les articles récents
                </Link>
                <Link
                  to="/abonnement"
                  className="inline-flex min-h-10 items-center gap-1.5 px-3 text-sm font-medium text-primary hover:underline"
                >
                  Découvrir les forfaits payants
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-5">
              <div className="space-y-1.5">
                <Label htmlFor="free-firstname">Prénom (facultatif)</Label>
                <Input
                  id="free-firstname"
                  type="text"
                  maxLength={80}
                  autoComplete="given-name"
                  placeholder="Ex. Aminata"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="h-11 rounded-xl bg-background"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="free-email">Adresse e-mail *</Label>
                <Input
                  id="free-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="nom@exemple.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11 rounded-xl bg-background"
                />
              </div>

              <div className="flex items-start gap-2.5 border-t border-border pt-4">
                <Checkbox
                  id="free-consent"
                  checked={consentAccepted}
                  onCheckedChange={(value) => setConsentAccepted(value === true)}
                  className="mt-0.5"
                />
                <Label
                  htmlFor="free-consent"
                  className="cursor-pointer text-xs leading-relaxed font-normal text-muted-foreground"
                >
                  J'accepte de recevoir le résumé hebdomadaire gratuit conformément à la{" "}
                  <Link to="/confidentialite" className="text-foreground underline">
                    politique de confidentialité
                  </Link>
                  .
                </Label>
              </div>

              {feedback && (
                <div
                  role={feedback.type === "error" ? "alert" : "status"}
                  className={`rounded-xl px-4 py-3 text-sm ${
                    feedback.type === "success"
                      ? "bg-accent/60 text-foreground"
                      : "bg-destructive/8 text-destructive"
                  }`}
                >
                  {feedback.text}
                </div>
              )}

              <Button
                type="submit"
                variant="outline"
                disabled={submitting}
                className="min-h-11 w-full rounded-xl bg-background text-sm font-medium text-foreground hover:bg-muted"
              >
                {submitting ? (
                  <>
                    <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                    Inscription en cours...
                  </>
                ) : (
                  "S'inscrire gratuitement (0 €)"
                )}
              </Button>
            </form>
          )}
        </section>

        <aside className="space-y-5">
          <div className="rounded-2xl border border-border bg-background p-6">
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

            <p className="mt-6 border-t border-border pt-5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Non inclus dans le gratuit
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

            <Link
              to="/abonnement"
              className="mt-6 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Passer à un forfait payant
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        </aside>
      </div>
    </Page>
  );
}
