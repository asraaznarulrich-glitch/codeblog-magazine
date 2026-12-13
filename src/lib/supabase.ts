import { createClient } from "@supabase/supabase-js";

// Projet Supabase externe du propriétaire (clé publishable : sans danger côté navigateur).
const SUPABASE_URL =
  import.meta.env["VITE_SUPABASE_URL"] || "https://ewohoqtpwarempsglefq.supabase.co";
const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] ||
  "sb_publishable_giiyB6u5W0d0YtxAwBO3Qw_NEQYSDW4";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: { persistSession: typeof window !== "undefined" },
});
