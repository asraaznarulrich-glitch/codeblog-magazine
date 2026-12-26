import {
  fetchArticleAttachments,
  fetchArticleBySlug,
  fetchArticleReviews,
  fetchCategories,
  fetchCategoryWithArticles,
  fetchLatestArticles,
  fetchSearchArticles,
} from "./articles";
import { generateRobotsTxt, generateRssXml, generateSitemapXml } from "./seo-server";
import { resolveSiteOrigin, SITE_NAME } from "./site-config";
import { createSupabaseClient } from "./supabase";

export type BackendWorkerEnv = {
  SITE_URL?: string;
  ALLOWED_ORIGINS?: string;
  SUPABASE_URL?: string;
  SUPABASE_PUBLISHABLE_KEY?: string;
};

function getCorsHeaders(request: Request, env: BackendWorkerEnv): HeadersInit {
  const origin = request.headers.get("origin");
  const base: Record<string, string> = {
    "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Accept",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };

  const configuredList = (env.ALLOWED_ORIGINS ?? "")
    .split(",")
    .map((item) => item.trim().replace(/\/+$/, ""))
    .filter(Boolean);

  if (configuredList.length > 0) {
    if (origin && configuredList.includes(origin.replace(/\/+$/, ""))) {
      base["Access-Control-Allow-Origin"] = origin;
    }
    return base;
  }

  if (env.SITE_URL?.trim()) {
    try {
      const allowed = new URL(env.SITE_URL.trim()).origin;
      if (origin && origin.replace(/\/+$/, "") === allowed) {
        base["Access-Control-Allow-Origin"] = origin;
      }
      return base;
    } catch {
      // ignore invalid SITE_URL
    }
  }

  base["Access-Control-Allow-Origin"] = "*";
  return base;
}

function getSecurityHeaders(): Record<string, string> {
  return {
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
  };
}

function jsonResponse(
  data: unknown,
  status: number,
  request: Request,
  env: BackendWorkerEnv,
  cacheControl = "public, max-age=60, s-maxage=300",
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": cacheControl,
      ...getSecurityHeaders(),
      ...getCorsHeaders(request, env),
    },
  });
}

function textResponse(
  body: string,
  contentType: string,
  cacheControl: string,
  request: Request,
  env: BackendWorkerEnv,
): Response {
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Cache-Control": cacheControl,
      ...getSecurityHeaders(),
      ...getCorsHeaders(request, env),
    },
  });
}

function resolvePublicSiteOrigin(request: Request, env: BackendWorkerEnv): string {
  const configuredSiteUrl = env.SITE_URL?.trim();
  if (configuredSiteUrl) {
    try {
      return new URL(
        configuredSiteUrl.startsWith("http") ? configuredSiteUrl : `https://${configuredSiteUrl}`,
      ).origin;
    } catch {
      // fall through
    }
  }
  return resolveSiteOrigin(request);
}

export default {
  async fetch(request: Request, env: BackendWorkerEnv = {}): Promise<Response> {
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          ...getSecurityHeaders(),
          ...getCorsHeaders(request, env),
        },
      });
    }

    const url = new URL(request.url);
    const pathname = url.pathname.replace(/\/+$/, "") || "/";

    try {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return jsonResponse({ error: "Method Not Allowed" }, 405, request, env, "no-store");
      }
      if (pathname === "/" || pathname === "/health") {
        return jsonResponse(
          {
            status: "ok",
            service: `${SITE_NAME.toLowerCase()}-backend`,
            runtime: "cloudflare-workers",
            endpoints: [
              "/health",
              "/api/articles",
              "/api/articles/:slug",
              "/api/articles/:id/attachments",
              "/api/articles/:id/reviews",
              "/api/categories",
              "/api/categories/:slug",
              "/api/search?q=...",
              "/api/sitemap.xml",
              "/api/rss.xml",
              "/api/robots.txt",
            ],
          },
          200,
          request,
          env,
          "no-store",
        );
      }

      const client = createSupabaseClient(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY);
      const siteOrigin = resolvePublicSiteOrigin(request, env);

      if (pathname === "/sitemap.xml" || pathname === "/api/sitemap.xml") {
        const xml = await generateSitemapXml(siteOrigin, client);
        return textResponse(
          xml,
          "application/xml; charset=utf-8",
          "public, max-age=300, s-maxage=3600",
          request,
          env,
        );
      }

      if (pathname === "/rss.xml" || pathname === "/api/rss.xml") {
        const xml = await generateRssXml(siteOrigin, client);
        return textResponse(
          xml,
          "application/rss+xml; charset=utf-8",
          "public, max-age=300, s-maxage=900",
          request,
          env,
        );
      }

      if (pathname === "/robots.txt" || pathname === "/api/robots.txt") {
        const txt = generateRobotsTxt(siteOrigin);
        return textResponse(txt, "text/plain; charset=utf-8", "public, max-age=3600", request, env);
      }

      if (pathname === "/api/articles") {
        const articles = await fetchLatestArticles(client);
        return jsonResponse({ articles }, 200, request, env);
      }

      const attachmentsMatch = pathname.match(/^\/api\/articles\/([^/]+)\/attachments$/);
      if (attachmentsMatch?.[1]) {
        const articleId = decodeURIComponent(attachmentsMatch[1]);
        const attachments = await fetchArticleAttachments(articleId, client);
        return jsonResponse({ attachments }, 200, request, env);
      }

      const reviewsMatch = pathname.match(/^\/api\/articles\/([^/]+)\/reviews$/);
      if (reviewsMatch?.[1]) {
        const articleId = decodeURIComponent(reviewsMatch[1]);
        const reviews = await fetchArticleReviews(articleId, client);
        return jsonResponse({ reviews }, 200, request, env, "public, max-age=30, s-maxage=60");
      }

      const articleMatch = pathname.match(/^\/api\/articles\/([^/]+)$/);
      if (articleMatch?.[1]) {
        const slug = decodeURIComponent(articleMatch[1]);
        const article = await fetchArticleBySlug(slug, client);
        if (!article) {
          return jsonResponse({ error: "Article introuvable" }, 404, request, env, "no-store");
        }
        return jsonResponse({ article }, 200, request, env);
      }

      if (pathname === "/api/categories") {
        const categories = await fetchCategories(client);
        return jsonResponse({ categories }, 200, request, env);
      }

      const categoryMatch = pathname.match(/^\/api\/categories\/([^/]+)$/);
      if (categoryMatch?.[1]) {
        const slug = decodeURIComponent(categoryMatch[1]);
        const payload = await fetchCategoryWithArticles(slug, client);
        if (!payload.category) {
          return jsonResponse({ error: "Catégorie introuvable" }, 404, request, env, "no-store");
        }
        return jsonResponse(payload, 200, request, env);
      }

      if (pathname === "/api/search") {
        const q = url.searchParams.get("q") ?? "";
        const articles = await fetchSearchArticles(q, client);
        return jsonResponse({ query: q, articles }, 200, request, env, "public, max-age=30");
      }

      return jsonResponse({ error: "Route introuvable" }, 404, request, env, "no-store");
    } catch (error) {
      console.error("[codeblog-backend]", error);
      return jsonResponse({ error: "Erreur interne du serveur" }, 500, request, env, "no-store");
    }
  },
};
