import { describe, expect, it, vi } from "vitest";
import { sanitizeArticleHtml, sanitizeSafeUrl } from "@backend/sanitize";
import { formatFileSize, isGmail, slugify } from "@backend/articles";
import { generateRobotsTxt, generateRssXml, generateSitemapXml } from "@backend/seo-server";
import { buildAbsoluteUrl, resolveSiteOrigin } from "@backend/site-config";
import backendWorker from "@backend/worker";
import { EDITORIAL_PILLARS, VERIFIED_WEB_RESOURCES } from "@backend/editorial-references";
import {
  buildBlogPostingJsonLd,
  buildBreadcrumbJsonLd,
  buildOrganizationJsonLd,
  buildSeoHead,
  buildWebsiteJsonLd,
} from "@/lib/seo";

vi.mock("@backend/articles", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@backend/articles")>();
  return {
    ...actual,
    getPublishedSitemapData: vi.fn().mockResolvedValue({
      categories: [{ id: "cat-1", name: "TypeScript", slug: "typescript" }],
      articles: [
        {
          id: "art-1",
          title: "Comprendre le rendu serveur SSR",
          slug: "comprendre-rendu-serveur-ssr",
          excerpt: "Guide technique complet sur le SSR avec TanStack Start.",
          content: "<p>Contenu détaillé sur le rendu serveur et les performances web.</p>",
          cover_url: "https://cdn.example.com/ssr-cover.jpg",
          cover_alt: "Schéma du rendu serveur SSR",
          author_name: "Aznar Ulrich",
          status: "published",
          published_at: "2026-12-01T10:00:00.000Z",
          updated_at: "2026-12-05T14:30:00.000Z",
          category: { id: "cat-1", name: "TypeScript", slug: "typescript" },
        },
      ],
    }),
  };
});

