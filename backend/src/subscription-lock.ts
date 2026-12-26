import type { Session } from "@supabase/supabase-js";
import { getAdminSession } from "./admin";

/**
 * Verrouillage central de la section « S'abonner » (/abonnement, /souscrire, /acces-gratuit).
 * Tant que cette constante vaut true, tous les visiteurs publics sont bloqués ;
 * seul l'administrateur authentifié (app_metadata.role = "admin") peut prévisualiser ces pages.
 */
export const SUBSCRIPTIONS_LOCKED = true;

export function isVerifiedBlogAdmin(session: Session | null): boolean {
  if (!session?.user) return false;
  const appMeta = session.user.app_metadata as Record<string, unknown> | undefined;
  return appMeta?.["role"] === "admin";
}

export async function canAccessLockedSubscriptions(): Promise<boolean> {
  if (!SUBSCRIPTIONS_LOCKED) return true;
  const session = await getAdminSession();
  return isVerifiedBlogAdmin(session);
}
