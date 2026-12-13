// Configuration centralisée du site (domaine, identité éditoriale, contact).
// Définissez VITE_SITE_URL (ou SITE_URL côté serveur) avec votre domaine de production définitif.

export const SITE_NAME = "Codeblog";
export const SITE_TITLE = "Codeblog — Magazine numérique";
export const SITE_DESCRIPTION =
  "Articles éditoriaux, guides techniques, code et ressources numériques en français.";
export const CONTACT_EMAIL = "patnercodeblog@gmail.com";
export const SITE_OWNER = "Aznar Ulrich";
export const LAST_UPDATE = "13 décembre 2026";
export const DEFAULT_OG_IMAGE_PATH = "/og-default.jpg";

function readEnv(key: string): string {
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

export function getConfiguredProductionUrl(): string {
  const raw = readEnv("VITE_SITE_URL") || readEnv("SITE_URL");
  if (!raw) return "";
  try {
    const u = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
    return u.origin;
  } catch {
    return "";
  }
}

export const IS_PRODUCTION_DOMAIN_CONFIGURED = Boolean(getConfiguredProductionUrl());

export function resolveSiteOrigin(requestOrUrl?: Request | string): string {
  const configured = getConfiguredProductionUrl();
  if (configured) return configured;

  if (requestOrUrl) {
    try {
      const rawUrl = typeof requestOrUrl === "string" ? requestOrUrl : requestOrUrl.url;
      const parsed = new URL(rawUrl);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        return parsed.origin;
      }
    } catch {
      // ignore invalid URL
    }
  }

  const appUrl = readEnv("APP_URL");
  if (appUrl) {
    try {
      return new URL(appUrl).origin;
    } catch {
      // ignore invalid APP_URL
    }
  }

  if (typeof window !== "undefined" && window.location?.origin) {
    return window.location.origin;
  }

  return "http://localhost:3000";
}

export function buildAbsoluteUrl(origin: string, path: string): string {
  const cleanOrigin = origin.replace(/\/+$/, "");
  const cleanPath = path === "/" ? "/" : `/${path.replace(/^\/+|\/+$/g, "")}`;
  return `${cleanOrigin}${cleanPath}`;
}
