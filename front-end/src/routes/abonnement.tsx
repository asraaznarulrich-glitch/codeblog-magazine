import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, CheckCircle2, Copy, Minus, Rss } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { categoriesQuery } from "@backend/articles";
import {
  formatPlanPrice,
  getAnnualMonthlyEquivalent,
  getPlanById,
  isValidEmail,
  SUBSCRIPTION_PLANS,
  subscribeNewsletter,
  type BillingCycle,
  type SubscriptionFrequency,
  type SubscriptionPlanId,
} from "@backend/subscriptions";
import { Breadcrumbs } from "@/components/blog/Breadcrumbs";
import { Page } from "@/components/blog/Layout";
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
import { buildAbsoluteUrl, CONTACT_EMAIL, SITE_NAME } from "@/lib/site";

const breadcrumbs: BreadcrumbItem[] = [
  { name: "Accueil", path: "/" },
  { name: "S'abonner", path: "/abonnement" },
];

const frequencyOptions: Array<{
  value: SubscriptionFrequency;
  label: string;
  description: string;
}> = [
  {
    value: "instant",
    label: "À chaque publication",
    description: "Un message dès qu'un nouvel article paraît.",
  },
  {
    value: "weekly",
    label: "Résumé hebdomadaire",
    description: "Une sélection claire une fois par semaine.",
  },
  {
    value: "monthly",
    label: "Sélection mensuelle",
    description: "L'essentiel des guides et dossiers du mois.",
  },
];

const comparisonRows: Array<{
  label: string;
  getValue: (plan: (typeof SUBSCRIPTION_PLANS)[number]) => boolean | string;
}> = [
  { label: "Articles publics", getValue: (p) => p.comparison.articlesPublics },
  { label: "Newsletter & flux RSS", getValue: (p) => p.comparison.newsletter },
  { label: "Archives éditoriales complètes", getValue: (p) => p.comparison.archives },
  { label: "Alertes par rubrique favorite", getValue: (p) => p.comparison.alertesCiblees },
  { label: "Guides PDF & extraits de code", getValue: (p) => p.comparison.guidesPdfCode },
  {
    label: "Études de cas, audio & vidéo",
    getValue: (p) => p.comparison.etudesDeCasAudio,
  },
  { label: "Lecteurs inclus", getValue: (p) => p.comparison.accesEquipe },
  { label: "Support de la rédaction", getValue: (p) => p.comparison.supportRedaction },
];

const planGuides: Array<{
  planId: SubscriptionPlanId;
  idealFor: string;
  whyChoose: string;
  difference: string;
}> = [
  {
    planId: "decouverte",
    idealFor: "Les nouveaux visiteurs et lecteurs occasionnels.",
    whyChoose:
      "Idéal pour découvrir la ligne éditoriale de Codeblog gratuitement, sans aucun engagement ni contrainte de gestion.",
    difference:
      "Donne accès aux articles publics, au flux RSS et à la newsletter hebdomadaire, sans les archives complètes ni les ressources téléchargeables.",
  },
  {
    planId: "lecteur",
    idealFor: "Les passionnés qui lisent régulièrement plusieurs articles par semaine.",
    whyChoose:
      "Passez au forfait Lecteur dès que vous souhaitez explorer les archives complètes et adapter la fréquence d'envoi à votre rythme.",
    difference:
      "Par rapport à Découverte, vous débloquez l'ensemble des archives et les alertes sur vos rubriques favorites.",
  },
  {
    planId: "developpeur",
    idealFor: "Les développeurs qui veulent gagner du temps dans leurs projets.",
    whyChoose:
      "C'est le meilleur équilibre entre tarif et valeur pratique : au-delà de la lecture, vous récupérez des supports concrets réutilisables au quotidien.",
    difference:
      "Par rapport à Lecteur, vous obtenez les guides PDF, fiches techniques téléchargeables et extraits de code commentés prêts à adapter.",
  },
  {
    planId: "pro",
    idealFor: "Les profils seniors, architectes logiciels, freelances et formateurs.",
    whyChoose:
      "Choisissez Pro lorsque vous avez besoin de recul technique approfondi, de dossiers complets et de formats variés (audio et vidéo).",
    difference:
      "Par rapport à Développeur, vous accédez aux études de cas d'architecture, aux contenus multimédias, à l'accès anticipé et au support prioritaire.",
  },
  {
    planId: "equipe",
    idealFor: "Les startups, agences, studios et équipes techniques jusqu'à 10 personnes.",
    whyChoose:
      "Plus avantageux que plusieurs abonnements individuels dès 3 à 4 collaborateurs, avec une gestion unifiée pour toute votre organisation.",
    difference:
      "Par rapport à Pro, vous bénéficiez du partage interne autorisé jusqu'à 10 lecteurs, de la gestion centralisée et d'un interlocuteur dédié.",
  },
];

