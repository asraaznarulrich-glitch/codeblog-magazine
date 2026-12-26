import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Check, CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { categoriesQuery } from "@backend/articles";
import {
  formatPaidPlanPrice,
  getPaidAnnualMonthlyEquivalent,
  getPaidPlanById,
  isPaidPlanId,
  isValidPaidEmail,
  PAID_PLANS,
  subscribePaidPlan,
  type BillingCycle,
  type PaidFrequency,
  type PaidPlanId,
} from "@backend/paid-plans";
import { BlogMark } from "@/components/blog/BrandMark";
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
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/site";

type PaidCheckoutSearch = {
  plan?: PaidPlanId;
  cycle?: BillingCycle;
};

const breadcrumbs: BreadcrumbItem[] = [
  { name: "Accueil", path: "/" },
  { name: "Forfaits payants", path: "/abonnement" },
  { name: "Souscrire", path: "/souscrire" },
];

const frequencyOptions: Array<{
  value: PaidFrequency;
  label: string;
  description: string;
}> = [
  {
    value: "instant",
    label: "Instantané",
    description: "À chaque publication.",
  },
  {
    value: "weekly",
    label: "Hebdomadaire",
    description: "Une sélection par semaine.",
  },
  {
    value: "monthly",
    label: "Mensuel",
    description: "L'essentiel du mois.",
  },
];

export const Route = createFileRoute("/souscrire")({
  validateSearch: (search: Record<string, unknown>): PaidCheckoutSearch => {
    const rawPlan = typeof search["plan"] === "string" ? search["plan"].trim() : "";
    const rawCycle = typeof search["cycle"] === "string" ? search["cycle"].trim() : "";
    return {
      plan: isPaidPlanId(rawPlan) ? rawPlan : "developpeur",
      cycle: rawCycle === "annual" ? "annual" : "monthly",
    };
  },
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(categoriesQuery());
  },
  head: ({ matches }) => {
    const origin = resolveOriginFromMatches(matches);
    return buildSeoHead({
      title: `Souscrire à un forfait payant — ${SITE_NAME}`,
      description:
        "Finalisez votre demande pour un forfait payant Codeblog : Lecteur, Développeur, Pro ou Équipe.",
      path: "/souscrire",
      origin,
      noindex: true,
      jsonLd: [buildBreadcrumbJsonLd(origin, breadcrumbs)],
    });
  },
  component: () => (
    <SubscriptionAccessGate>
      <PaidCheckoutPage />
    </SubscriptionAccessGate>
  ),
});

