import { createFileRoute } from "@tanstack/react-router";
import { generateRobotsTxt } from "@backend/seo-server";
import { fetchFromBackendWorker } from "@/lib/backend-client";

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const upstream = await fetchFromBackendWorker("/api/robots.txt");
        const body = upstream ? await upstream.text() : generateRobotsTxt(request);
        return new Response(body, {
          status: 200,
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
