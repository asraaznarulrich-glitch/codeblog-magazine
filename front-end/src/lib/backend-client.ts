import { getConfiguredBackendUrl } from "@backend/site-config";

const BACKEND_FETCH_TIMEOUT_MS = 4_000;

export async function fetchFromBackendWorker(path: string): Promise<Response | null> {
  const backendUrl = getConfiguredBackendUrl();
  if (!backendUrl) return null;

  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), BACKEND_FETCH_TIMEOUT_MS);

  try {
    const res = await fetch(`${backendUrl}${cleanPath}`, {
      method: "GET",
      signal: controller.signal,
    });
    if (!res.ok) return null;
    return res;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