const faqs = [
  {
    q: "Quels forfaits sont disponibles ?",
    a: "Codeblog propose 5 forfaits adaptés à chaque profil : Découverte (gratuit), Lecteur, Développeur, Pro et Équipe (jusqu'à 10 lecteurs).",
  },
  {
    q: "Comment fonctionne la facturation annuelle ?",
    a: "Choisir le cycle annuel applique une remise de 20 % sur les forfaits payants (Lecteur, Développeur, Pro et Équipe) par rapport au tarif mensuel.",
  },
  {
    q: "Comment est activé un forfait payant ?",
    a: `Aucun débit n'est effectué depuis ce formulaire. Votre demande de souscription est enregistrée avec le forfait et le cycle choisis, puis la rédaction vous transmet les modalités d'activation via ${CONTACT_EMAIL}.`,
  },
  {
    q: "Puis-je changer de forfait ou annuler à tout moment ?",
    a: `Oui, vous pouvez passer à un autre forfait, modifier votre fréquence d'envoi ou demander votre désinscription à tout moment en écrivant à ${CONTACT_EMAIL}.`,
  },
  {
    q: "Comment sont protégées mes données ?",
    a: "Votre adresse e-mail et votre prénom facultatif ne sont jamais exposés publiquement ni transmis à des tiers. Consultez notre politique de confidentialité pour connaître vos droits RGPD.",
  },
  {
    q: "Puis-je suivre Codeblog sans m'inscrire par e-mail ?",
    a: "Oui, notre flux RSS est gratuit et accessible librement dans Feedly, NetNewsWire, Inoreader, Thunderbird ou tout autre lecteur RSS.",
  },
];

export const Route = createFileRoute("/abonnement")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(categoriesQuery());
  },
  head: ({ matches }) => {
    const origin = resolveOriginFromMatches(matches);
    return buildSeoHead({
      title: "S'abonner — Forfaits Codeblog",
      description:
        "Découvrez les 5 forfaits d'abonnement Codeblog (Découverte, Lecteur, Développeur, Pro, Équipe) et notre flux RSS pour suivre nos articles, guides et ressources techniques.",
      path: "/abonnement",
      origin,
      jsonLd: [buildBreadcrumbJsonLd(origin, breadcrumbs)],
    });
  },
  component: SubscribePage,
});

