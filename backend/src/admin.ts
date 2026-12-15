import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabase";
import { slugify, type ArticleAttachment, type ArticleReview, type Category } from "./articles";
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

export type AttachmentFileType = ArticleAttachment["file_type"];

function inferAttachmentType(mime: string, filename: string): AttachmentFileType {
  const lowerMime = mime.toLowerCase();
  const lowerName = filename.toLowerCase();
  if (lowerMime === "application/pdf" || lowerName.endsWith(".pdf")) return "pdf";
  if (lowerMime.startsWith("audio/") || /\.(mp3|wav|ogg|m4a|flac)$/.test(lowerName)) {
    return "audio";
  }
  if (lowerMime.startsWith("video/") || /\.(mp4|webm|mov)$/.test(lowerName)) {
    return "video";
  }
  if (lowerMime.startsWith("image/") || /\.(png|jpe?g|webp|avif|gif|svg)$/.test(lowerName)) {
    return "image";
  }
  if (
    lowerMime.includes("zip") ||
    /\.(zip|tar|gz|tgz|json|ts|tsx|js|py|sql|md)$/.test(lowerName)
  ) {
    return "archive";
  }
  return "other";
}

export async function listArticleAttachments(articleId: string): Promise<{
  attachments: ArticleAttachment[];
  error: string | null;
}> {
  if (!articleId) return { attachments: [], error: null };
  const { data, error } = await supabase
    .from("article_attachments")
    .select("id, article_id, title, file_url, file_type, mime_type, size_bytes, created_at")
    .eq("article_id", articleId)
    .order("created_at", { ascending: true });

  if (error) {
    if (isMissingTableOrColumn(error).missingTable) {
      return { attachments: [], error: null };
    }
    return { attachments: [], error: error.message };
  }
  return { attachments: (data ?? []) as ArticleAttachment[], error: null };
}

export async function uploadArticleAttachment(
  articleId: string,
  file: File,
  customTitle?: string,
): Promise<{ attachment: ArticleAttachment | null; error: string | null }> {
  if (!articleId) {
    return { attachment: null, error: "Enregistrez d'abord l'article avant d'ajouter un fichier." };
  }
  if (file.size > 25 * 1024 * 1024) {
    return { attachment: null, error: "Le fichier dépasse la limite de 25 Mo." };
  }

  const ext =
    file.name
      .split(".")
      .pop()
      ?.toLowerCase()
      .replace(/[^a-z0-9]/g, "") || "bin";
  const baseName = slugify(file.name.replace(/\.[^.]+$/, "")) || "fichier";
  const path = `attachments/${articleId}/${Date.now()}-${baseName}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("blog-media")
    .upload(path, file, { cacheControl: "31536000", upsert: false });

  if (uploadError) {
    return {
      attachment: null,
      error: `Échec de l'envoi du fichier : ${uploadError.message}`,
    };
  }

  const { data: urlData } = supabase.storage.from("blog-media").getPublicUrl(path);
  const title = customTitle?.trim() || file.name;
  const fileType = inferAttachmentType(file.type, file.name);

  const { data, error } = await supabase
    .from("article_attachments")
    .insert({
      article_id: articleId,
      title,
      file_url: urlData.publicUrl,
      file_type: fileType,
      mime_type: file.type || null,
      size_bytes: file.size,
    })
    .select("id, article_id, title, file_url, file_type, mime_type, size_bytes, created_at")
    .single();

  if (error) return { attachment: null, error: error.message };
  return { attachment: data as ArticleAttachment, error: null };
}

