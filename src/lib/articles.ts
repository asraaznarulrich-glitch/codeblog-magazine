import { queryOptions } from "@tanstack/react-query";
import { supabase } from "./supabase";

export type Category = { id: string; name: string; slug: string };
export type ArticleSummary = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  cover_url: string | null;
  published_at: string | null;
  category: Category | null;
};
export type Article = ArticleSummary & { content: string | null };

const SUMMARY =
  "id, slug, title, excerpt, cover_url, published_at, category:categories(id, name, slug)";

// Tant que les tables n'existent pas, on renvoie des listes vides au lieu d'une erreur.
async function safe<T>(p: PromiseLike<{ data: unknown; error: unknown }>, fallback: T): Promise<T> {
  try {
    const { data, error } = await p;
    if (error || data == null) return fallback;
    return data as T;
  } catch {
    return fallback;
  }
}

export const latestArticlesQuery = () =>
  queryOptions({
    queryKey: ["articles", "latest"],
    queryFn: () =>
      safe<ArticleSummary[]>(
        supabase
          .from("articles")
          .select(SUMMARY)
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
      safe<Article | null>(
        supabase
          .from("articles")
          .select(`${SUMMARY}, content`)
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
      const articles = await safe<ArticleSummary[]>(
        supabase
          .from("articles")
          .select(SUMMARY)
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
    queryFn: () =>
      q.trim().length < 2
        ? Promise.resolve([] as ArticleSummary[])
        : safe<ArticleSummary[]>(
            supabase
              .from("articles")
              .select(SUMMARY)
              .eq("status", "published")
              .or(
                `title.ilike.%${q.replace(/[%,()]/g, " ")}%,excerpt.ilike.%${q.replace(/[%,()]/g, " ")}%`,
              )
              .limit(30),
            [],
          ),
  });

export function formatDate(d: string | null) {
  if (!d) return "";
  return new Date(d).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function isGmail(email: string) {
  return /^[a-z0-9._%+-]+@gmail\.com$/i.test(email.trim());
}
