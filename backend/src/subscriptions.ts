import { supabase } from "./supabase";

export type SubscriptionPlanId = "decouverte" | "lecteur" | "developpeur" | "pro" | "equipe";
export type BillingCycle = "monthly" | "annual";
export type SubscriptionFrequency = "instant" | "weekly" | "monthly";
export type SubscriptionStatus = "active" | "unsubscribed";

export type SubscriptionPlan = {
  id: SubscriptionPlanId;
  name: string;
  tagline: string;
  monthlyPriceEur: number;
  annualPriceEur: number;
  seats: string;
  highlight?: boolean;
  badge?: string;
  ctaLabel: string;
  features: string[];
  comparison: {
    articlesPublics: boolean;
    newsletter: boolean;
    archives: boolean;
    guidesPdfCode: boolean;
    etudesDeCasAudio: boolean;
    alertesCiblees: boolean;
    accesEquipe: string;
    supportRedaction: string;
  };
};

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: "decouverte",
    name: "Découverte",
    tagline: "Pour suivre l'actualité technique de Codeblog sans frais.",
    monthlyPriceEur: 0,
    annualPriceEur: 0,
    seats: "1 lecteur",
    ctaLabel: "Choisir Découverte",
    features: [
      "Lecture des articles publics",
      "Newsletter hebdomadaire par e-mail",
      "Accès direct au flux RSS",
      "Publication d'avis sur les articles",
    ],
    comparison: {
      articlesPublics: true,
      newsletter: true,
      archives: false,
      guidesPdfCode: false,
      etudesDeCasAudio: false,
      alertesCiblees: false,
      accesEquipe: "1 lecteur",
      supportRedaction: "Standard",
    },
  },
  {
    id: "lecteur",
    name: "Lecteur",
    tagline: "Pour les lecteurs réguliers qui souhaitent tout explorer.",
    monthlyPriceEur: 5,
    annualPriceEur: 48,
    seats: "1 lecteur",
    ctaLabel: "Choisir Lecteur",
    features: [
      "Tout ce qui est inclus dans Découverte",
      "Accès complet aux archives éditoriales",
      "Choix libre de la fréquence d'envoi",
      "Sélection de vos rubriques favorites",
    ],
    comparison: {
      articlesPublics: true,
      newsletter: true,
      archives: true,
      guidesPdfCode: false,
      etudesDeCasAudio: false,
      alertesCiblees: true,
      accesEquipe: "1 lecteur",
      supportRedaction: "Standard",
    },
  },
  {
    id: "developpeur",
    name: "Développeur",
    tagline: "Le forfait pensé pour progresser avec des ressources concrètes.",
    monthlyPriceEur: 9,
    annualPriceEur: 86,
    seats: "1 lecteur",
    highlight: true,
    badge: "Recommandé",
    ctaLabel: "Choisir Développeur",
    features: [
      "Tout ce qui est inclus dans Lecteur",
      "Guides PDF et fiches techniques téléchargeables",
      "Extraits de code commentés prêts à adapter",
      "Alertes dès qu'un guide paraît dans vos thèmes",
    ],
    comparison: {
      articlesPublics: true,
      newsletter: true,
      archives: true,
      guidesPdfCode: true,
      etudesDeCasAudio: false,
      alertesCiblees: true,
      accesEquipe: "1 lecteur",
      supportRedaction: "Prioritaire",
    },
  },
  {
    id: "pro",
    name: "Pro",
    tagline: "Pour les profils seniors, consultants et indépendants.",
    monthlyPriceEur: 19,
    annualPriceEur: 182,
    seats: "1 lecteur",
    badge: "Complet",
    ctaLabel: "Choisir Pro",
    features: [
      "Tout ce qui est inclus dans Développeur",
      "Études de cas d'architecture approfondies",
      "Ressources audio, vidéo et dossiers spéciaux",
      "Accès anticipé aux grands dossiers de la rédaction",
      "Support par e-mail prioritaire",
    ],
    comparison: {
      articlesPublics: true,
      newsletter: true,
      archives: true,
      guidesPdfCode: true,
      etudesDeCasAudio: true,
      alertesCiblees: true,
      accesEquipe: "1 lecteur",
      supportRedaction: "Prioritaire",
    },
  },
  {
    id: "equipe",
    name: "Équipe",
    tagline: "Pour former et informer jusqu'à 10 membres d'une même organisation.",
    monthlyPriceEur: 49,
    annualPriceEur: 470,
    seats: "Jusqu'à 10 lecteurs",
    ctaLabel: "Choisir Équipe",
    features: [
      "Tout ce qui est inclus dans Pro",
      "Accès partagé jusqu'à 10 collaborateurs",
      "Partage interne des guides et fiches PDF",
      "Gestion centralisée des adresses et préférences",
      "Interlocuteur dédié auprès de la rédaction",
    ],
    comparison: {
      articlesPublics: true,
      newsletter: true,
      archives: true,
      guidesPdfCode: true,
      etudesDeCasAudio: true,
      alertesCiblees: true,
      accesEquipe: "10 lecteurs",
      supportRedaction: "Dédié",
    },
  },
];

