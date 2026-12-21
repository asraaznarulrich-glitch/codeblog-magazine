import { createClient } from "@supabase/supabase-js";

function readViteOrProcessEnv(key: string): string {
  const viteVal =
    typeof import.meta !== "undefined" &&
    (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.[key];
  if (typeof viteVal === "string" && viteVal.trim()) return viteVal.trim();
  if (typeof process !== "undefined" && process.env) {
    const procVal = process.env[key];
    if (typeof procVal === "string" && procVal.trim()) return procVal.trim();
  }
  return "";
}

// Projet Supabase externe du propriétaire (clé publishable : sans danger côté navigateur).
export const SUPABASE_URL =
  readViteOrProcessEnv("VITE_SUPABASE_URL") || "https://ewohoqtpwarempsglefq.supabase.co";

export const SUPABASE_PUBLISHABLE_KEY =
  readViteOrProcessEnv("VITE_SUPABASE_PUBLISHABLE_KEY") ||
  "sb_publishable_giiyB6u5W0d0YtxAwBO3Qw_NEQYSDW4";

export function createSupabaseClient(url?: string, key?: string) {
  return createClient(url?.trim() || SUPABASE_URL, key?.trim() || SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: typeof window !== "undefined" },
  });
}

export const supabase = createSupabaseClient();