export async function addAttachmentUrl(
  articleId: string,
  title: string,
  fileUrl: string,
  fileType: AttachmentFileType,
): Promise<{ attachment: ArticleAttachment | null; error: string | null }> {
  if (!articleId) {
    return { attachment: null, error: "Enregistrez d'abord l'article avant d'ajouter un fichier." };
  }
  const cleanTitle = title.trim();
  const safeUrl = sanitizeSafeUrl(fileUrl);
  if (!cleanTitle) return { attachment: null, error: "Le titre du fichier est obligatoire." };
  if (!safeUrl) return { attachment: null, error: "L'URL du fichier est invalide." };

  const { data, error } = await supabase
    .from("article_attachments")
    .insert({
      article_id: articleId,
      title: cleanTitle,
      file_url: safeUrl,
      file_type: fileType,
    })
    .select("id, article_id, title, file_url, file_type, mime_type, size_bytes, created_at")
    .single();

  if (error) return { attachment: null, error: error.message };
  return { attachment: data as ArticleAttachment, error: null };
}

export async function deleteArticleAttachment(id: string): Promise<{ error: string | null }> {
  const { error } = await supabase.from("article_attachments").delete().eq("id", id);
  return { error: error ? error.message : null };
}

export type AdminReview = ArticleReview & {
  gmail: string;
  article?: { title: string; slug: string } | null;
};

export async function listAdminReviews(): Promise<{
  reviews: AdminReview[];
  error: string | null;
}> {
  const { data, error } = await supabase
    .from("article_reviews")
    .select(
      "id, article_id, author_first_name, gmail, rating, body, audio_url, audio_duration_seconds, author_reply, replied_at, created_at, article:articles(title, slug)",
    )
    .order("created_at", { ascending: false });

  if (error) {
    if (isMissingTableOrColumn(error).missingTable) {
      return { reviews: [], error: null };
    }
    return { reviews: [], error: error.message };
  }
  return { reviews: (data ?? []) as unknown as AdminReview[], error: null };
}

export async function replyAdminReview(
  id: string,
  reply: string,
): Promise<{ error: string | null }> {
  const trimmed = reply.trim();
  const { error } = await supabase
    .from("article_reviews")
    .update({
      author_reply: trimmed || null,
      replied_at: trimmed ? new Date().toISOString() : null,
    })
    .eq("id", id);

  return { error: error ? error.message : null };
}

export async function deleteAdminReview(id: string): Promise<{ error: string | null }> {
  const { error } = await supabase.from("article_reviews").delete().eq("id", id);
  return { error: error ? error.message : null };
}

export type AttachmentFileType = ArticleAttachment["file_type"];

function inferAttachmentType(mime: string, filename: string): AttachmentFileType {
  const lowerMime = mime.toLowerCase();
  const lowerName = filename.toLowerCase();
  if (lowerMime === "application/pdf" || lowerName.endsWith(".pdf")) return "pdf";
  if (lowerMime.startsWith("audio/") || /\.(mp3|wav|ogg|m4a|flac)$/.test(lowerName)) {
    return "audio";
  }
  if (lowerMime.startsWith("video/") || /\.(mp4|webm|mov)$/.test(lowerName)) {
    return "video";
  }
  if (lowerMime.startsWith("image/") || /\.(png|jpe?g|webp|avif|gif|svg)$/.test(lowerName)) {
    return "image";
  }
  if (lowerMime.includes("zip") || /\.(zip|tar|gz|tgz|json|ts|tsx|js|py|sql|md)$/.test(lowerName)) {
    return "archive";
  }
  return "other";
}

export async function listArticleAttachments(articleId: string): Promise<{
  attachments: ArticleAttachment[];
  error: string | null;
}> {
  if (!articleId) return { attachments: [], error: null };
  const { data, error } = await supabase
    .from("article_attachments")
    .select("id, article_id, title, file_url, file_type, mime_type, size_bytes, created_at")
    .eq("article_id", articleId)
    .order("created_at", { ascending: true });

  if (error) {
    if (isMissingTableOrColumn(error).missingTable) {
      return { attachments: [], error: null };
    }
    return { attachments: [], error: error.message };
  }
  return { attachments: (data ?? []) as ArticleAttachment[], error: null };
}

