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

export function getConfiguredBackendUrl(): string {
  const raw = readEnv("BACKEND_URL") || readEnv("VITE_BACKEND_URL");
  if (!raw) return "";
  try {
    const u = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
    return u.origin;
  } catch {
    return "";
  }
}

export const IS_PRODUCTION_DOMAIN_CONFIGURED = Boolean(getConfiguredProductionUrl());

function isLocalHostname(hostname: string): boolean {
  const clean = hostname.replace(/^\[|\]$/g, "").toLowerCase();
  return clean === "localhost" || clean === "127.0.0.1" || clean === "::1" || clean === "0.0.0.0";
}

function normalizeHostHeader(value: string | null | undefined): string {
  if (!value) return "";
  const first = value.split(",")[0]?.trim() ?? "";
  if (!first || !/^[a-z0-9.-]+(:\d{1,5})?$/i.test(first)) return "";
  return first;
}

function normalizeProtoHeader(value: string | null | undefined): "http" | "https" | "" {
  if (!value) return "";
  const first = value.split(",")[0]?.trim().toLowerCase() ?? "";
  return first === "http" || first === "https" ? first : "";
}

export function resolveSiteOrigin(requestOrUrl?: Request | string): string {
  const configured = getConfiguredProductionUrl();
  if (configured) return configured;

  let localFallbackOrigin = "";

  if (typeof requestOrUrl === "string") {
    try {
      const parsed = new URL(requestOrUrl);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        if (!isLocalHostname(parsed.hostname)) {
          return parsed.origin;
        }
        localFallbackOrigin = parsed.origin;
      }
    } catch {
      // ignore invalid URL
    }
  } else if (requestOrUrl) {
    let parsedProtocol: "http" | "https" = "https";
    try {
      const parsed = new URL(requestOrUrl.url);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        parsedProtocol = parsed.protocol === "http:" ? "http" : "https";
        if (!isLocalHostname(parsed.hostname)) {
          localFallbackOrigin = parsed.origin;
        } else {
          localFallbackOrigin = parsed.origin;
        }
      }
    } catch {
      // ignore invalid URL
    }

    const forwardedHost = normalizeHostHeader(requestOrUrl.headers.get("x-forwarded-host"));
    const directHost = normalizeHostHeader(requestOrUrl.headers.get("host"));
    const forwardedProto = normalizeProtoHeader(requestOrUrl.headers.get("x-forwarded-proto"));

    for (const candidateHost of [forwardedHost, directHost]) {
      if (!candidateHost) continue;
      const hostnameOnly = candidateHost.split(":")[0] ?? candidateHost;
      if (!isLocalHostname(hostnameOnly)) {
        const proto = forwardedProto || parsedProtocol || "https";
        return `${proto}://${candidateHost}`;
      }
    }

    if (localFallbackOrigin) {
      try {
        const parsedFallback = new URL(localFallbackOrigin);
        if (!isLocalHostname(parsedFallback.hostname)) {
          return parsedFallback.origin;
        }
      } catch {
        // ignore
      }
    }
  }

  const appUrl = readEnv("APP_URL");
  if (appUrl) {
    try {
      const parsedAppUrl = new URL(appUrl);
      if (parsedAppUrl.protocol === "http:" || parsedAppUrl.protocol === "https:") {
        return parsedAppUrl.origin;
      }
    } catch {
      // ignore invalid APP_URL
    }
  }

  if (typeof window !== "undefined" && window.location?.origin) {
    return window.location.origin;
  }

  return localFallbackOrigin || "http://localhost:3000";
}

export function buildAbsoluteUrl(origin: string, path: string): string {
  const cleanOrigin = origin.replace(/\/+$/, "");
  const cleanPath = path === "/" ? "/" : `/${path.replace(/^\/+|\/+$/g, "")}`;
  return `${cleanOrigin}${cleanPath}`;
}
