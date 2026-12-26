import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, Minus } from "lucide-react";
import {
  formatPaidPlanPrice,
  getPaidAnnualMonthlyEquivalent,
  getPaidPlanById,
  PAID_PLANS,
  type BillingCycle,
  type PaidPlan,
  type PaidPlanId,
} from "@backend/paid-plans";
import { Button } from "@/components/ui/button";

type PaidPlansModuleProps = {
  billingCycle: BillingCycle;
  onBillingCycleChange: (cycle: BillingCycle) => void;
  selectedPlanId: PaidPlanId;
  onSelectPlan: (planId: PaidPlanId) => void;
  activeGuideId: PaidPlanId;
  onSelectGuide: (planId: PaidPlanId) => void;
  onGoToCheckout: (planId: PaidPlanId) => void;
};

const comparisonRows: Array<{
  label: string;
  getValue: (plan: PaidPlan) => boolean | string;
}> = [
  { label: "Profondeur d'archives", getValue: (p) => p.comparison.archives },
  { label: "Fréquence libre & alertes ciblées", getValue: (p) => p.comparison.frequenceEtAlertes },
  { label: "Lecture sans publicité & favoris", getValue: (p) => p.comparison.lectureSansPub },
  { label: "Guides PDF & code prêt en prod", getValue: (p) => p.comparison.guidesPdfCode },
  { label: "Checklists d'audit technique", getValue: (p) => p.comparison.checklistsAudit },
  { label: "Études de cas d'architecture", getValue: (p) => p.comparison.etudesDeCas },
  { label: "Audio, vidéo & replays d'ateliers", getValue: (p) => p.comparison.audioVideoAteliers },
  { label: "Accès anticipé aux dossiers", getValue: (p) => p.comparison.accesAnticipe },
  { label: "Échange avec la rédaction", getValue: (p) => p.comparison.sessionRedaction },
  { label: "Sujets prioritaires commandés", getValue: (p) => p.comparison.sujetsPrioritaires },
  { label: "Nombre de comptes inclus", getValue: (p) => p.comparison.accesEquipe },
  { label: "Délai garanti du support", getValue: (p) => p.comparison.supportRedaction },
];

function getTierCardClasses(plan: PaidPlan, isSelected: boolean): string {
  if (plan.tier === 4) {
    return isSelected
      ? "border-foreground bg-foreground text-background shadow-lg ring-2 ring-primary/40"
      : "border-foreground/90 bg-foreground text-background hover:shadow-lg";
  }
  if (isSelected) {
    return "border-primary bg-accent/35 shadow-sm ring-2 ring-primary/25";
  }
  if (plan.tier === 3) {
    return "border-foreground/35 bg-muted/40 hover:border-primary hover:shadow-md";
  }
  if (plan.highlight) {
    return "border-primary/45 bg-background hover:border-primary hover:shadow-md";
  }
  return "border-border bg-background hover:border-foreground/25 hover:shadow-md";
}

