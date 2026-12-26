import { FREE_PLAN, FREE_PLAN_ID, type FreePlanId } from "./free-plan";
import {
  isPaidPlanId,
  PAID_PLANS,
  type BillingCycle,
  type PaidFrequency,
  type PaidPlanId,
} from "./paid-plans";
import { supabase } from "./supabase";

export type SubscriptionPlanId = FreePlanId | PaidPlanId;
export type { BillingCycle };
export type SubscriptionFrequency = PaidFrequency;
export type SubscriptionStatus = "active" | "unsubscribed";

export type PlanSummary = {
  id: SubscriptionPlanId;
  name: string;
  isPaid: boolean;
  monthlyPriceEur: number;
  annualPriceEur: number;
};

const VALID_PLAN_IDS = new Set<string>([FREE_PLAN_ID, ...PAID_PLANS.map((p) => p.id)]);

export function getPlanSummaryById(id: string | null | undefined): PlanSummary {
  if (isPaidPlanId(id)) {
    const paid = PAID_PLANS.find((plan) => plan.id === id)!;
    return {
      id: paid.id,
      name: paid.name,
      isPaid: true,
      monthlyPriceEur: paid.monthlyPriceEur,
      annualPriceEur: paid.annualPriceEur,
    };
  }
  return {
    id: FREE_PLAN.id,
    name: FREE_PLAN.name,
    isPaid: false,
    monthlyPriceEur: 0,
    annualPriceEur: 0,
  };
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

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === "PGRST205" ||
    error.code === "42P01" ||
    (typeof error.message === "string" && error.message.includes("newsletter_subscribers"))
  );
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
          : FREE_PLAN_ID,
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