describe("Technical SEO, Structured Data & Backend Security", () => {
  const origin = "https://codeblog.fr";

  it("generates dynamic sitemap.xml with categories, published articles, and image tags without private pages", async () => {
    const xml = await generateSitemapXml(origin);

    expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(xml).toContain("<urlset");
    expect(xml).toContain("<loc>https://codeblog.fr/</loc>");
    expect(xml).toContain("<loc>https://codeblog.fr/categories</loc>");
    expect(xml).toContain("<loc>https://codeblog.fr/categorie/typescript</loc>");
    expect(xml).toContain("<loc>https://codeblog.fr/article/comprendre-rendu-serveur-ssr</loc>");
    expect(xml).toContain("<lastmod>2026-12-05T14:30:00.000Z</lastmod>");
    expect(xml).toContain("<image:loc>https://cdn.example.com/ssr-cover.jpg</image:loc>");
    expect(xml).not.toContain("/admin");
    expect(xml).not.toContain("/recherche");
  });

  it("generates robots.txt allowing search bots, disallowing private paths, and linking sitemap.xml", () => {
    const robots = generateRobotsTxt(origin);

    expect(robots).toContain("User-agent: Googlebot");
    expect(robots).toContain("User-agent: Bingbot");
    expect(robots).toContain("Disallow: /admin");
    expect(robots).toContain("Disallow: /recherche");
    expect(robots).toContain("Sitemap: https://codeblog.fr/sitemap.xml");
  });

  it("builds unique absolute canonical URLs and complete Open Graph / Twitter metadata", () => {
    const head = buildSeoHead({
      title: "Guide TypeScript",
      description: "Bonnes pratiques TypeScript strict.",
      path: "/article/guide-typescript/",
      origin,
      type: "article",
      publishedTime: "2026-12-01T10:00:00.000Z",
      author: "Aznar Ulrich",
      section: "TypeScript",
    });

    expect(head.links).toEqual([
      { rel: "canonical", href: "https://codeblog.fr/article/guide-typescript" },
    ]);
    expect(head.meta).toEqual(
      expect.arrayContaining([
        { title: "Guide TypeScript — Codeblog" },
        { name: "description", content: "Bonnes pratiques TypeScript strict." },
        { property: "og:url", content: "https://codeblog.fr/article/guide-typescript" },
        { property: "og:image", content: "https://codeblog.fr/og-default.jpg" },
        { name: "twitter:card", content: "summary_large_image" },
        { property: "article:published_time", content: "2026-12-01T10:00:00.000Z" },
      ]),
    );
  });

  it("sets noindex, nofollow and omits canonical link on private/search pages", () => {
    const head = buildSeoHead({
      title: "Administration",
      description: "Espace privé.",
      path: "/admin",
      origin,
      noindex: true,
    });

    expect(head.links).toEqual([]);
    expect(head.meta).toEqual(
      expect.arrayContaining([{ name: "robots", content: "noindex, nofollow" }]),
    );
  });

  it("builds valid Schema.org JSON-LD for WebSite, Organization, BlogPosting, and BreadcrumbList", () => {
    const website = buildWebsiteJsonLd(origin);
    const org = buildOrganizationJsonLd(origin);
    const breadcrumb = buildBreadcrumbJsonLd(origin, [
      { name: "Accueil", path: "/" },
      { name: "Catégories", path: "/categories" },
    ]);
    const post = buildBlogPostingJsonLd(origin, {
      id: "art-1",
      title: "Architecture Web",
      slug: "architecture-web",
      excerpt: "Principes d'architecture web.",
      content: "<p>Un article technique complet.</p>",
      cover_url: null,
      cover_alt: null,
      author_name: "Aznar Ulrich",
      published_at: "2026-12-01T10:00:00.000Z",
      updated_at: "2026-12-02T10:00:00.000Z",
      category: { id: "cat-1", name: "Web", slug: "web" },
    });

    expect(website["@type"]).toBe("WebSite");
    expect(org["@type"]).toBe("Organization");
    expect(breadcrumb["@type"]).toBe("BreadcrumbList");
    expect(post["@type"]).toBe("BlogPosting");
    expect(post["url"]).toBe(buildAbsoluteUrl(origin, "/article/architecture-web"));
    expect(post["isAccessibleForFree"]).toBe(true);
  });

  it("sanitizes unsafe HTML/URLs and normalizes French slugs", () => {
    const dirtyHtml =
      '<p onclick="alert(1)">Texte</p><script>steal()</script><a href="javascript:alert(1)">Bad</a><a href="https://codeblog.fr">Good</a>';
    const cleanHtml = sanitizeArticleHtml(dirtyHtml);

    expect(cleanHtml).not.toContain("<script");
    expect(cleanHtml).not.toContain("onclick");
    expect(cleanHtml).not.toContain("javascript:");
    expect(cleanHtml).toContain('href="https://codeblog.fr"');

    expect(sanitizeSafeUrl("javascript:alert(1)")).toBe("");
    expect(sanitizeSafeUrl("https://codeblog.fr/image.webp")).toBe(
      "https://codeblog.fr/image.webp",
    );
    expect(slugify("Éditorial & Architecture Web 2026 !")).toBe("editorial-architecture-web-2026");
  });

  it("provides verified HTTPS web and developer network resources with French descriptions", () => {
    expect(EDITORIAL_PILLARS.length).toBeGreaterThanOrEqual(4);
    for (const pillar of EDITORIAL_PILLARS) {
      expect(pillar.title.trim().length).toBeGreaterThan(5);
      expect(pillar.description.trim().length).toBeGreaterThan(40);
    }

    expect(VERIFIED_WEB_RESOURCES.length).toBeGreaterThanOrEqual(10);
    for (const res of VERIFIED_WEB_RESOURCES) {
      expect(res.url.startsWith("https://")).toBe(true);
      expect(res.description.trim().length).toBeGreaterThan(30);
    }
  });

  it("generates a valid RSS 2.0 feed for published articles", async () => {
    const rss = await generateRssXml(origin);

    expect(rss).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(rss).toContain('<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">');
    expect(rss).toContain("<channel>");
    expect(rss).toContain('<atom:link href="https://codeblog.fr/rss.xml" rel="self"');
    expect(rss).toContain("<item>");
    expect(rss).toContain("<title>Comprendre le rendu serveur SSR</title>");
    expect(rss).toContain("<link>https://codeblog.fr/article/comprendre-rendu-serveur-ssr</link>");
    expect(rss).toContain(
      '<guid isPermaLink="true">https://codeblog.fr/article/comprendre-rendu-serveur-ssr</guid>',
    );
  });

  it("resolves public origin from forwarded headers or APP_URL instead of internal localhost", () => {
    const proxiedReq = new Request("http://localhost:3000/rss.xml", {
      headers: {
        "x-forwarded-host": "codeblog.fr",
        "x-forwarded-proto": "https",
      },
    });
    expect(resolveSiteOrigin(proxiedReq)).toBe("https://codeblog.fr");

    const prevAppUrl = process.env["APP_URL"];
    try {
      process.env["APP_URL"] = "https://preview.example.run.app/rss.xml";
      const localReq = new Request("http://localhost:3000/rss.xml");
      expect(resolveSiteOrigin(localReq)).toBe("https://preview.example.run.app");
    } finally {
      if (prevAppUrl === undefined) {
        delete process.env["APP_URL"];
      } else {
        process.env["APP_URL"] = prevAppUrl;
      }
    }
  });

  it("serves standalone Cloudflare backend Worker health, CORS, SEO feeds, and 404 routes", async () => {
    const workerEnv = {
      SITE_URL: "https://codeblog.fr",
      ALLOWED_ORIGINS: "https://codeblog.fr",
    };

    const healthRes = await backendWorker.fetch(
      new Request("https://api.codeblog.fr/health"),
      workerEnv,
    );
    expect(healthRes.status).toBe(200);
    const healthJson = (await healthRes.json()) as { status: string; service: string };
    expect(healthJson.status).toBe("ok");
    expect(healthJson.service).toBe("codeblog-backend");

    const preflightRes = await backendWorker.fetch(
      new Request("https://api.codeblog.fr/api/articles", {
        method: "OPTIONS",
        headers: { Origin: "https://codeblog.fr" },
      }),
      workerEnv,
    );
    expect(preflightRes.status).toBe(204);
    expect(preflightRes.headers.get("Access-Control-Allow-Origin")).toBe("https://codeblog.fr");

    const sitemapRes = await backendWorker.fetch(
      new Request("https://api.codeblog.fr/api/sitemap.xml"),
      workerEnv,
    );
    expect(sitemapRes.status).toBe(200);
    const sitemapText = await sitemapRes.text();
    expect(sitemapText).toContain("<loc>https://codeblog.fr/</loc>");

    const rssRes = await backendWorker.fetch(
      new Request("https://api.codeblog.fr/api/rss.xml"),
      workerEnv,
    );
    expect(rssRes.status).toBe(200);
    expect(await rssRes.text()).toContain("https://codeblog.fr/rss.xml");

    const robotsRes = await backendWorker.fetch(
      new Request("https://api.codeblog.fr/api/robots.txt"),
      workerEnv,
    );
    expect(robotsRes.status).toBe(200);
    expect(await robotsRes.text()).toContain("Sitemap: https://codeblog.fr/sitemap.xml");

    const notFoundRes = await backendWorker.fetch(
      new Request("https://api.codeblog.fr/api/unknown"),
      workerEnv,
    );
    expect(notFoundRes.status).toBe(404);
  });

  it("validates Gmail addresses and formats attachment file sizes", () => {
    expect(isGmail("lecteur@gmail.com")).toBe(true);
    expect(isGmail("Prenom.Nom+code@Gmail.com")).toBe(true);
    expect(isGmail("utilisateur@yahoo.fr")).toBe(false);
    expect(isGmail("invalid-email")).toBe(false);

    expect(formatFileSize(512)).toBe("512 o");
    expect(formatFileSize(2048)).toBe("2 Ko");
    expect(formatFileSize(2.5 * 1024 * 1024)).toBe("2.5 Mo");
    expect(formatFileSize(null)).toBe("");
  });
});
