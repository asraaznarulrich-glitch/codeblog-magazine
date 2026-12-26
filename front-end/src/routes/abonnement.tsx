import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, ChevronDown } from "lucide-react";
import { useState } from "react";
import type { BillingCycle, PaidPlanId } from "@backend/paid-plans";
import { BlogMark } from "@/components/blog/BrandMark";
import { Breadcrumbs } from "@/components/blog/Breadcrumbs";
import { FreeAccessModule } from "@/components/blog/FreeAccessModule";
import { Page } from "@/components/blog/Layout";
import { PaidPlansModule } from "@/components/blog/PaidPlansModule";
import { SubscriptionAccessGate } from "@/components/blog/SubscriptionAccessGate";
import { Button } from "@/components/ui/button";
import {
  buildBreadcrumbJsonLd,
  buildSeoHead,
  resolveOriginFromMatches,
  type BreadcrumbItem,
} from "@/lib/seo";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/site";

const breadcrumbs: BreadcrumbItem[] = [
  { name: "Accueil", path: "/" },
  { name: "S'abonner", path: "/abonnement" },
];

const faqs = [
  {
    q: "Pourquoi l'accès gratuit est-il séparé des forfaits payants ?",
    a: "L'accès gratuit (module Découverte) donne uniquement accès aux articles récents (30 derniers jours), au résumé hebdomadaire fixe et au flux RSS. Les 4 forfaits payants (Lecteur, Développeur, Pro et Équipe) regroupent les fonctionnalités membres complètes, avec leur propre parcours de souscription.",
  },
  {
    q: "Quelle est la différence majeure entre chaque forfait payant ?",
    a: "Lecteur (7 €) débloque 100 % des archives et les alertes ciblées. Développeur (15 €) ajoute 20 guides PDF/mois, du code commenté et des checklists. Pro (35 €) passe en illimité avec les études d'architecture, l'audio/vidéo, l'accès anticipé 7 jours et 1 Q&A/mois. Équipe (99 €) couvre 10 collaborateurs avec partage interne, atelier privé trimestriel, 2 sujets prioritaires et support dédié 4 h.",
  },
  {
    q: "Comment fonctionne la remise annuelle ?",
    a: "En choisissant le cycle annuel sur les forfaits payants, une remise immédiate de 20 % s'applique sur Lecteur, Développeur, Pro et Équipe.",
  },
  {
    q: "Comment sont activés les forfaits payants ?",
    a: "Aucun débit bancaire n'est effectué automatiquement depuis le site : votre demande est enregistrée depuis la page dédiée de souscription, puis la rédaction vous envoie par e-mail les modalités d'activation.",
  },
  {
    q: "Puis-je passer d'un forfait à un autre ou annuler ?",
    a: `Oui, vous pouvez évoluer vers un palier supérieur, ajuster votre abonnement ou demander la résiliation à tout moment en écrivant à ${CONTACT_EMAIL}.`,
  },
];

export const Route = createFileRoute("/abonnement")({
  head: ({ matches }) => {
    const origin = resolveOriginFromMatches(matches);
    return buildSeoHead({
      title: "S'abonner — Forfaits payants & accès gratuit",
      description:
        "Comparez les 4 forfaits payants Codeblog (Lecteur, Développeur, Pro, Équipe) et accédez au module indépendant gratuit (Découverte).",
      path: "/abonnement",
      origin,
      noindex: true,
      jsonLd: [buildBreadcrumbJsonLd(origin, breadcrumbs)],
    });
  },
  component: () => (
    <SubscriptionAccessGate>
      <SubscribePage />
    </SubscriptionAccessGate>
  ),
});

function SubscribePage() {
  const navigate = useNavigate();

  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");
  const [selectedPlanId, setSelectedPlanId] = useState<PaidPlanId>("developpeur");
  const [activeGuideId, setActiveGuideId] = useState<PaidPlanId>("developpeur");
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const handleSelectPlan = (planId: PaidPlanId) => {
    setSelectedPlanId(planId);
    setActiveGuideId(planId);
  };

  const handleGoToCheckout = (planId: PaidPlanId = selectedPlanId) => {
    setSelectedPlanId(planId);
    setActiveGuideId(planId);
    void navigate({
      to: "/souscrire",
      search: { plan: planId, cycle: billingCycle },
    });
  };

  return (
    <Page>
      <Breadcrumbs items={breadcrumbs} />

      <header className="mt-5 pb-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <BlogMark className="h-14 w-14 shrink-0 sm:h-16 sm:w-16" />
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">
                {SITE_NAME} · Abonnements membres &amp; organisations
              </p>
              <h1 className="mt-1 font-serif text-3xl leading-tight tracking-tight text-foreground sm:text-4xl md:text-5xl">
                Rejoindre {SITE_NAME}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                Quatre forfaits payants nettement différenciés selon vos objectifs techniques — et
                un module d'accès gratuit totalement séparé en bas de page.
              </p>
            </div>
          </div>

          <Button
            type="button"
            onClick={() => handleGoToCheckout(selectedPlanId)}
            className="min-h-11 shrink-0 rounded-xl px-5 transition-transform active:scale-[0.98]"
          >
            S'abonner
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Button>
        </div>

        <nav
          aria-label="Liens rapides d'abonnement"
          className="mt-6 flex items-center gap-x-6 gap-y-2 overflow-x-auto border-b border-border pb-3 text-sm whitespace-nowrap"
        >
          <Link
            to="/politique-adhesion"
            className="font-medium text-primary transition-colors hover:text-primary/80"
          >
            Politique d'adhésion
          </Link>
          <a
            href="#forfaits"
            className="text-foreground/80 transition-colors hover:text-foreground"
          >
            Forfaits payants (4)
          </a>
          <a
            href="#choisir-un-plan"
            className="text-foreground/80 transition-colors hover:text-foreground"
          >
            Pourquoi monter en gamme ?
          </a>
          <a
            href="#comparatif"
            className="text-foreground/80 transition-colors hover:text-foreground"
          >
            Comparatif
          </a>
          <a
            href="#acces-gratuit"
            className="text-foreground/80 transition-colors hover:text-foreground"
          >
            Accès gratuit (séparé)
          </a>
          <a href="#faq" className="text-foreground/80 transition-colors hover:text-foreground">
            Questions
          </a>
        </nav>
      </header>

      <PaidPlansModule
        billingCycle={billingCycle}
        onBillingCycleChange={setBillingCycle}
        selectedPlanId={selectedPlanId}
        onSelectPlan={handleSelectPlan}
        activeGuideId={activeGuideId}
        onSelectGuide={setActiveGuideId}
        onGoToCheckout={handleGoToCheckout}
      />

      <FreeAccessModule />

      <section id="faq" className="mt-16 scroll-mt-8" aria-labelledby="faq-heading">
        <h2
          id="faq-heading"
          className="font-serif text-2xl tracking-tight text-foreground sm:text-3xl"
        >
          Questions fréquentes
        </h2>
        <div className="mt-5 divide-y divide-border border-y border-border">
          {faqs.map((item, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 py-4 text-left transition-colors hover:text-primary"
                >
                  <span className="font-serif text-lg text-foreground">{item.q}</span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-primary" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="pb-5 pr-8 text-sm leading-relaxed text-muted-foreground break-words">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </Page>
  );
}
