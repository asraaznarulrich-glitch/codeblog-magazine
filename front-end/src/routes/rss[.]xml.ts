import { createFileRoute } from "@tanstack/react-router";
import { generateRssXml } from "@backend/seo-server";
import { fetchFromBackendWorker } from "@/lib/backend-client";

export const Route = createFileRoute("/rss.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const upstream = await fetchFromBackendWorker("/api/rss.xml");
        const xml = upstream ? await upstream.text() : await generateRssXml(request);
        return new Response(xml, {
          status: 200,
          headers: {
            "content-type": "application/rss+xml; charset=utf-8",
            "cache-control": "public, max-age=300, s-maxage=900",
          },
        });
      },
    },
  },
});