export function PaidPlansModule({
  billingCycle,
  onBillingCycleChange,
  selectedPlanId,
  onSelectPlan,
  activeGuideId,
  onSelectGuide,
  onGoToCheckout,
}: PaidPlansModuleProps) {
  const activeGuidePlan = getPaidPlanById(activeGuideId);

  return (
    <div className="space-y-16">
      <section id="forfaits" className="scroll-mt-8" aria-labelledby="forfaits-heading">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Module payant · 4 paliers membres &amp; organisations
            </p>
            <h2
              id="forfaits-heading"
              className="mt-1 font-serif text-2xl tracking-tight text-foreground sm:text-3xl"
            >
              Forfaits payants Codeblog
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
              Chaque niveau apporte un saut concret : archives, livrables PDF &amp; code, expertise
              multimédia et licence équipe jusqu'à 10 collaborateurs.
            </p>
          </div>

          <div
            role="group"
            aria-label="Cycle de facturation"
            className="relative grid w-full max-w-[272px] shrink-0 grid-cols-2 rounded-xl bg-muted p-1"
          >
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-lg bg-background shadow-sm transition-transform duration-200 ease-out ${
                billingCycle === "annual" ? "translate-x-[calc(100%+4px)]" : "translate-x-0"
              }`}
            />
            <button
              type="button"
              onClick={() => onBillingCycleChange("monthly")}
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
              onClick={() => onBillingCycleChange("annual")}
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

        <div className="mt-7 grid gap-5 md:grid-cols-2">
          {PAID_PLANS.map((plan) => {
            const isSelected = selectedPlanId === plan.id;
            const isDark = plan.tier === 4;
            const annualMonthly = getPaidAnnualMonthlyEquivalent(plan);

            return (
              <article
                key={plan.id}
                onClick={() => onSelectPlan(plan.id)}
                className={`group relative flex min-w-0 cursor-pointer flex-col justify-between rounded-2xl border p-6 transition-all duration-200 hover:-translate-y-0.5 sm:p-7 ${getTierCardClasses(
                  plan,
                  isSelected,
                )}`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p
                        className={`text-xs font-medium ${
                          isDark ? "text-background/70" : "text-primary"
                        }`}
                      >
                        {plan.tierLabel} · {plan.seats}
                        {plan.badge ? ` · ${plan.badge}` : ""}
                      </p>
                      <h3
                        className={`mt-1 font-serif text-3xl tracking-tight ${
                          isDark ? "text-background" : "text-foreground"
                        }`}
                      >
                        {plan.name}
                      </h3>
                    </div>
                    <span
                      aria-hidden="true"
                      className={`mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-all duration-200 ${
                        isSelected
                          ? "scale-100 border-primary bg-primary text-primary-foreground"
                          : isDark
                            ? "scale-95 border-background/35 bg-transparent text-transparent"
                            : "scale-95 border-border bg-background text-transparent group-hover:border-primary/50"
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  </div>

                  <p
                    className={`mt-2.5 text-sm leading-relaxed ${
                      isDark ? "text-background/80" : "text-muted-foreground"
                    }`}
                  >
                    {plan.tagline}
                  </p>

                  <div
                    className={`mt-5 border-t pt-5 ${
                      isDark ? "border-background/15" : "border-border/80"
                    }`}
                  >
                    <div className="flex items-baseline gap-1.5">
                      <span
                        className={`font-serif text-4xl tracking-tight tabular-nums sm:text-5xl ${
                          isDark ? "text-background" : "text-foreground"
                        }`}
                      >
                        {formatPaidPlanPrice(plan, billingCycle)}
                      </span>
                      <span
                        className={`text-sm ${
                          isDark ? "text-background/70" : "text-muted-foreground"
                        }`}
                      >
                        / {billingCycle === "annual" ? "an" : "mois"}
                      </span>
                    </div>
                    <p
                      className={`mt-1.5 text-xs tabular-nums ${
                        isDark ? "text-background/70" : "text-muted-foreground"
                      }`}
                    >
                      {billingCycle === "annual"
                        ? `Soit ${annualMonthly.toFixed(2).replace(".", ",")} € / mois (-20 % sur l'année)`
                        : `Ou ${plan.annualPriceEur} € / an en annuel (-20 %)`}
                    </p>
                  </div>

                  <dl
                    className={`mt-5 grid grid-cols-2 gap-3 rounded-xl p-3.5 text-xs ${
                      isDark ? "bg-background/10" : "bg-muted/55"
                    }`}
                  >
                    <div>
                      <dt className={isDark ? "text-background/65" : "text-muted-foreground"}>
                        Archives
                      </dt>
                      <dd
                        className={`mt-0.5 font-semibold ${
                          isDark ? "text-background" : "text-foreground"
                        }`}
                      >
                        {plan.metrics.archives}
                      </dd>
                    </div>
                    <div>
                      <dt className={isDark ? "text-background/65" : "text-muted-foreground"}>
                        PDF &amp; code
                      </dt>
                      <dd
                        className={`mt-0.5 font-semibold ${
                          isDark ? "text-background" : "text-foreground"
                        }`}
                      >
                        {plan.metrics.downloads}
                      </dd>
                    </div>
                    <div>
                      <dt className={isDark ? "text-background/65" : "text-muted-foreground"}>
                        Support SLA
                      </dt>
                      <dd
                        className={`mt-0.5 font-semibold ${
                          isDark ? "text-background" : "text-foreground"
                        }`}
                      >
                        {plan.metrics.supportSla}
                      </dd>
                    </div>
                    <div>
                      <dt className={isDark ? "text-background/65" : "text-muted-foreground"}>
                        Avant-première
                      </dt>
                      <dd
                        className={`mt-0.5 font-semibold ${
                          isDark ? "text-background" : "text-foreground"
                        }`}
                      >
                        {plan.metrics.earlyAccess}
                      </dd>
                    </div>
                  </dl>

                  {plan.inheritsFrom && (
                    <p
                      className={`mt-5 text-xs font-semibold ${
                        isDark ? "text-background/85" : "text-primary"
                      }`}
                    >
                      Tout ce qui est dans {plan.inheritsFrom}, plus :
                    </p>
                  )}

                  <ul
                    className={`${plan.inheritsFrom ? "mt-2.5" : "mt-5"} space-y-2.5 text-sm leading-snug ${
                      isDark ? "text-background/90" : "text-foreground/90"
                    }`}
                  >
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5">
                        <Check
                          aria-hidden="true"
                          className={`mt-0.5 h-4 w-4 shrink-0 ${
                            isDark ? "text-background" : "text-primary"
                          }`}
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7 pt-2">
                  <Button
                    type="button"
                    variant={isDark ? "secondary" : isSelected ? "default" : "outline"}
                    onClick={(event) => {
                      event.stopPropagation();
                      onGoToCheckout(plan.id);
                    }}
                    className="min-h-11 w-full rounded-xl transition-transform active:scale-[0.98]"
                  >
                    {plan.ctaLabel}
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section
        id="choisir-un-plan"
        className="scroll-mt-8"
        aria-labelledby="choisir-un-plan-heading"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h2
              id="choisir-un-plan-heading"
              className="font-serif text-2xl tracking-tight text-foreground sm:text-3xl"
            >
              Pourquoi passer au palier supérieur ?
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Explorez le saut concret apporté par chaque forfait payant.
            </p>
          </div>
          <Link
            to="/politique-adhesion"
            className="shrink-0 text-sm font-medium text-primary underline underline-offset-4 hover:text-primary/80"
          >
            Lire la politique d'adhésion
          </Link>
        </div>

        <div
          role="tablist"
          aria-label="Choisir un forfait payant à explorer"
          className="mt-6 flex gap-2 overflow-x-auto pb-2"
        >
          {PAID_PLANS.map((plan) => {
            const active = activeGuideId === plan.id;
            return (
              <button
                key={plan.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectGuide(plan.id)}
                className={`min-h-10 shrink-0 cursor-pointer rounded-xl border px-4 py-2 text-sm font-medium transition-all active:scale-[0.98] ${
                  active
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "border-border bg-background text-foreground/80 hover:border-primary/40 hover:text-foreground"
                }`}
              >
                {plan.tier}. {plan.name}
              </button>
            );
          })}
        </div>

        <div className="mt-3 rounded-2xl border border-border bg-accent/25 p-6 transition-all sm:p-8">
          <div className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-serif text-2xl text-foreground">
                {activeGuidePlan.tierLabel} — {activeGuidePlan.name}
              </h3>
              <p className="mt-1 text-sm text-muted-foreground tabular-nums">
                {activeGuidePlan.seats} · {formatPaidPlanPrice(activeGuidePlan, billingCycle)} /{" "}
                {billingCycle === "annual" ? "an" : "mois"} · Support{" "}
                {activeGuidePlan.metrics.supportSla}
              </p>
            </div>
            <Button
              type="button"
              onClick={() => onGoToCheckout(activeGuidePlan.id)}
              className="min-h-10 shrink-0 rounded-xl px-5 transition-transform active:scale-[0.98]"
            >
              S'abonner à {activeGuidePlan.name}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Button>
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-3">
            <div>
              <p className="text-xs font-semibold text-primary">Pour qui ?</p>
              <p className="mt-1.5 text-sm leading-relaxed text-foreground/90">
                {activeGuidePlan.guide.idealFor}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-foreground">Pourquoi le choisir ?</p>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {activeGuidePlan.guide.whyChoose}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-foreground">Le grand saut</p>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {activeGuidePlan.guide.majorLeap}
              </p>
            </div>
          </div>

          <p className="mt-5 border-t border-border/80 pt-4 text-xs text-muted-foreground">
            {activeGuidePlan.guide.nextStep}
          </p>
        </div>
      </section>

      <section id="comparatif" className="scroll-mt-8" aria-labelledby="comparatif-heading">
        <h2
          id="comparatif-heading"
          className="font-serif text-2xl tracking-tight text-foreground sm:text-3xl"
        >
          Comparatif des 4 forfaits payants
        </h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Cliquez sur l'en-tête d'un forfait pour le mettre en évidence. L'accès gratuit fait
          l'objet d'un module séparé plus bas.
        </p>

        <div className="mt-6 overflow-x-auto rounded-2xl border border-border bg-background">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                <th className="px-5 py-4 text-xs font-semibold text-muted-foreground">
                  Fonctionnalité &amp; niveau
                </th>
                {PAID_PLANS.map((plan) => {
                  const selected = selectedPlanId === plan.id;
                  return (
                    <th
                      key={plan.id}
                      onClick={() => onSelectPlan(plan.id)}
                      className={`cursor-pointer px-4 py-4 text-center font-serif text-base font-normal transition-colors ${
                        selected ? "bg-accent/60 text-primary" : "text-foreground hover:bg-muted/60"
                      }`}
                    >
                      <div>{plan.name}</div>
                      <div className="mt-0.5 font-sans text-xs font-medium text-muted-foreground tabular-nums">
                        {formatPaidPlanPrice(plan, billingCycle)}/
                        {billingCycle === "annual" ? "an" : "mois"}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/80">
              {comparisonRows.map((row) => (
                <tr key={row.label} className="transition-colors hover:bg-muted/20">
                  <td className="px-5 py-3.5 font-medium text-foreground">{row.label}</td>
                  {PAID_PLANS.map((plan) => {
                    const value = row.getValue(plan);
                    return (
                      <td
                        key={`${row.label}-${plan.id}`}
                        className={`px-4 py-3.5 text-center transition-colors ${
                          selectedPlanId === plan.id ? "bg-accent/30" : ""
                        }`}
                      >
                        {typeof value === "boolean" ? (
                          value ? (
                            <Check aria-label="Inclus" className="mx-auto h-4 w-4 text-primary" />
                          ) : (
                            <Minus
                              aria-label="Non inclus"
                              className="mx-auto h-4 w-4 text-muted-foreground/40"
                            />
                          )
                        ) : (
                          <span
                            className={`text-xs ${
                              value === "—"
                                ? "text-muted-foreground/50"
                                : "font-medium text-foreground"
                            }`}
                          >
                            {value}
                          </span>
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
    </div>
  );
}
