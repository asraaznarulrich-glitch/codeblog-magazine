import { canAccessLockedSubscriptions } from "./subscription-lock";
import { supabase } from "./supabase";

export type PaidPlanId = "lecteur" | "developpeur" | "pro" | "equipe";
export type BillingCycle = "monthly" | "annual";
export type PaidFrequency = "instant" | "weekly" | "monthly";

export type PaidPlan = {
  id: PaidPlanId;
  tier: 1 | 2 | 3 | 4;
  tierLabel: string;
  name: string;
  tagline: string;
  monthlyPriceEur: number;
  annualPriceEur: number;
  seats: string;
  highlight?: boolean;
  badge?: string;
  inheritsFrom?: string;
  ctaLabel: string;
  metrics: {
    archives: string;
    downloads: string;
    supportSla: string;
    earlyAccess: string;
  };
  features: string[];
  guide: {
    idealFor: string;
    whyChoose: string;
    majorLeap: string;
    nextStep: string;
  };
  comparison: {
    archives: string;
    frequenceEtAlertes: boolean;
    lectureSansPub: boolean;
    guidesPdfCode: string;
    checklistsAudit: boolean;
    etudesDeCas: boolean;
    audioVideoAteliers: boolean;
    accesAnticipe: string;
    sessionRedaction: string;
    accesEquipe: string;
    sujetsPrioritaires: string;
    supportRedaction: string;
  };
};

