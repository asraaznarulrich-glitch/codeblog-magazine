import { createFileRoute } from "@tanstack/react-router";
import { generateSitemapXml } from "@backend/seo-server";
import { fetchFromBackendWorker } from "@/lib/backend-client";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const upstream = await fetchFromBackendWorker("/api/sitemap.xml");
        const xml = upstream ? await upstream.text() : await generateSitemapXml(request);
        return new Response(xml, {
          status: 200,
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=300, s-maxage=3600",
          },
        });
      },
    },
  },
});
