import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabase";
import { slugify, type Category } from "./articles";
import { sanitizeSafeUrl } from "./sanitize";

export type ArticleStatus = "draft" | "published";

export type AdminArticle = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  cover_url: string | null;
  cover_alt?: string | null;
  author_name?: string | null;
  status: ArticleStatus;
  category_id: string | null;
  published_at: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  category?: Category | null;
};

export type ArticlePayload = {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_url: string;
  cover_alt: string;
  author_name: string;
  status: ArticleStatus;
  category_id: string | null;
  published_at: string | null;
};

export type SchemaStatus = {
  ready: boolean;
  missingTables: boolean;
  message?: string;
};

function isMissingTableOrColumn(error: unknown): { missingTable: boolean; missingColumn: boolean } {
  if (!error || typeof error !== "object") return { missingTable: false, missingColumn: false };
  const err = error as { code?: string; message?: string };
  const msg = err.message ?? "";
  return {
    missingTable:
      err.code === "PGRST205" || err.code === "42P01" || msg.includes("Could not find the table"),
    missingColumn: err.code === "42703" || err.code === "PGRST204" || msg.includes("column"),
  };
}

export async function getAdminSession(): Promise<Session | null> {
  const { data } = await supabase.auth.getSession();
  return data.session ?? null;
}

export function onAdminAuthChange(callback: (session: Session | null) => void): () => void {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session ?? null);
  });
  return () => data.subscription.unsubscribe();
}

export async function signInAdmin(
  email: string,
  password: string,
): Promise<{ error: string | null }> {
  const { error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) {
    return { error: error.message || "Identifiants invalides." };
  }
  return { error: null };
}

export async function signOutAdmin(): Promise<void> {
  await supabase.auth.signOut();
}

export async function checkSupabaseSchemaStatus(): Promise<SchemaStatus> {
  const { error } = await supabase.from("articles").select("id").limit(1);
  if (!error) return { ready: true, missingTables: false };
  const check = isMissingTableOrColumn(error);
  if (check.missingTable) {
    return {
      ready: false,
      missingTables: true,
      message:
        "Les tables `categories` et `articles` ne sont pas encore créées sur votre projet Supabase.",
    };
  }
  return { ready: true, missingTables: false };
}

export async function listAdminArticles(): Promise<{
  articles: AdminArticle[];
  error: string | null;
}> {
  const full = await supabase
    .from("articles")
    .select(
      "id, title, slug, excerpt, content, cover_url, cover_alt, author_name, status, category_id, published_at, created_at, updated_at, category:categories(id, name, slug)",
    )
    .order("published_at", { ascending: false, nullsFirst: true });

  if (!full.error) {
    return { articles: (full.data ?? []) as unknown as AdminArticle[], error: null };
  }

  const check = isMissingTableOrColumn(full.error);
  if (check.missingColumn) {
    const core = await supabase
      .from("articles")
      .select(
        "id, title, slug, excerpt, content, cover_url, status, category_id, published_at, category:categories(id, name, slug)",
      )
      .order("published_at", { ascending: false, nullsFirst: true });
    if (!core.error) {
      return { articles: (core.data ?? []) as unknown as AdminArticle[], error: null };
    }
    return { articles: [], error: core.error.message };
  }

  return { articles: [], error: full.error.message };
}

