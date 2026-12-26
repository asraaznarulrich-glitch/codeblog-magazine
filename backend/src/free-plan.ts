import { canAccessLockedSubscriptions } from "./subscription-lock";
import { supabase } from "./supabase";

export const FREE_PLAN_ID = "decouverte" as const;
export type FreePlanId = typeof FREE_PLAN_ID;

export type FreePlanDefinition = {
  id: FreePlanId;
  name: string;
  eyebrow: string;
  tagline: string;
  priceLabel: string;
  seats: string;
  limits: {
    archiveDepth: string;
    downloadsQuota: string;
    frequencyMode: string;
    supportSla: string;
  };
  included: string[];
  excluded: string[];
};

export const FREE_PLAN: FreePlanDefinition = {
  id: FREE_PLAN_ID,
  name: "Découverte",
  eyebrow: "Module indépendant · Accès public gratuit",
  tagline:
    "Uniquement pour lire les publications récentes et recevoir le résumé hebdomadaire, sans espace membre ni ressources premium.",
  priceLabel: "0 €",
  seats: "1 lecteur public",
  limits: {
    archiveDepth: "30 derniers jours",
    downloadsQuota: "Aucun PDF ni code",
    frequencyMode: "Fixe (hebdomadaire)",
    supportSla: "Non inclus",
  },
  included: [
    "Articles publics publiés au cours des 30 derniers jours",
    "Newsletter hebdomadaire standard (sélection fixe)",
    "Flux RSS public (extraits des articles)",
    "Publication d'avis sur les articles publics",
  ],
  excluded: [
    "Archives éditoriales complètes (+30 jours)",
    "Fréquence personnalisée et alertes par rubrique",
    "Guides PDF, checklists et extraits de code",
    "Études de cas, audio, vidéo et accès anticipé",
    "Support rédaction et accès multi-utilisateurs",
  ],
};

export function isValidFreeEmail(email: string): boolean {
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

export type SubscribeFreeAccessInput = {
  firstName?: string;
  email: string;
  consentAccepted: boolean;
};

export async function subscribeFreeAccess(
  input: SubscribeFreeAccessInput,
): Promise<{ error: string | null; missingTable?: boolean }> {
  if (!(await canAccessLockedSubscriptions())) {
    return {
      error: "Les inscriptions sont actuellement bloquées et réservées à l'administration.",
    };
  }

  const cleanEmail = input.email.trim().toLowerCase();
  const cleanName = input.firstName?.trim() || null;

  if (!isValidFreeEmail(cleanEmail)) {
    return { error: "Veuillez saisir une adresse e-mail valide." };
  }
  if (cleanName && cleanName.length > 80) {
    return { error: "Le prénom ne doit pas dépasser 80 caractères." };
  }
  if (!input.consentAccepted) {
    return {
      error: "Veuillez confirmer votre accord pour recevoir le résumé hebdomadaire gratuit.",
    };
  }

  const { error } = await supabase.from("newsletter_subscribers").insert({
    first_name: cleanName,
    email: cleanEmail,
    plan_id: FREE_PLAN_ID,
    billing_cycle: "monthly",
    frequency: "weekly",
    topics: [],
    consent_accepted: true,
    status: "active",
  });

  if (error) {
    if (error.code === "23505") {
      return { error: "Cette adresse e-mail est déjà inscrite à Codeblog." };
    }
    if (isMissingTableError(error)) {
      return {
        missingTable: true,
        error:
          "L'inscription gratuite est en cours d'activation. En attendant, vous pouvez suivre le flux RSS public ou écrire à patnercodeblog@gmail.com.",
      };
    }
    return { error: error.message || "Impossible d'enregistrer votre inscription gratuite." };
  }

  return { error: null };
}
