import { getPublishedSitemapData } from "./articles";
import { supabase } from "./supabase";
import { buildAbsoluteUrl, resolveSiteOrigin, SITE_DESCRIPTION, SITE_NAME } from "./site-config";

type AppSupabaseClient = typeof supabase;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toIsoDate(value: string | null | undefined): string | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

export async function generateSitemapXml(
  requestOrOrigin?: Request | string,
  client: AppSupabaseClient = supabase,
): Promise<string> {
  const origin = resolveSiteOrigin(requestOrOrigin);

  const { articles, categories } = await getPublishedSitemapData(client);

  const staticRoutes = [
    { path: "/", changefreq: "daily", priority: "1.0" },
    { path: "/categories", changefreq: "weekly", priority: "0.8" },
    { path: "/redaction", changefreq: "weekly", priority: "0.7" },
    { path: "/politique-adhesion", changefreq: "yearly", priority: "0.4" },
    { path: "/partenariats", changefreq: "monthly", priority: "0.6" },
    { path: "/conditions", changefreq: "yearly", priority: "0.3" },
    { path: "/confidentialite", changefreq: "yearly", priority: "0.3" },
    { path: "/droits-auteur", changefreq: "yearly", priority: "0.3" },
    { path: "/non-responsabilite", changefreq: "yearly", priority: "0.3" },
  ];

  const entries: string[] = [];

  for (const r of staticRoutes) {
    entries.push(
      [
        "  <url>",
        `    <loc>${escapeXml(buildAbsoluteUrl(origin, r.path))}</loc>`,
        `    <changefreq>${r.changefreq}</changefreq>`,
        `    <priority>${r.priority}</priority>`,
        "  </url>",
      ].join("\n"),
    );
  }

  for (const cat of categories) {
    if (!cat.slug) continue;
    entries.push(
      [
        "  <url>",
        `    <loc>${escapeXml(buildAbsoluteUrl(origin, `/categorie/${encodeURIComponent(cat.slug)}`))}</loc>`,
        "    <changefreq>weekly</changefreq>",
        "    <priority>0.7</priority>",
        "  </url>",
      ].join("\n"),
    );
  }

  for (const article of articles) {
    if (!article.slug) continue;
    const lastmod = toIsoDate(article.updated_at ?? article.published_at);
    const lines = [
      "  <url>",
      `    <loc>${escapeXml(buildAbsoluteUrl(origin, `/article/${encodeURIComponent(article.slug)}`))}</loc>`,
    ];
    if (lastmod) {
      lines.push(`    <lastmod>${escapeXml(lastmod)}</lastmod>`);
    }
    lines.push("    <changefreq>weekly</changefreq>", "    <priority>0.8</priority>");

    if (article.cover_url && article.cover_url.startsWith("https://")) {
      lines.push(
        "    <image:image>",
        `      <image:loc>${escapeXml(article.cover_url)}</image:loc>`,
        `      <image:title>${escapeXml(article.title)}</image:title>`,
        "    </image:image>",
      );
    }

    lines.push("  </url>");
    entries.push(lines.join("\n"));
  }

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    ...entries,
    "</urlset>",
    "",
  ].join("\n");
}

export async function generateRssXml(
  requestOrOrigin?: Request | string,
  client: AppSupabaseClient = supabase,
): Promise<string> {
  const origin = resolveSiteOrigin(requestOrOrigin);
  const { articles } = await getPublishedSitemapData(client);
  const homeUrl = buildAbsoluteUrl(origin, "/");
  const rssUrl = buildAbsoluteUrl(origin, "/rss.xml");

  const items = articles
    .filter((a) => Boolean(a.slug))
    .slice(0, 50)
    .map((article) => {
      const link = buildAbsoluteUrl(origin, `/article/${encodeURIComponent(article.slug)}`);
      const pubDate = article.published_at
        ? new Date(article.published_at).toUTCString()
        : new Date().toUTCString();
      const lines = [
        "    <item>",
        `      <title>${escapeXml(article.title)}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
        `      <pubDate>${escapeXml(pubDate)}</pubDate>`,
        `      <description>${escapeXml(article.excerpt?.trim() || article.title)}</description>`,
      ];
      if (article.category?.name) {
        lines.push(`      <category>${escapeXml(article.category.name)}</category>`);
      }
      lines.push("    </item>");
      return lines.join("\n");
    });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    <title>${escapeXml(SITE_NAME)} — Magazine numérique</title>`,
    `    <link>${escapeXml(homeUrl)}</link>`,
    `    <description>${escapeXml(SITE_DESCRIPTION)}</description>`,
    "    <language>fr-FR</language>",
    `    <atom:link href="${escapeXml(rssUrl)}" rel="self" type="application/rss+xml" />`,
    ...items,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");
}

export function generateRobotsTxt(requestOrOrigin?: Request | string): string {
  const origin = resolveSiteOrigin(requestOrOrigin);
  const sitemapUrl = buildAbsoluteUrl(origin, "/sitemap.xml");

  return [
    "User-agent: Googlebot",
    "Allow: /",
    "Disallow: /admin",
    "Disallow: /abonnement",
    "Disallow: /souscrire",
    "Disallow: /acces-gratuit",
    "Disallow: /recherche",
    "",
    "User-agent: Googlebot-Image",
    "Allow: /",
    "Disallow: /admin",
    "Disallow: /abonnement",
    "Disallow: /souscrire",
    "Disallow: /acces-gratuit",
    "",
    "User-agent: Bingbot",
    "Allow: /",
    "Disallow: /admin",
    "Disallow: /abonnement",
    "Disallow: /souscrire",
    "Disallow: /acces-gratuit",
    "Disallow: /recherche",
    "",
    "User-agent: Twitterbot",
    "Allow: /",
    "",
    "User-agent: facebookexternalhit",
    "Allow: /",
    "",
    "User-agent: *",
    "Allow: /",
    "Disallow: /admin",
    "Disallow: /abonnement",
    "Disallow: /souscrire",
    "Disallow: /acces-gratuit",
    "Disallow: /recherche",
    "",
    `Sitemap: ${sitemapUrl}`,
    "",
  ].join("\n");
}