function SubscribePage() {
  const { data: categories } = useSuspenseQuery(categoriesQuery());
  const formSectionRef = useRef<HTMLElement | null>(null);

  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");
  const [selectedPlanId, setSelectedPlanId] = useState<SubscriptionPlanId>("developpeur");
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [frequency, setFrequency] = useState<SubscriptionFrequency>("weekly");
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [consentAccepted, setConsentAccepted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [confirmation, setConfirmation] = useState<{
    email: string;
    planId: SubscriptionPlanId;
    billingCycle: BillingCycle;
  } | null>(null);

  const [rssUrl, setRssUrl] = useState("/rss.xml");
  const [copiedRss, setCopiedRss] = useState(false);

  useEffect(() => {
    setRssUrl(buildAbsoluteUrl(window.location.origin, "/rss.xml"));
  }, []);

  const selectedPlan = getPlanById(selectedPlanId);

  const handleSelectPlan = (planId: SubscriptionPlanId) => {
    setSelectedPlanId(planId);
    setConfirmation(null);
    setFeedback(null);
    formSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const toggleTopic = (slug: string) => {
    setSelectedTopics((prev) =>
      prev.includes(slug) ? prev.filter((item) => item !== slug) : [...prev, slug],
    );
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFeedback(null);

    if (!isValidEmail(email)) {
      setFeedback({ type: "error", text: "Veuillez saisir une adresse e-mail valide." });
      return;
    }

    if (!consentAccepted) {
      setFeedback({
        type: "error",
        text: "Veuillez cocher la case d'accord pour enregistrer votre demande d'abonnement.",
      });
      return;
    }

    setSubmitting(true);
    const result = await subscribeNewsletter({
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
      text: `Merci ! Votre demande pour le forfait ${selectedPlan.name} a bien été enregistrée.`,
    });
  };

  const handleCopyRss = async () => {
    try {
      await navigator.clipboard.writeText(rssUrl);
      setCopiedRss(true);
      window.setTimeout(() => setCopiedRss(false), 2500);
    } catch {
      setCopiedRss(false);
    }
  };

  const confirmedPlan = confirmation ? getPlanById(confirmation.planId) : null;

  return (
    <Page>
      <Breadcrumbs items={breadcrumbs} />

      <header className="mt-4 border-b border-border pb-8 sm:pb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
          Abonnements &amp; Forfaits
        </p>
        <h1 className="mt-2 max-w-3xl font-serif text-3xl leading-tight text-foreground sm:text-4xl md:text-5xl">
          S'abonner à {SITE_NAME}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          Choisissez l'un de nos 5 forfaits selon votre pratique : du suivi gratuit de nos articles
          jusqu'aux dossiers approfondis et à l'accès d'équipe.
        </p>

        <nav
          aria-label="Liens rapides d'abonnement"
          className="mt-6 flex flex-wrap gap-x-6 gap-y-2.5 text-sm"
        >
          <Link
            to="/politique-adhesion"
            className="font-medium text-primary underline underline-offset-4 hover:text-primary/80"
          >
            Politique d'adhésion
          </Link>
          <a
            href="#forfaits"
            className="text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-primary hover:decoration-primary"
          >
            Nos 5 forfaits
          </a>
          <a
            href="#choisir-un-plan"
            className="text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-primary hover:decoration-primary"
          >
            Pourquoi choisir un plan plutôt que l'autre
          </a>
          <a
            href="#comparatif"
            className="text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-primary hover:decoration-primary"
          >
            Comparer les offres
          </a>
          <a
            href="#souscription"
            className="text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-primary hover:decoration-primary"
          >
            Souscrire
          </a>
          <a
            href="#rss"
            className="text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-primary hover:decoration-primary"
          >
            Flux RSS gratuit
          </a>
        </nav>
      </header>

      <section id="forfaits" className="mt-10 scroll-mt-8" aria-labelledby="forfaits-heading">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              5 formules disponibles
            </p>
            <h2
              id="forfaits-heading"
              className="mt-2 font-serif text-2xl text-foreground sm:text-3xl"
            >
              Nos forfaits d'abonnement
            </h2>
          </div>

          <div
            role="group"
            aria-label="Cycle de facturation"
            className="inline-flex w-fit border border-border bg-background p-1"
          >
            <button
              type="button"
              onClick={() => setBillingCycle("monthly")}
              aria-pressed={billingCycle === "monthly"}
              className={`cursor-pointer px-4 py-2 text-xs font-medium transition-colors sm:text-sm ${
                billingCycle === "monthly"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Mensuel
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle("annual")}
              aria-pressed={billingCycle === "annual"}
              className={`cursor-pointer px-4 py-2 text-xs font-medium transition-colors sm:text-sm ${
                billingCycle === "annual"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Annuel (-20 %)
            </button>
          </div>
        </div>

        <div className="mt-8 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-6">
          {SUBSCRIPTION_PLANS.map((plan, index) => {
            const isSelected = selectedPlanId === plan.id;
            const colSpanClass = index < 3 ? "lg:col-span-2" : "lg:col-span-3";
            const annualMonthly = getAnnualMonthlyEquivalent(plan);

            return (
              <article
                key={plan.id}
                className={`flex min-w-0 flex-col justify-between p-6 transition-colors sm:p-7 ${colSpanClass} ${
                  plan.highlight ? "bg-accent/55" : isSelected ? "bg-accent/30" : "bg-background"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                        {plan.seats}
                      </p>
                      <h3 className="mt-1 font-serif text-2xl text-foreground">{plan.name}</h3>
                    </div>
                    {plan.badge && (
                      <span
                        className={`shrink-0 border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${
                          plan.highlight
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-background text-foreground"
                        }`}
                      >
                        {plan.badge}
                      </span>
                    )}
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {plan.tagline}
                  </p>

                  <div className="mt-6 border-y border-border py-4">
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-serif text-4xl tracking-tight text-foreground tabular-nums">
                        {formatPlanPrice(plan, billingCycle)}
                      </span>
                      {plan.monthlyPriceEur > 0 && (
                        <span className="text-sm text-muted-foreground">
                          / {billingCycle === "annual" ? "an" : "mois"}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 min-h-4 text-xs text-muted-foreground">
                      {plan.monthlyPriceEur === 0
                        ? "Sans engagement · Gratuit à vie"
                        : billingCycle === "annual"
                          ? `Soit ${annualMonthly.toFixed(2).replace(".", ",")} € / mois (-20 %)`
                          : `Ou ${plan.annualPriceEur} € / an avec la remise annuelle`}
                    </p>
                  </div>

                  <ul className="mt-6 space-y-2.5 text-sm leading-snug text-foreground/90">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5">
                        <Check
                          aria-hidden="true"
                          className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 pt-2">
                  <Button
                    type="button"
                    variant={plan.highlight || isSelected ? "default" : "outline"}
                    onClick={() => handleSelectPlan(plan.id)}
                    className="min-h-11 w-full rounded-none"
                  >
                    {isSelected ? `Forfait sélectionné — ${plan.name}` : plan.ctaLabel}
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section
        id="choisir-un-plan"
        className="mt-14 scroll-mt-8 border-t border-border pt-10"
        aria-labelledby="choisir-un-plan-heading"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              Guide de choix
            </p>
            <h2
              id="choisir-un-plan-heading"
              className="mt-2 font-serif text-2xl text-foreground sm:text-3xl"
            >
              Pourquoi choisir un plan plutôt que l'autre ?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Chaque forfait répond à une étape précise : la simple veille gratuite, la lecture
              régulière, la pratique technique outillée, l'expertise avancée ou la formation
              d'équipe.
            </p>
          </div>
          <Link
            to="/politique-adhesion"
            className="shrink-0 text-sm font-medium text-primary underline underline-offset-4 hover:text-primary/80"
          >
            Lire la politique d'adhésion
          </Link>
        </div>

        <div className="mt-8 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-6">
          {planGuides.map((guide, index) => {
            const plan = getPlanById(guide.planId);
            const colSpanClass = index < 3 ? "lg:col-span-2" : "lg:col-span-3";
            return (
              <article
                key={guide.planId}
                className={`flex min-w-0 flex-col justify-between bg-background p-5 sm:p-6 ${colSpanClass}`}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2 border-b border-border pb-3">
                    <h3 className="font-serif text-xl text-foreground">{plan.name}</h3>
                    <span className="text-xs font-medium text-muted-foreground tabular-nums">
                      {formatPlanPrice(plan, billingCycle)}
                      {plan.monthlyPriceEur > 0
                        ? billingCycle === "annual"
                          ? " / an"
                          : " / mois"
                        : ""}
                    </span>
                  </div>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                    Pour qui ?
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-foreground/90">
                    {guide.idealFor}
                  </p>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    Pourquoi le choisir ?
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {guide.whyChoose}
                  </p>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    Ce qui le distingue
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {guide.difference}
                  </p>
                </div>

                <div className="mt-5 pt-2">
                  <button
                    type="button"
                    onClick={() => handleSelectPlan(plan.id)}
                    className="cursor-pointer text-sm font-medium text-primary underline underline-offset-4 hover:text-primary/80"
                  >
                    Sélectionner {plan.name}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section id="comparatif" className="mt-14 scroll-mt-8" aria-labelledby="comparatif-heading">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
          Vue d'ensemble
        </p>
        <h2
          id="comparatif-heading"
          className="mt-2 font-serif text-2xl text-foreground sm:text-3xl"
        >
          Comparer les 5 forfaits
        </h2>

        <div className="mt-6 overflow-x-auto border border-border">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                <th className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Avantage
                </th>
                {SUBSCRIPTION_PLANS.map((plan) => (
                  <th
                    key={plan.id}
                    className={`px-4 py-3.5 text-center font-serif text-base font-normal text-foreground ${
                      selectedPlanId === plan.id ? "bg-accent/50 text-primary" : ""
                    }`}
                  >
                    <div>{plan.name}</div>
                    <div className="mt-0.5 font-sans text-xs font-medium text-muted-foreground tabular-nums">
                      {formatPlanPrice(plan, billingCycle)}
                      {plan.monthlyPriceEur > 0
                        ? billingCycle === "annual"
                          ? "/an"
                          : "/mois"
                        : ""}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border bg-background">
              {comparisonRows.map((row) => (
                <tr key={row.label}>
                  <td className="px-4 py-3 font-medium text-foreground">{row.label}</td>
                  {SUBSCRIPTION_PLANS.map((plan) => {
                    const value = row.getValue(plan);
                    return (
                      <td
                        key={`${row.label}-${plan.id}`}
                        className={`px-4 py-3 text-center ${
                          selectedPlanId === plan.id ? "bg-accent/25" : ""
                        }`}
                      >
                        {typeof value === "boolean" ? (
                          value ? (
                            <Check aria-label="Inclus" className="mx-auto h-4 w-4 text-primary" />
                          ) : (
                            <Minus
                              aria-label="Non inclus"
                              className="mx-auto h-4 w-4 text-muted-foreground/50"
                            />
                          )
                        ) : (
                          <span className="text-xs text-muted-foreground">{value}</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section
        id="souscription"
        ref={formSectionRef}
        className="mt-14 grid scroll-mt-8 gap-10 lg:grid-cols-[1.25fr_0.75fr] lg:items-start"
        aria-labelledby="souscription-heading"
      >
        <div className="min-w-0 border border-border bg-background p-5 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            Inscription &amp; souscription
          </p>
          <h2
            id="souscription-heading"
            className="mt-2 font-serif text-2xl text-foreground sm:text-3xl"
          >
            Finaliser votre abonnement
          </h2>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border border-primary/35 bg-accent/45 px-4 py-3 text-sm">
            <div>
              <span className="text-muted-foreground">Forfait choisi : </span>
              <strong className="font-semibold text-foreground">{selectedPlan.name}</strong>
              <span className="text-muted-foreground"> · {selectedPlan.seats}</span>
            </div>
            <div className="font-serif text-lg text-foreground tabular-nums">
              {formatPlanPrice(selectedPlan, billingCycle)}
              {selectedPlan.monthlyPriceEur > 0 && (
                <span className="font-sans text-xs text-muted-foreground">
                  {" "}
                  / {billingCycle === "annual" ? "an" : "mois"}
                </span>
              )}
            </div>
          </div>

          {confirmation && confirmedPlan ? (
            <div role="status" className="mt-6 border border-primary/40 bg-accent/50 p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <CheckCircle2 aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <div className="min-w-0">
                  <h3 className="font-serif text-xl text-foreground">
                    {confirmedPlan.monthlyPriceEur === 0
                      ? "Inscription confirmée"
                      : "Demande d'abonnement enregistrée"}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-foreground/85 break-words">
                    L'adresse <strong>{confirmation.email}</strong> est enregistrée pour le forfait{" "}
                    <strong>{confirmedPlan.name}</strong> (
                    {confirmedPlan.monthlyPriceEur === 0
                      ? "gratuit"
                      : `${formatPlanPrice(confirmedPlan, confirmation.billingCycle)} / ${
                          confirmation.billingCycle === "annual" ? "an" : "mois"
                        }`}
                    ).
                  </p>
                  {confirmedPlan.monthlyPriceEur > 0 && (
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      Aucun paiement n'a été prélevé ici. Pour finaliser l'activation et les
                      modalités de règlement, la rédaction vous répondra à l'adresse indiquée (ou
                      écrivez à{" "}
                      <a
                        href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
                          `Abonnement forfait ${confirmedPlan.name} (${confirmation.billingCycle === "annual" ? "annuel" : "mensuel"})`,
                        )}`}
                        className="font-medium text-primary underline"
                      >
                        {CONTACT_EMAIL}
                      </a>
                      ).
                    </p>
                  )}
                  <div className="mt-4 flex flex-wrap gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="rounded-none bg-background"
                      onClick={() => {
                        setConfirmation(null);
                        setFeedback(null);
                      }}
                    >
                      Inscrire une autre adresse
                    </Button>
                    <Link
                      to="/"
                      className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-primary hover:underline"
                    >
                      Retour aux articles
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="sub-plan">Forfait</Label>
                  <select
                    id="sub-plan"
                    value={selectedPlanId}
                    onChange={(e) => setSelectedPlanId(e.target.value as SubscriptionPlanId)}
                    className="flex h-10 w-full rounded-none border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary"
                  >
                    {SUBSCRIPTION_PLANS.map((plan) => (
                      <option key={plan.id} value={plan.id}>
                        {plan.name} — {formatPlanPrice(plan, billingCycle)}
                        {plan.monthlyPriceEur > 0
                          ? billingCycle === "annual"
                            ? " / an"
                            : " / mois"
                          : ""}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="sub-cycle">Cycle de facturation</Label>
                  <select
                    id="sub-cycle"
                    value={billingCycle}
                    onChange={(e) => setBillingCycle(e.target.value as BillingCycle)}
                    className="flex h-10 w-full rounded-none border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary"
                  >
                    <option value="monthly">Mensuel</option>
                    <option value="annual">Annuel (-20 %)</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="sub-firstname">Prénom ou organisation (facultatif)</Label>
                  <Input
                    id="sub-firstname"
                    type="text"
                    maxLength={80}
                    autoComplete="given-name"
                    placeholder="Ex. Camille"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="rounded-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="sub-email">Adresse e-mail *</Label>
                  <Input
                    id="sub-email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="nom@exemple.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="rounded-none"
                  />
                </div>
              </div>

              <fieldset className="space-y-2.5">
                <legend className="text-sm font-medium text-foreground">Fréquence d'envoi</legend>
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {frequencyOptions.map((option) => {
                    const selected = frequency === option.value;
                    return (
                      <label
                        key={option.value}
                        className={`flex cursor-pointer flex-col gap-1 border p-3.5 text-sm transition-colors ${
                          selected
                            ? "border-primary bg-accent/60"
                            : "border-border bg-background hover:border-primary/50"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="radio"
                            name="frequency"
                            value={option.value}
                            checked={selected}
                            onChange={() => setFrequency(option.value)}
                            className="accent-primary"
                          />
                          <span className="font-medium text-foreground">{option.label}</span>
                        </div>
                        <span className="pl-6 text-xs leading-relaxed text-muted-foreground">
                          {option.description}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              {categories.length > 0 && (
                <fieldset className="space-y-2.5">
                  <legend className="text-sm font-medium text-foreground">
                    Rubriques souhaitées (facultatif)
                  </legend>
                  <div className="flex flex-wrap gap-2.5">
                    {categories.map((cat) => {
                      const checked = selectedTopics.includes(cat.slug);
                      return (
                        <label
                          key={cat.id}
                          className={`inline-flex min-h-10 cursor-pointer items-center gap-2 border px-3.5 py-2 text-sm transition-colors ${
                            checked
                              ? "border-primary bg-accent/60 text-foreground"
                              : "border-border bg-background text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          <Checkbox
                            checked={checked}
                            onCheckedChange={() => toggleTopic(cat.slug)}
                            aria-label={`Suivre la rubrique ${cat.name}`}
                          />
                          <span>{cat.name}</span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              )}

              <div className="flex items-start gap-2.5 border-t border-border pt-4">
                <Checkbox
                  id="sub-consent"
                  checked={consentAccepted}
                  onCheckedChange={(value) => setConsentAccepted(value === true)}
                  className="mt-0.5"
                />
                <Label
                  htmlFor="sub-consent"
                  className="cursor-pointer text-xs leading-relaxed font-normal text-muted-foreground"
                >
                  J'accepte la{" "}
                  <Link to="/politique-adhesion" className="text-primary underline">
                    politique d'adhésion
                  </Link>{" "}
                  et que mon adresse e-mail soit enregistrée pour la gestion du forfait choisi et
                  les communications éditoriales de {SITE_NAME}. Désinscription possible à tout
                  moment. Voir la{" "}
                  <Link to="/confidentialite" className="text-primary underline">
                    politique de confidentialité
                  </Link>
                  .
                </Label>
              </div>

              {feedback && (
                <div
                  role={feedback.type === "error" ? "alert" : "status"}
                  className={`border px-4 py-3 text-sm ${
                    feedback.type === "success"
                      ? "border-primary/40 bg-accent/50 text-foreground"
                      : "border-destructive/40 bg-destructive/5 text-destructive"
                  }`}
                >
                  {feedback.text}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs text-muted-foreground">
                  {selectedPlan.monthlyPriceEur === 0
                    ? "Gratuit · Sans engagement"
                    : "Aucun prélèvement immédiat · Activation confirmée par e-mail"}
                </p>
                <Button type="submit" disabled={submitting} className="min-h-11 rounded-none px-6">
                  {submitting
                    ? "Enregistrement..."
                    : selectedPlan.monthlyPriceEur === 0
                      ? "S'abonner gratuitement"
                      : `Souscrire à ${selectedPlan.name}`}
                </Button>
              </div>
            </form>
          )}
        </div>

        <aside
          id="rss"
          className="min-w-0 scroll-mt-8 border border-border bg-accent/40 p-5 sm:p-7"
          aria-labelledby="rss-heading"
        >
          <div className="flex items-center gap-2 text-primary">
            <Rss aria-hidden="true" className="h-5 w-5 shrink-0" />
            <p className="text-xs font-semibold uppercase tracking-[0.2em]">Lecteur RSS</p>
          </div>
          <h2 id="rss-heading" className="mt-2 font-serif text-2xl text-foreground">
            Suivre gratuitement sans e-mail
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Copiez l'adresse ci-dessous dans Feedly, Inoreader, NetNewsWire, Thunderbird ou tout
            autre lecteur RSS compatible pour recevoir chaque nouvel article instantanément.
          </p>

          <div className="mt-5 space-y-2.5">
            <Label htmlFor="rss-feed-url" className="text-xs uppercase tracking-wider">
              Adresse du flux RSS
            </Label>
            <Input
              id="rss-feed-url"
              readOnly
              value={rssUrl}
              onFocus={(e) => e.currentTarget.select()}
              className="rounded-none bg-background font-mono text-xs"
            />
            <div className="flex flex-wrap gap-2.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void handleCopyRss()}
                className="min-h-10 flex-1 rounded-none bg-background"
              >
                {copiedRss ? (
                  <>
                    <Check aria-hidden="true" className="h-4 w-4 text-primary" />
                    <span>URL copiée</span>
                  </>
                ) : (
                  <>
                    <Copy aria-hidden="true" className="h-4 w-4" />
                    <span>Copier le flux</span>
                  </>
                )}
              </Button>
              <a
                href="/rss.xml"
                className="inline-flex min-h-10 items-center justify-center bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Ouvrir RSS
              </a>
            </div>
          </div>

          <div className="mt-6 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
            <p className="font-medium text-foreground">Forfait Équipe ou devis personnalisé ?</p>
            <p className="mt-1">
              Pour plus de 10 lecteurs, une facturation entreprise ou toute question sur votre
              abonnement, écrivez à{" "}
              <a
                href={`mailto:${CONTACT_EMAIL}?subject=Forfait%20Codeblog`}
                className="break-all text-primary hover:underline"
              >
                {CONTACT_EMAIL}
              </a>
              .
            </p>
          </div>
        </aside>
      </section>

      <section
        id="faq"
        className="mt-14 scroll-mt-8 border-t border-border pt-10"
        aria-labelledby="faq-heading"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
          Questions fréquentes
        </p>
        <h2 id="faq-heading" className="mt-2 font-serif text-2xl text-foreground sm:text-3xl">
          Forfaits, activation &amp; désabonnement
        </h2>
        <dl className="mt-8 grid gap-8 sm:grid-cols-2">
          {faqs.map((item) => (
            <div key={item.q} className="min-w-0 border-t border-border pt-4">
              <dt className="font-serif text-lg text-foreground">{item.q}</dt>
              <dd className="mt-2 text-sm leading-relaxed text-muted-foreground break-words">
                {item.a}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </Page>
  );
}