function PaidCheckoutPage() {
  const { data: categories } = useSuspenseQuery(categoriesQuery());
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  const [selectedPlanId, setSelectedPlanId] = useState<PaidPlanId>(search.plan ?? "developpeur");
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(search.cycle ?? "monthly");
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [frequency, setFrequency] = useState<PaidFrequency>("weekly");
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [consentAccepted, setConsentAccepted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [confirmation, setConfirmation] = useState<{
    email: string;
    planId: PaidPlanId;
    billingCycle: BillingCycle;
  } | null>(null);

  const selectedPlan = getPaidPlanById(selectedPlanId);
  const isTeamPlan = selectedPlan.id === "equipe";
  const annualMonthly = getPaidAnnualMonthlyEquivalent(selectedPlan);
  const annualSavingsEur =
    billingCycle === "annual" ? selectedPlan.monthlyPriceEur * 12 - selectedPlan.annualPriceEur : 0;

  const syncSelection = (nextPlanId: PaidPlanId, nextCycle: BillingCycle) => {
    setSelectedPlanId(nextPlanId);
    setBillingCycle(nextCycle);
    setFeedback(null);
    void navigate({
      search: { plan: nextPlanId, cycle: nextCycle },
      replace: true,
    });
  };

  const toggleTopic = (slug: string) => {
    setSelectedTopics((prev) =>
      prev.includes(slug) ? prev.filter((item) => item !== slug) : [...prev, slug],
    );
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFeedback(null);

    if (!isValidPaidEmail(email)) {
      setFeedback({ type: "error", text: "Veuillez saisir une adresse e-mail valide." });
      return;
    }

    if (isTeamPlan && firstName.trim().length < 2) {
      setFeedback({
        type: "error",
        text: "Veuillez indiquer le nom de votre entreprise ou équipe.",
      });
      return;
    }

    if (!consentAccepted) {
      setFeedback({
        type: "error",
        text: "Veuillez accepter la politique d'adhésion pour continuer.",
      });
      return;
    }

    setSubmitting(true);
    const result = await subscribePaidPlan({
      firstName,
      email,
      planId: selectedPlanId,
      billingCycle,
      frequency,
      topics: selectedTopics,
      consentAccepted,
    });
    setSubmitting(false);

    if (result.error) {
      setFeedback({ type: "error", text: result.error });
      return;
    }

    const savedEmail = email.trim().toLowerCase();
    setConfirmation({
      email: savedEmail,
      planId: selectedPlanId,
      billingCycle,
    });
    setFirstName("");
    setEmail("");
    setSelectedTopics([]);
    setConsentAccepted(false);
    setFeedback({
      type: "success",
      text: `Merci ! Votre demande pour le forfait ${selectedPlan.name} est enregistrée pour ${savedEmail}.`,
    });
  };

  const confirmedPlan = confirmation ? getPaidPlanById(confirmation.planId) : null;

  return (
    <Page>
      <Breadcrumbs items={breadcrumbs} />

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/abonnement"
          className="inline-flex min-h-9 items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Retour aux forfaits payants
        </Link>

        <Link
          to="/acces-gratuit"
          className="text-xs text-muted-foreground hover:text-foreground hover:underline"
        >
          Chercher uniquement l'accès gratuit ?
        </Link>
      </div>

      <header className="mt-4 flex items-start gap-4 pb-6">
        <BlogMark className="h-12 w-12 shrink-0 sm:h-14 sm:w-14" />
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Module payant · {selectedPlan.tierLabel}
          </p>
          <h1 className="mt-1 font-serif text-3xl leading-tight tracking-tight text-foreground sm:text-4xl">
            Souscrire à {selectedPlan.name}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {selectedPlan.tagline} La rédaction vous enverra par e-mail les modalités de règlement
            et d'activation.
          </p>
        </div>
      </header>

      <div className="mt-2 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
        <section
          aria-labelledby="checkout-form-heading"
          className="min-w-0 rounded-2xl border border-border bg-background p-6 shadow-sm sm:p-8"
        >
          <h2 id="checkout-form-heading" className="sr-only">
            Formulaire de souscription payante
          </h2>

          {confirmation && confirmedPlan ? (
            <div role="status" className="space-y-5 py-2">
              <div className="flex items-start gap-3.5">
                <CheckCircle2 aria-hidden="true" className="mt-0.5 h-7 w-7 shrink-0 text-primary" />
                <div className="min-w-0">
                  <h3 className="font-serif text-2xl text-foreground">Demande enregistrée</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground break-words">
                    Votre demande pour le forfait payant{" "}
                    <strong className="text-foreground">
                      {confirmedPlan.name} ({confirmedPlan.tierLabel})
                    </strong>{" "}
                    — {confirmation.billingCycle === "annual" ? "cycle annuel" : "cycle mensuel"} —
                    est enregistrée pour{" "}
                    <strong className="text-foreground">{confirmation.email}</strong>. Aucun débit
                    n'a été effectué : la rédaction vous contactera sous{" "}
                    <strong className="text-foreground">{confirmedPlan.metrics.supportSla}</strong>.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 border-t border-border/80 pt-5">
                <Button
                  type="button"
                  variant="outline"
                  className="min-h-10 rounded-xl"
                  onClick={() => {
                    setConfirmation(null);
                    setFeedback(null);
                  }}
                >
                  Nouvelle demande
                </Button>
                <Link
                  to="/abonnement"
                  className="inline-flex min-h-10 items-center rounded-xl px-4 text-sm font-medium text-foreground/80 hover:bg-muted"
                >
                  Voir les forfaits
                </Link>
                <Link
                  to="/"
                  className="inline-flex min-h-10 items-center px-3 text-sm font-medium text-primary hover:underline"
                >
                  Lire les articles
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-6">
              <div className="space-y-3">
                <Label>Cycle de facturation</Label>
                <div
                  role="group"
                  aria-label="Cycle de facturation"
                  className="relative grid w-full max-w-[290px] grid-cols-2 rounded-xl bg-muted p-1"
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-lg bg-background shadow-sm transition-transform duration-200 ease-out ${
                      billingCycle === "annual" ? "translate-x-[calc(100%+4px)]" : "translate-x-0"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => syncSelection(selectedPlanId, "monthly")}
                    aria-pressed={billingCycle === "monthly"}
                    className={`relative z-10 min-h-9 cursor-pointer rounded-lg px-3 text-xs font-medium transition-colors sm:text-sm ${
                      billingCycle === "monthly"
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Mensuel
                  </button>
                  <button
                    type="button"
                    onClick={() => syncSelection(selectedPlanId, "annual")}
                    aria-pressed={billingCycle === "annual"}
                    className={`relative z-10 min-h-9 cursor-pointer rounded-lg px-3 text-xs font-medium transition-colors sm:text-sm ${
                      billingCycle === "annual"
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Annuel -20 %
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="checkout-plan">Forfait payant choisi</Label>
                <select
                  id="checkout-plan"
                  value={selectedPlanId}
                  onChange={(e) => syncSelection(e.target.value as PaidPlanId, billingCycle)}
                  className="flex h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground transition-colors focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary/30"
                >
                  {PAID_PLANS.map((plan) => (
                    <option key={plan.id} value={plan.id}>
                      {plan.tier}. {plan.name} ({plan.seats}) —{" "}
                      {formatPaidPlanPrice(plan, billingCycle)} /{" "}
                      {billingCycle === "annual" ? "an" : "mois"}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="checkout-firstname">
                    {isTeamPlan ? "Nom de l'entreprise / équipe *" : "Nom complet (facultatif)"}
                  </Label>
                  <Input
                    id="checkout-firstname"
                    type="text"
                    required={isTeamPlan}
                    maxLength={80}
                    autoComplete={isTeamPlan ? "organization" : "name"}
                    placeholder={isTeamPlan ? "Ex. Studio N'Djamena Tech" : "Ex. Moussa Mahamat"}
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="h-11 rounded-xl"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="checkout-email">Adresse e-mail professionnelle *</Label>
                  <Input
                    id="checkout-email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="nom@organisation.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-11 rounded-xl"
                  />
                </div>
              </div>

              <fieldset className="space-y-2.5">
                <legend className="text-sm font-medium text-foreground">
                  Fréquence de réception (incluse)
                </legend>
                <div className="grid gap-2 sm:grid-cols-3">
                  {frequencyOptions.map((option) => {
                    const selected = frequency === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setFrequency(option.value)}
                        className={`flex min-h-14 cursor-pointer flex-col items-start justify-center rounded-xl border px-3.5 py-2.5 text-left transition-all active:scale-[0.98] ${
                          selected
                            ? "border-primary bg-accent/45 text-foreground"
                            : "border-border bg-background text-muted-foreground hover:border-foreground/25 hover:text-foreground"
                        }`}
                      >
                        <span className="text-sm font-medium">{option.label}</span>
                        <span className="mt-0.5 text-xs text-muted-foreground">
                          {option.description}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {categories.length > 0 && (
                <fieldset className="space-y-2.5">
                  <legend className="text-sm font-medium text-foreground">
                    Alertes par rubrique favorite (facultatif)
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {categories.map((cat) => {
                      const checked = selectedTopics.includes(cat.slug);
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          aria-pressed={checked}
                          onClick={() => toggleTopic(cat.slug)}
                          className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border px-3.5 text-sm transition-all active:scale-[0.98] ${
                            checked
                              ? "border-primary bg-accent/55 font-medium text-primary"
                              : "border-border bg-background text-muted-foreground hover:border-foreground/25 hover:text-foreground"
                          }`}
                        >
                          {checked && <Check aria-hidden="true" className="h-3.5 w-3.5" />}
                          <span>{cat.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              )}

              <div className="flex items-start gap-2.5 border-t border-border/80 pt-5">
                <Checkbox
                  id="checkout-consent"
                  checked={consentAccepted}
                  onCheckedChange={(value) => setConsentAccepted(value === true)}
                  className="mt-0.5"
                />
                <Label
                  htmlFor="checkout-consent"
                  className="cursor-pointer text-xs leading-relaxed font-normal text-muted-foreground"
                >
                  J'accepte la{" "}
                  <Link to="/politique-adhesion" className="text-primary underline">
                    politique d'adhésion
                  </Link>{" "}
                  et la{" "}
                  <Link to="/confidentialite" className="text-primary underline">
                    politique de confidentialité
                  </Link>
                  . Désinscription ou changement de palier libre à tout moment.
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
                disabled={submitting}
                className="min-h-12 w-full rounded-xl text-base font-medium transition-transform active:scale-[0.99]"
              >
                {submitting ? (
                  <>
                    <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                    Enregistrement en cours...
                  </>
                ) : (
                  `Confirmer la demande — ${selectedPlan.name} (${formatPaidPlanPrice(selectedPlan, billingCycle)})`
                )}
              </Button>

              <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
                <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-primary" />
                Aucun débit automatique · Modalités envoyées par e-mail
              </p>
            </form>
          )}
        </section>

        <aside className="min-w-0 space-y-5 lg:sticky lg:top-6">
          <div
            className={`rounded-2xl border p-6 ${
              selectedPlan.tier === 4
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-accent/25 text-foreground"
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <p
                className={`text-xs font-semibold uppercase tracking-wider ${
                  selectedPlan.tier === 4 ? "text-background/70" : "text-primary"
                }`}
              >
                {selectedPlan.tierLabel}
              </p>
              <Link
                to="/abonnement"
                hash="comparatif"
                className={`text-xs font-medium hover:underline ${
                  selectedPlan.tier === 4 ? "text-background/80" : "text-muted-foreground"
                }`}
              >
                Comparer
              </Link>
            </div>

            <div className="mt-2.5 flex items-baseline justify-between gap-3">
              <h2 className="font-serif text-2xl">{selectedPlan.name}</h2>
              <span className="font-serif text-3xl tabular-nums">
                {formatPaidPlanPrice(selectedPlan, billingCycle)}
              </span>
            </div>

            <p
              className={`mt-1 text-xs tabular-nums ${
                selectedPlan.tier === 4 ? "text-background/75" : "text-muted-foreground"
              }`}
            >
              {selectedPlan.seats} ·{" "}
              {billingCycle === "annual"
                ? `Cycle annuel (${annualMonthly.toFixed(2).replace(".", ",")} € / mois)`
                : "Cycle mensuel"}
            </p>

            {annualSavingsEur > 0 && (
              <p
                className={`mt-2 text-xs font-medium tabular-nums ${
                  selectedPlan.tier === 4 ? "text-background" : "text-primary"
                }`}
              >
                Économie annuelle : {annualSavingsEur} € (-20 %)
              </p>
            )}

            <dl
              className={`mt-4 grid grid-cols-2 gap-2.5 rounded-xl p-3 text-xs ${
                selectedPlan.tier === 4 ? "bg-background/10" : "bg-background/70"
              }`}
            >
              <div>
                <dt
                  className={
                    selectedPlan.tier === 4 ? "text-background/65" : "text-muted-foreground"
                  }
                >
                  Archives
                </dt>
                <dd className="font-semibold">{selectedPlan.metrics.archives}</dd>
              </div>
              <div>
                <dt
                  className={
                    selectedPlan.tier === 4 ? "text-background/65" : "text-muted-foreground"
                  }
                >
                  PDF &amp; code
                </dt>
                <dd className="font-semibold">{selectedPlan.metrics.downloads}</dd>
              </div>
              <div>
                <dt
                  className={
                    selectedPlan.tier === 4 ? "text-background/65" : "text-muted-foreground"
                  }
                >
                  Support SLA
                </dt>
                <dd className="font-semibold">{selectedPlan.metrics.supportSla}</dd>
              </div>
              <div>
                <dt
                  className={
                    selectedPlan.tier === 4 ? "text-background/65" : "text-muted-foreground"
                  }
                >
                  Avant-première
                </dt>
                <dd className="font-semibold">{selectedPlan.metrics.earlyAccess}</dd>
              </div>
            </dl>

            <ul
              className={`mt-5 space-y-2 border-t pt-4 text-xs ${
                selectedPlan.tier === 4
                  ? "border-background/15 text-background/90"
                  : "border-border/80 text-foreground/90"
              }`}
            >
              {selectedPlan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2">
                  <Check
                    aria-hidden="true"
                    className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                      selectedPlan.tier === 4 ? "text-background" : "text-primary"
                    }`}
                  />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            <p
              className={`mt-5 border-t pt-4 text-xs leading-relaxed ${
                selectedPlan.tier === 4
                  ? "border-background/15 text-background/75"
                  : "border-border/80 text-muted-foreground"
              }`}
            >
              Besoin d'aide ?{" "}
              <a
                href={`mailto:${CONTACT_EMAIL}?subject=Forfait%20${encodeURIComponent(selectedPlan.name)}`}
                className={`font-medium hover:underline ${
                  selectedPlan.tier === 4 ? "text-background" : "text-primary"
                }`}
              >
                {CONTACT_EMAIL}
              </a>
            </p>
          </div>
        </aside>
      </div>
    </Page>
  );
}