export const PAID_PLANS: PaidPlan[] = [
  {
    id: "lecteur",
    tier: 1,
    tierLabel: "Niveau 1 · Veille",
    name: "Lecteur",
    tagline:
      "Débloque l'intégralité des archives et le contrôle complet de votre veille éditoriale.",
    monthlyPriceEur: 7,
    annualPriceEur: 67,
    seats: "1 lecteur",
    ctaLabel: "Souscrire à Lecteur",
    metrics: {
      archives: "100 % illimitées",
      downloads: "Non inclus",
      supportSla: "72 h",
      earlyAccess: "Jour J",
    },
    features: [
      "Accès illimité à 100 % des archives depuis le 1er article",
      "Fréquence au choix (instantané, hebdo ou mensuel)",
      "Alertes e-mail ciblées par rubrique favorite",
      "Lecture confortable sans publicité, favoris & historique",
      "Support par e-mail standard (réponse sous 72 h)",
    ],
    guide: {
      idealFor: "Lecteurs assidus qui veulent fouiller tout l'historique sans perdre un article.",
      whyChoose:
        "Le premier vrai palier membre : vous passez de la simple lecture des 30 derniers jours à une veille complète et personnalisée.",
      majorLeap:
        "Débloque 100 % des archives, le réglage libre de fréquence et les alertes ciblées — absent de l'accès gratuit.",
      nextStep: "Passez à Développeur pour télécharger des guides PDF et du code réutilisable.",
    },
    comparison: {
      archives: "100 % illimitées",
      frequenceEtAlertes: true,
      lectureSansPub: true,
      guidesPdfCode: "—",
      checklistsAudit: false,
      etudesDeCas: false,
      audioVideoAteliers: false,
      accesAnticipe: "—",
      sessionRedaction: "—",
      accesEquipe: "1 lecteur",
      sujetsPrioritaires: "—",
      supportRedaction: "Sous 72 h",
    },
  },
  {
    id: "developpeur",
    tier: 2,
    tierLabel: "Niveau 2 · Pratique",
    name: "Développeur",
    tagline:
      "Passez de la théorie à l'exécution avec des guides PDF, templates et code prêt à l'emploi.",
    monthlyPriceEur: 15,
    annualPriceEur: 144,
    seats: "1 lecteur",
    highlight: true,
    badge: "Recommandé",
    inheritsFrom: "Lecteur",
    ctaLabel: "Souscrire à Développeur",
    metrics: {
      archives: "100 % illimitées",
      downloads: "20 PDF / mois",
      supportSla: "24 h ouvrées",
      earlyAccess: "Jour J",
    },
    features: [
      "20 téléchargements / mois : guides PDF & fiches techniques",
      "Extraits de code commentés et templates prêts en production",
      "Checklists d'audit (sécurité, performance, SEO, TypeScript)",
      "Notifications immédiates à chaque nouveau guide technique",
      "Support technique par la rédaction sous 24 h ouvrées",
    ],
    guide: {
      idealFor:
        "Développeurs full-stack, front-end ou back-end qui livrent des projets chaque semaine.",
      whyChoose:
        "Le meilleur rapport valeur/prix : un seul guide ou template réutilisé sur un projet rentabilise déjà l'abonnement.",
      majorLeap:
        "Ajoute les livrables téléchargeables (20 PDF/mois, code prêt à copier, checklists) et divise le délai de support par 3.",
      nextStep: "Passez à Pro pour l'illimité, les études d'architecture et l'audio/vidéo.",
    },
    comparison: {
      archives: "100 % illimitées",
      frequenceEtAlertes: true,
      lectureSansPub: true,
      guidesPdfCode: "20 / mois",
      checklistsAudit: true,
      etudesDeCas: false,
      audioVideoAteliers: false,
      accesAnticipe: "—",
      sessionRedaction: "—",
      accesEquipe: "1 lecteur",
      sujetsPrioritaires: "—",
      supportRedaction: "Sous 24 h",
    },
  },
  {
    id: "pro",
    tier: 3,
    tierLabel: "Niveau 3 · Expertise",
    name: "Pro",
    tagline:
      "Toute la bibliothèque illimitée, des études de cas d'architecture, l'audio/vidéo et l'accès anticipé.",
    monthlyPriceEur: 35,
    annualPriceEur: 336,
    seats: "1 lecteur",
    badge: "Exclusif",
    inheritsFrom: "Développeur",
    ctaLabel: "Souscrire à Pro",
    metrics: {
      archives: "100 % illimitées",
      downloads: "Illimités",
      supportSla: "12 h ouvrées",
      earlyAccess: "7 jours avant",
    },
    features: [
      "Téléchargements illimités de tous les PDF, kits et templates",
      "Études de cas d'architecture complètes (schémas & retours prod)",
      "Ressources audio, vidéo et replays d'ateliers techniques",
      "Accès anticipé 7 jours avant la publication des grands dossiers",
      "1 session Q&A asynchrone / mois avec la rédaction (support 12 h)",
    ],
    guide: {
      idealFor: "Architectes logiciels, seniors, consultants indépendants et formateurs.",
      whyChoose:
        "Pensé pour sécuriser vos décisions d'architecture grâce à des dossiers approfondis et un lien direct avec la rédaction.",
      majorLeap:
        "Supprime tous les plafonds de téléchargement et ouvre l'accès exclusif aux études de cas, ateliers audio/vidéo et avant-premières.",
      nextStep: "Passez à Équipe pour équiper 10 collaborateurs avec session privée.",
    },
    comparison: {
      archives: "100 % illimitées",
      frequenceEtAlertes: true,
      lectureSansPub: true,
      guidesPdfCode: "Illimités",
      checklistsAudit: true,
      etudesDeCas: true,
      audioVideoAteliers: true,
      accesAnticipe: "7 jours avant",
      sessionRedaction: "1 Q&A / mois",
      accesEquipe: "1 lecteur",
      sujetsPrioritaires: "—",
      supportRedaction: "Sous 12 h",
    },
  },
  {
    id: "equipe",
    tier: 4,
    tierLabel: "Niveau 4 · Organisation",
    name: "Équipe",
    tagline:
      "Licence complète pour 10 collaborateurs avec partage interne, ateliers privés et interlocuteur dédié.",
    monthlyPriceEur: 99,
    annualPriceEur: 950,
    seats: "10 collaborateurs",
    badge: "Entreprise",
    inheritsFrom: "Pro",
    ctaLabel: "Souscrire à Équipe",
    metrics: {
      archives: "100 % illimitées",
      downloads: "Illimités × 10",
      supportSla: "4 h ouvrées",
      earlyAccess: "7 jours avant",
    },
    features: [
      "10 comptes membres inclus (soit moins de 10 € / personne)",
      "Licence de partage interne (Slack, Notion, intranet d'équipe)",
      "Session privée trimestrielle de 60 min (revue d'architecture)",
      "Proposition de 2 sujets techniques prioritaires / trimestre",
      "Facturation centralisée & interlocuteur dédié (SLA 4 h ouvrées)",
    ],
    guide: {
      idealFor: "Startups, agences web, ESN et équipes produit jusqu'à 10 personnes.",
      whyChoose:
        "Plus de 3× moins cher que 10 abonnements Pro individuels, avec des droits de partage interne et un accompagnement direct.",
      majorLeap:
        "Transforme l'abonnement en ressource d'entreprise : 10 sièges, ateliers privés, commande de sujets et SLA 4 h dédié.",
      nextStep: "Plus de 10 collaborateurs ? Demandez une licence sur mesure par e-mail.",
    },
    comparison: {
      archives: "100 % illimitées",
      frequenceEtAlertes: true,
      lectureSansPub: true,
      guidesPdfCode: "Illimités × 10",
      checklistsAudit: true,
      etudesDeCas: true,
      audioVideoAteliers: true,
      accesAnticipe: "7 jours avant",
      sessionRedaction: "Atelier 60 min / trim.",
      accesEquipe: "10 collaborateurs",
      sujetsPrioritaires: "2 / trimestre",
      supportRedaction: "Dédié · 4 h",
    },
  },
];

