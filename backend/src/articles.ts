import { queryOptions } from "@tanstack/react-query";
import { supabase } from "./supabase";

export type Category = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
};

export type ArticleSummary = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  cover_url: string | null;
  cover_alt?: string | null;
  author_name?: string | null;
  published_at: string | null;
  updated_at?: string | null;
  category: Category | null;
};

export type Article = ArticleSummary & {
  content: string | null;
};

const SUMMARY_CORE =
  "id, slug, title, excerpt, cover_url, published_at, category:categories(id, name, slug)";
const SUMMARY_EXTENDED =
  "id, slug, title, excerpt, cover_url, cover_alt, author_name, published_at, updated_at, category:categories(id, name, slug)";

function isMissingColumnError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const err = error as { code?: string; message?: string };
  return (
    err.code === "42703" ||
    err.code === "PGRST204" ||
    (typeof err.message === "string" &&
      (err.message.includes("column") || err.message.includes("schema cache")))
  );
}

async function safe<T>(p: PromiseLike<{ data: unknown; error: unknown }>, fallback: T): Promise<T> {
  try {
    const { data, error } = await p;
    if (error || data == null) return fallback;
    return data as T;
  } catch {
    return fallback;
  }
}

async function safeWithFallback<T>(
  primary: () => PromiseLike<{ data: unknown; error: unknown }>,
  secondary: () => PromiseLike<{ data: unknown; error: unknown }>,
  fallback: T,
): Promise<T> {
  try {
    const res = await primary();
    if (!res.error && res.data != null) return res.data as T;
    if (res.error && isMissingColumnError(res.error)) {
      return await safe(secondary(), fallback);
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export const latestArticlesQuery = () =>
  queryOptions({
    queryKey: ["articles", "latest"],
    queryFn: () =>
      safeWithFallback<ArticleSummary[]>(
        () =>
          supabase
            .from("articles")
            .select(SUMMARY_EXTENDED)
            .eq("status", "published")
            .order("published_at", { ascending: false })
            .limit(13),
        () =>
          supabase
            .from("articles")
            .select(SUMMARY_CORE)
            .eq("status", "published")
            .order("published_at", { ascending: false })
            .limit(13),
        [],
      ),
  });

export const articleQuery = (slug: string) =>
  queryOptions({
    queryKey: ["article", slug],
    queryFn: () =>
      safeWithFallback<Article | null>(
        () =>
          supabase
            .from("articles")
            .select(`${SUMMARY_EXTENDED}, content`)
            .eq("slug", slug)
            .eq("status", "published")
            .maybeSingle(),
        () =>
          supabase
            .from("articles")
            .select(`${SUMMARY_CORE}, content`)
            .eq("slug", slug)
            .eq("status", "published")
            .maybeSingle(),
        null,
      ),
  });

export const categoriesQuery = () =>
  queryOptions({
    queryKey: ["categories"],
    queryFn: () =>
      safe<Category[]>(supabase.from("categories").select("id, name, slug").order("name"), []),
  });

export const categoryArticlesQuery = (slug: string) =>
  queryOptions({
    queryKey: ["categorie", slug],
    queryFn: async () => {
      const cat = await safe<Category | null>(
        supabase.from("categories").select("id, name, slug").eq("slug", slug).maybeSingle(),
        null,
      );
      if (!cat) return { category: null, articles: [] as ArticleSummary[] };
      const articles = await safeWithFallback<ArticleSummary[]>(
        () =>
          supabase
            .from("articles")
            .select(SUMMARY_EXTENDED)
            .eq("status", "published")
            .eq("category_id", cat.id)
            .order("published_at", { ascending: false }),
        () =>
          supabase
            .from("articles")
            .select(SUMMARY_CORE)
            .eq("status", "published")
            .eq("category_id", cat.id)
            .order("published_at", { ascending: false }),
        [],
      );
      return { category: cat, articles };
    },
  });

export const searchQuery = (q: string) =>
  queryOptions({
    queryKey: ["recherche", q],
    queryFn: () => {
      if (q.trim().length < 2) return Promise.resolve([] as ArticleSummary[]);
      const cleaned = q.replace(/[%,()]/g, " ");
      return safeWithFallback<ArticleSummary[]>(
        () =>
          supabase
            .from("articles")
            .select(SUMMARY_EXTENDED)
            .eq("status", "published")
            .or(`title.ilike.%${cleaned}%,excerpt.ilike.%${cleaned}%`)
            .limit(30),
        () =>
          supabase
            .from("articles")
            .select(SUMMARY_CORE)
            .eq("status", "published")
            .or(`title.ilike.%${cleaned}%,excerpt.ilike.%${cleaned}%`)
            .limit(30),
        [],
      );
    },
  });

export async function getPublishedSitemapData(): Promise<{
  articles: ArticleSummary[];
  categories: Category[];
}> {
  const [articles, categories] = await Promise.all([
    safeWithFallback<ArticleSummary[]>(
      () =>
        supabase
          .from("articles")
          .select(SUMMARY_EXTENDED)
          .eq("status", "published")
          .order("published_at", { ascending: false })
          .limit(1000),
      () =>
        supabase
          .from("articles")
          .select(SUMMARY_CORE)
          .eq("status", "published")
          .order("published_at", { ascending: false })
          .limit(1000),
      [],
    ),
    safe<Category[]>(supabase.from("categories").select("id, name, slug").order("name"), []),
  ]);

  return { articles, categories };
}

export type ArticleAttachment = {
  id: string;
  article_id: string;
  title: string;
  file_url: string;
  file_type: "pdf" | "audio" | "video" | "image" | "archive" | "other";
  mime_type?: string | null;
  size_bytes?: number | null;
  created_at?: string | null;
};

export type ArticleReview = {
  id: string;
  article_id: string;
  author_first_name: string;
  rating: number;
  body: string | null;
  audio_url: string | null;
  audio_duration_seconds: number | null;
  author_reply: string | null;
  replied_at: string | null;
  created_at: string;
};

export const articleAttachmentsQuery = (articleId: string) =>
  queryOptions({
    queryKey: ["article-attachments", articleId],
    queryFn: () => {
      if (!articleId) return Promise.resolve([] as ArticleAttachment[]);
      return safe<ArticleAttachment[]>(
        supabase
          .from("article_attachments")
          .select("id, article_id, title, file_url, file_type, mime_type, size_bytes, created_at")
          .eq("article_id", articleId)
          .order("created_at", { ascending: true }),
        [],
      );
    },
  });

export const articleReviewsQuery = (articleId: string) =>
  queryOptions({
    queryKey: ["article-reviews", articleId],
    queryFn: () => {
      if (!articleId) return Promise.resolve([] as ArticleReview[]);
      return safe<ArticleReview[]>(
        supabase
          .from("public_article_reviews")
          .select(
            "id, article_id, author_first_name, rating, body, audio_url, audio_duration_seconds, author_reply, replied_at, created_at",
          )
          .eq("article_id", articleId)
          .order("created_at", { ascending: false }),
        [],
      );
    },
  });

export function formatDate(d: string | null | undefined) {
  if (!d) return "";
  return new Date(d).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function formatFileSize(bytes: number | null | undefined): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}

export function estimateReadingMinutes(html: string | null | undefined): number {
  if (!html) return 1;
  const text = html.replace(/<[^>]+>/g, " ").trim();
  if (!text) return 1;
  const words = text.split(/\s+/).length;
  return Math.max(1, Math.round(words / 220));
}

export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function isGmail(email: string) {
  return /^[a-z0-9._%+-]+@gmail\.com$/i.test(email.trim());
}