export async function saveAdminArticle(payload: ArticlePayload): Promise<{
  article: AdminArticle | null;
  error: string | null;
}> {
  const cleanTitle = payload.title.trim();
  const cleanSlug = slugify(payload.slug || cleanTitle);
  if (!cleanTitle) return { article: null, error: "Le titre est obligatoire." };
  if (!cleanSlug) return { article: null, error: "Le slug URL est invalide." };

  const safeCoverUrl = payload.cover_url.trim() ? sanitizeSafeUrl(payload.cover_url.trim()) : null;
  if (payload.cover_url.trim() && !safeCoverUrl) {
    return { article: null, error: "L'URL de couverture doit utiliser HTTP ou HTTPS." };
  }

  const publishedAt =
    payload.status === "published"
      ? payload.published_at || new Date().toISOString()
      : payload.published_at || null;

  const coreRecord = {
    title: cleanTitle,
    slug: cleanSlug,
    excerpt: payload.excerpt.trim() || null,
    content: payload.content,
    cover_url: safeCoverUrl,
    status: payload.status,
    category_id: payload.category_id || null,
    published_at: publishedAt,
  };

  const extendedRecord = {
    ...coreRecord,
    cover_alt: payload.cover_alt.trim() || null,
    author_name: payload.author_name.trim() || "Aznar Ulrich",
  };

  const runMutation = async (record: Record<string, unknown>) => {
    if (payload.id) {
      return supabase.from("articles").update(record).eq("id", payload.id).select("*").single();
    }
    return supabase.from("articles").insert(record).select("*").single();
  };

  const res = await runMutation(extendedRecord);
  if (!res.error) {
    return { article: res.data as unknown as AdminArticle, error: null };
  }

  if (isMissingTableOrColumn(res.error).missingColumn) {
    const fallbackRes = await runMutation(coreRecord);
    if (!fallbackRes.error) {
      return { article: fallbackRes.data as unknown as AdminArticle, error: null };
    }
    return { article: null, error: fallbackRes.error.message };
  }

  return { article: null, error: res.error.message };
}

export async function deleteAdminArticle(id: string): Promise<{ error: string | null }> {
  const { error } = await supabase.from("articles").delete().eq("id", id);
  return { error: error ? error.message : null };
}

export async function listAdminCategories(): Promise<{
  categories: Category[];
  error: string | null;
}> {
  const { data, error } = await supabase.from("categories").select("id, name, slug").order("name");
  if (error) return { categories: [], error: error.message };
  return { categories: (data ?? []) as Category[], error: null };
}

export async function createAdminCategory(
  name: string,
  customSlug?: string,
): Promise<{ category: Category | null; error: string | null }> {
  const cleanName = name.trim();
  const cleanSlug = slugify(customSlug?.trim() || cleanName);
  if (!cleanName) return { category: null, error: "Le nom de la catégorie est obligatoire." };
  if (!cleanSlug) return { category: null, error: "Le slug de la catégorie est invalide." };

  const { data, error } = await supabase
    .from("categories")
    .insert({ name: cleanName, slug: cleanSlug })
    .select("id, name, slug")
    .single();

  if (error) return { category: null, error: error.message };
  return { category: data as Category, error: null };
}

export async function deleteAdminCategory(id: string): Promise<{ error: string | null }> {
  const { error } = await supabase.from("categories").delete().eq("id", id);
  return { error: error ? error.message : null };
}

export async function uploadBlogMedia(file: File): Promise<{
  url: string | null;
  error: string | null;
}> {
  const allowedTypes = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/avif",
    "image/gif",
  ]);
  if (!allowedTypes.has(file.type)) {
    return {
      url: null,
      error: "Format non pris en charge. Utilisez JPEG, PNG, WebP, AVIF ou GIF.",
    };
  }
  if (file.size > 10 * 1024 * 1024) {
    return { url: null, error: "Le fichier dépasse la limite de 10 Mo." };
  }

  const ext =
    file.name
      .split(".")
      .pop()
      ?.toLowerCase()
      .replace(/[^a-z0-9]/g, "") || "jpg";
  const baseName = slugify(file.name.replace(/\.[^.]+$/, "")) || "media";
  const path = `covers/${Date.now()}-${baseName}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("blog-media")
    .upload(path, file, { cacheControl: "31536000", upsert: false });

  if (uploadError) {
    return {
      url: null,
      error: `Échec de l'envoi vers le bucket 'blog-media' : ${uploadError.message}`,
    };
  }

  const { data } = supabase.storage.from("blog-media").getPublicUrl(path);
  return { url: data.publicUrl, error: null };
}
