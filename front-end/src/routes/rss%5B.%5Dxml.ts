import { createFileRoute } from "@tanstack/react-router";
import { generateRssXml } from "@backend/seo-server";

export const Route = createFileRoute("/rss.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const xml = await generateRssXml(request);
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