const VALID_PAID_PLAN_IDS = new Set<string>(PAID_PLANS.map((p) => p.id));

export function isPaidPlanId(id: string | null | undefined): id is PaidPlanId {
  return typeof id === "string" && VALID_PAID_PLAN_IDS.has(id);
}

export function getPaidPlanById(id: string | null | undefined): PaidPlan {
  return PAID_PLANS.find((plan) => plan.id === id) ?? PAID_PLANS[1] ?? PAID_PLANS[0]!;
}

export function formatPaidPlanPrice(plan: PaidPlan, cycle: BillingCycle): string {
  return cycle === "annual" ? `${plan.annualPriceEur} €` : `${plan.monthlyPriceEur} €`;
}

export function getPaidAnnualMonthlyEquivalent(plan: PaidPlan): number {
  return Math.round((plan.annualPriceEur / 12) * 100) / 100;
}

export function isValidPaidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(email.trim());
}

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === "PGRST205" ||
    error.code === "42P01" ||
    (typeof error.message === "string" && error.message.includes("newsletter_subscribers"))
  );
}

export type SubscribePaidPlanInput = {
  firstName?: string;
  email: string;
  planId: PaidPlanId;
  billingCycle: BillingCycle;
  frequency: PaidFrequency;
  topics: string[];
  consentAccepted: boolean;
};

export async function subscribePaidPlan(
  input: SubscribePaidPlanInput,
): Promise<{ error: string | null; missingTable?: boolean }> {
  if (!(await canAccessLockedSubscriptions())) {
    return {
      error: "Les abonnements sont actuellement bloqués et réservés à l'administration.",
    };
  }

  const cleanEmail = input.email.trim().toLowerCase();
  const cleanName = input.firstName?.trim() || null;

  if (!isValidPaidEmail(cleanEmail)) {
    return { error: "Veuillez saisir une adresse e-mail valide." };
  }
  if (cleanName && cleanName.length > 80) {
    return { error: "Le nom ou l'organisation ne doit pas dépasser 80 caractères." };
  }
  if (!isPaidPlanId(input.planId)) {
    return {
      error: "Sélectionnez un forfait payant valide (Lecteur, Développeur, Pro ou Équipe).",
    };
  }
  if (!["monthly", "annual"].includes(input.billingCycle)) {
    return { error: "Sélectionnez un cycle de facturation valide." };
  }
  if (!["instant", "weekly", "monthly"].includes(input.frequency)) {
    return { error: "Sélectionnez une fréquence d'envoi valide." };
  }
  if (!input.consentAccepted) {
    return {
      error: "Veuillez confirmer votre accord avec la politique d'adhésion.",
    };
  }

  const cleanTopics = Array.from(
    new Set(input.topics.map((t) => t.trim()).filter((t) => t.length > 0 && t.length <= 80)),
  ).slice(0, 20);

  const { error } = await supabase.from("newsletter_subscribers").insert({
    first_name: cleanName,
    email: cleanEmail,
    plan_id: input.planId,
    billing_cycle: input.billingCycle,
    frequency: input.frequency,
    topics: cleanTopics,
    consent_accepted: true,
    status: "active",
  });

  if (error) {
    if (error.code === "23505") {
      return { error: "Cette adresse e-mail est déjà enregistrée pour un forfait Codeblog." };
    }
    if (isMissingTableError(error)) {
      return {
        missingTable: true,
        error:
          "L'enregistrement des abonnements est en cours d'activation. Vous pouvez écrire à patnercodeblog@gmail.com pour réserver ce forfait.",
      };
    }
    return { error: error.message || "Impossible d'enregistrer votre demande pour le moment." };
  }

  return { error: null };
}