const VALID_PLAN_IDS = new Set<string>(SUBSCRIPTION_PLANS.map((p) => p.id));

export function getPlanById(id: string | null | undefined): SubscriptionPlan {
  return SUBSCRIPTION_PLANS.find((plan) => plan.id === id) ?? SUBSCRIPTION_PLANS[0];
}

export function formatPlanPrice(plan: SubscriptionPlan, cycle: BillingCycle): string {
  if (plan.monthlyPriceEur === 0) return "Gratuit";
  if (cycle === "annual") {
    return `${plan.annualPriceEur} €`;
  }
  return `${plan.monthlyPriceEur} €`;
}

export function getAnnualMonthlyEquivalent(plan: SubscriptionPlan): number {
  if (plan.annualPriceEur === 0) return 0;
  return Math.round((plan.annualPriceEur / 12) * 100) / 100;
}

export type NewsletterSubscriber = {
  id: string;
  first_name: string | null;
  email: string;
  plan_id: SubscriptionPlanId;
  billing_cycle: BillingCycle;
  frequency: SubscriptionFrequency;
  topics: string[];
  consent_accepted: boolean;
  status: SubscriptionStatus;
  created_at: string;
  updated_at: string;
};

export type SubscribeNewsletterInput = {
  firstName?: string;
  email: string;
  planId: SubscriptionPlanId;
  billingCycle: BillingCycle;
  frequency: SubscriptionFrequency;
  topics: string[];
  consentAccepted: boolean;
};

export function isValidEmail(email: string): boolean {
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

export async function subscribeNewsletter(
  input: SubscribeNewsletterInput,
): Promise<{ error: string | null; missingTable?: boolean }> {
  const cleanEmail = input.email.trim().toLowerCase();
  const cleanName = input.firstName?.trim() || null;

  if (!isValidEmail(cleanEmail)) {
    return { error: "Veuillez saisir une adresse e-mail valide." };
  }
  if (cleanName && cleanName.length > 80) {
    return { error: "Le prénom ne doit pas dépasser 80 caractères." };
  }
  if (!VALID_PLAN_IDS.has(input.planId)) {
    return { error: "Sélectionnez un forfait valide." };
  }
  if (!["monthly", "annual"].includes(input.billingCycle)) {
    return { error: "Sélectionnez un cycle de facturation valide." };
  }
  if (!["instant", "weekly", "monthly"].includes(input.frequency)) {
    return { error: "Sélectionnez une fréquence d'envoi valide." };
  }
  if (!input.consentAccepted) {
    return {
      error: "Veuillez confirmer que vous acceptez de recevoir les communications de Codeblog.",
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
      return { error: "Cette adresse e-mail est déjà inscrite à un forfait Codeblog." };
    }
    if (isMissingTableError(error)) {
      return {
        missingTable: true,
        error:
          "L'enregistrement des abonnements est en cours d'activation. En attendant, vous pouvez suivre le flux RSS ci-dessous ou écrire à patnercodeblog@gmail.com.",
      };
    }
    return { error: error.message || "Impossible d'enregistrer votre demande pour le moment." };
  }

  return { error: null };
}

export async function listAdminSubscribers(): Promise<{
  subscribers: NewsletterSubscriber[];
  missingTable: boolean;
  error: string | null;
}> {
  const { data, error } = await supabase
    .from("newsletter_subscribers")
    .select(
      "id, first_name, email, plan_id, billing_cycle, frequency, topics, consent_accepted, status, created_at, updated_at",
    )
    .order("created_at", { ascending: false });

  if (error) {
    return {
      subscribers: [],
      missingTable: isMissingTableError(error),
      error: error.message,
    };
  }

  return {
    subscribers: (data ?? []).map((row) => ({
      ...(row as Omit<NewsletterSubscriber, "plan_id" | "billing_cycle"> & {
        plan_id?: SubscriptionPlanId;
        billing_cycle?: BillingCycle;
      }),
      plan_id:
        row.plan_id && VALID_PLAN_IDS.has(row.plan_id)
          ? (row.plan_id as SubscriptionPlanId)
          : "decouverte",
      billing_cycle: row.billing_cycle === "annual" ? "annual" : "monthly",
    })),
    missingTable: false,
    error: null,
  };
}

export async function updateAdminSubscriberStatus(
  id: string,
  status: SubscriptionStatus,
): Promise<{ error: string | null }> {
  const { error } = await supabase.from("newsletter_subscribers").update({ status }).eq("id", id);

  return { error: error ? error.message : null };
}

export async function deleteAdminSubscriber(id: string): Promise<{ error: string | null }> {
  const { error } = await supabase.from("newsletter_subscribers").delete().eq("id", id);
  return { error: error ? error.message : null };
}