export async function uploadArticleAttachment(
  articleId: string,
  file: File,
  customTitle?: string,
): Promise<{ attachment: ArticleAttachment | null; error: string | null }> {
  if (!articleId) {
    return { attachment: null, error: "Enregistrez d'abord l'article avant d'ajouter un fichier." };
  }
  if (file.size > 25 * 1024 * 1024) {
    return { attachment: null, error: "Le fichier dépasse la limite de 25 Mo." };
  }

  const ext =
    file.name
      .split(".")
      .pop()
      ?.toLowerCase()
      .replace(/[^a-z0-9]/g, "") || "bin";
  const baseName = slugify(file.name.replace(/\.[^.]+$/, "")) || "fichier";
  const path = `attachments/${articleId}/${Date.now()}-${baseName}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("blog-media")
    .upload(path, file, { cacheControl: "31536000", upsert: false });

  if (uploadError) {
    return {
      attachment: null,
      error: `Échec de l'envoi du fichier : ${uploadError.message}`,
    };
  }

  const { data: urlData } = supabase.storage.from("blog-media").getPublicUrl(path);
  const title = customTitle?.trim() || file.name;
  const fileType = inferAttachmentType(file.type, file.name);

  const { data, error } = await supabase
    .from("article_attachments")
    .insert({
      article_id: articleId,
      title,
      file_url: urlData.publicUrl,
      file_type: fileType,
      mime_type: file.type || null,
      size_bytes: file.size,
    })
    .select("id, article_id, title, file_url, file_type, mime_type, size_bytes, created_at")
    .single();

  if (error) return { attachment: null, error: error.message };
  return { attachment: data as ArticleAttachment, error: null };
}

export async function addAttachmentUrl(
  articleId: string,
  title: string,
  fileUrl: string,
  fileType: AttachmentFileType,
): Promise<{ attachment: ArticleAttachment | null; error: string | null }> {
  if (!articleId) {
    return { attachment: null, error: "Enregistrez d'abord l'article avant d'ajouter un fichier." };
  }
  const cleanTitle = title.trim();
  const safeUrl = sanitizeSafeUrl(fileUrl);
  if (!cleanTitle) return { attachment: null, error: "Le titre du fichier est obligatoire." };
  if (!safeUrl) return { attachment: null, error: "L'URL du fichier est invalide." };

  const { data, error } = await supabase
    .from("article_attachments")
    .insert({
      article_id: articleId,
      title: cleanTitle,
      file_url: safeUrl,
      file_type: fileType,
    })
    .select("id, article_id, title, file_url, file_type, mime_type, size_bytes, created_at")
    .single();

  if (error) return { attachment: null, error: error.message };
  return { attachment: data as ArticleAttachment, error: null };
}

export async function deleteArticleAttachment(id: string): Promise<{ error: string | null }> {
  const { error } = await supabase.from("article_attachments").delete().eq("id", id);
  return { error: error ? error.message : null };
}

export type AdminReview = ArticleReview & {
  gmail: string;
  article?: { title: string; slug: string } | null;
};

export async function listAdminReviews(): Promise<{
  reviews: AdminReview[];
  error: string | null;
}> {
  const { data, error } = await supabase
    .from("article_reviews")
    .select(
      "id, article_id, author_first_name, gmail, rating, body, audio_url, audio_duration_seconds, author_reply, replied_at, created_at, article:articles(title, slug)",
    )
    .order("created_at", { ascending: false });

  if (error) {
    if (isMissingTableOrColumn(error).missingTable) {
      return { reviews: [], error: null };
    }
    return { reviews: [], error: error.message };
  }
  return { reviews: (data ?? []) as unknown as AdminReview[], error: null };
}

export async function replyAdminReview(
  id: string,
  reply: string,
): Promise<{ error: string | null }> {
  const trimmed = reply.trim();
  const { error } = await supabase
    .from("article_reviews")
    .update({
      author_reply: trimmed || null,
      replied_at: trimmed ? new Date().toISOString() : null,
    })
    .eq("id", id);

  return { error: error ? error.message : null };
}

export async function deleteAdminReview(id: string): Promise<{ error: string | null }> {
  const { error } = await supabase.from("article_reviews").delete().eq("id", id);
  return { error: error ? error.message : null };
}
