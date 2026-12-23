import type { Article } from "@backend/articles";
import {
  buildAbsoluteUrl,
  CONTACT_EMAIL,
  DEFAULT_OG_IMAGE_PATH,
  resolveSiteOrigin,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_OWNER,
} from "./site";

export type BreadcrumbItem = {
  name: string;
  path: string;
};

type LdJsonObject = Record<string, unknown>;

export type SeoHeadOptions = {
  title: string;
  description: string;
  path: string;
  origin?: string;
  type?: "website" | "article";
  image?: string | null;
  imageAlt?: string | null;
  publishedTime?: string | null;
  modifiedTime?: string | null;
  author?: string | null;
  section?: string | null;
  noindex?: boolean;
  jsonLd?: LdJsonObject[];
  includeSiteNameSuffix?: boolean;
};

export function resolveOriginFromMatches(matches?: Array<{ loaderData?: unknown }>): string {
  const rootData = matches?.[0]?.loaderData as { origin?: string } | undefined;
  if (rootData?.origin) return rootData.origin;
  return resolveSiteOrigin();
}

function toAbsoluteImageUrl(origin: string, image?: string | null): string {
  if (image && (image.startsWith("https://") || image.startsWith("http://"))) {
    return image;
  }
  if (image && image.startsWith("/")) {
    return `${origin.replace(/\/+$/, "")}${image}`;
  }
  return `${origin.replace(/\/+$/, "")}${DEFAULT_OG_IMAGE_PATH}`;
}

export function buildSeoHead({
  title,
  description,
  path,
  origin,
  type = "website",
  image,
  imageAlt,
  publishedTime,
  modifiedTime,
  author,
  section,
  noindex = false,
  jsonLd = [],
  includeSiteNameSuffix = true,
}: SeoHeadOptions) {
  const resolvedOrigin = origin || resolveSiteOrigin();
  const fullTitle = includeSiteNameSuffix ? `${title} — ${SITE_NAME}` : title;
  const canonicalUrl = buildAbsoluteUrl(resolvedOrigin, path);
  const resolvedImage = toAbsoluteImageUrl(resolvedOrigin, image);
  const resolvedImageAlt = imageAlt?.trim() || fullTitle;
  const isDefaultImage = resolvedImage.endsWith(DEFAULT_OG_IMAGE_PATH);

  const meta: Array<Record<string, unknown>> = [
    { title: fullTitle },
    { name: "description", content: description },
    {
      name: "robots",
      content: noindex
        ? "noindex, nofollow"
        : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
    },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:locale", content: "fr_FR" },
    { property: "og:type", content: type },
    { property: "og:title", content: fullTitle },
    { property: "og:description", content: description },
    { property: "og:url", content: canonicalUrl },
    { property: "og:image", content: resolvedImage },
    { property: "og:image:alt", content: resolvedImageAlt },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: fullTitle },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: resolvedImage },
    { name: "twitter:image:alt", content: resolvedImageAlt },
  ];

  if (isDefaultImage) {
    meta.push(
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "675" },
    );
  }

  if (type === "article") {
    if (publishedTime) meta.push({ property: "article:published_time", content: publishedTime });
    if (modifiedTime || publishedTime) {
      meta.push({ property: "article:modified_time", content: modifiedTime || publishedTime });
    }
    if (author) meta.push({ property: "article:author", content: author });
    if (section) meta.push({ property: "article:section", content: section });
  }

  for (const item of jsonLd) {
    meta.push({ "script:ld+json": item });
  }

  const links = noindex ? [] : [{ rel: "canonical", href: canonicalUrl }];

  return { meta, links };
}

export function seo(title: string, description: string, type: "website" | "article" = "website") {
  return buildSeoHead({ title, description, path: "/", type }).meta;
}

export function buildWebsiteJsonLd(origin: string): LdJsonObject {
  const siteUrl = buildAbsoluteUrl(origin, "/");
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}#website`,
    name: SITE_NAME,
    url: siteUrl,
    inLanguage: "fr-FR",
    description: SITE_DESCRIPTION,
    publisher: { "@id": `${siteUrl}#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${origin.replace(/\/+$/, "")}/recherche?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildOrganizationJsonLd(origin: string): LdJsonObject {
  const siteUrl = buildAbsoluteUrl(origin, "/");
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteUrl}#organization`,
    name: SITE_NAME,
    url: siteUrl,
    email: CONTACT_EMAIL,
    logo: {
      "@type": "ImageObject",
      url: `${origin.replace(/\/+$/, "")}/icon-512.png`,
    },
    founder: {
      "@type": "Person",
      "@id": `${siteUrl}#author`,
      name: SITE_OWNER,
      email: CONTACT_EMAIL,
    },
  };
}

export function buildBreadcrumbJsonLd(origin: string, items: BreadcrumbItem[]): LdJsonObject {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: buildAbsoluteUrl(origin, item.path),
    })),
  };
}

export function buildProfilePageJsonLd(origin: string): LdJsonObject {
  const siteUrl = buildAbsoluteUrl(origin, "/");
  const profileUrl = buildAbsoluteUrl(origin, "/redaction");
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${profileUrl}#profile`,
    url: profileUrl,
    name: `La rédaction — ${SITE_NAME}`,
    inLanguage: "fr-FR",
    isPartOf: { "@id": `${siteUrl}#website` },
    mainEntity: {
      "@type": "Organization",
      "@id": `${siteUrl}#organization`,
      name: `La rédaction ${SITE_NAME}`,
      url: siteUrl,
      email: CONTACT_EMAIL,
      description: SITE_DESCRIPTION,
      logo: {
        "@type": "ImageObject",
        url: `${origin.replace(/\/+$/, "")}/icon-512.png`,
      },
    },
  };
}

export function buildBlogPostingJsonLd(origin: string, article: Article): LdJsonObject {
  const articleUrl = buildAbsoluteUrl(origin, `/article/${encodeURIComponent(article.slug)}`);
  const siteUrl = buildAbsoluteUrl(origin, "/");
  const authorName = article.author_name?.trim() || SITE_OWNER;
  const imageUrl = toAbsoluteImageUrl(origin, article.cover_url);
  const plainText = (article.content ?? "").replace(/<[^>]+>/g, " ").trim();
  const wordCount = plainText ? plainText.split(/\s+/).length : undefined;

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${articleUrl}#article`,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": articleUrl,
    },
    headline: article.title,
    description: article.excerpt?.trim() || article.title,
    url: articleUrl,
    inLanguage: "fr-FR",
    image: [imageUrl],
    ...(article.published_at ? { datePublished: article.published_at } : {}),
    ...(article.updated_at || article.published_at
      ? { dateModified: article.updated_at || article.published_at }
      : {}),
    ...(article.category ? { articleSection: article.category.name } : {}),
    ...(wordCount ? { wordCount } : {}),
    author: {
      "@type": "Person",
      name: authorName,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: siteUrl,
      logo: {
        "@type": "ImageObject",
        url: `${origin.replace(/\/+$/, "")}/icon-512.png`,
      },
    },
    isAccessibleForFree: true,
  };
}
