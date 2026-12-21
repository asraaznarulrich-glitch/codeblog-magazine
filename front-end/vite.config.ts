import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import tsConfigPaths from "vite-tsconfig-paths";

export default defineConfig(({ command, mode }) => {
  const nitroPreset =
    mode === "cloudflare"
      ? "cloudflare-module"
      : mode === "cloudflare-pages"
        ? "cloudflare-pages"
        : process.env["NITRO_PRESET"] || "node-server";

  const isCloudflare =
    nitroPreset === "cloudflare-module" ||
    nitroPreset === "cloudflare-pages" ||
    nitroPreset === "cloudflare_module" ||
    nitroPreset === "cloudflare_pages";

  return {
    root: __dirname,
    server: {
      host: "0.0.0.0",
      port: 3000,
      allowedHosts: true,
    },
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "src"),
        "@backend": path.resolve(__dirname, "../backend/src"),
      },
      dedupe: [
        "react",
        "react-dom",
        "react/jsx-runtime",
        "react/jsx-dev-runtime",
        "@tanstack/react-query",
        "@tanstack/query-core",
      ],
    },
    plugins: [
      tailwindcss(),
      tsConfigPaths({ projects: [path.resolve(__dirname, "tsconfig.json")] }),
      tanstackStart({
        server: { entry: "server" },
      }),
      ...(command === "build"
        ? [
            nitro({
              preset: nitroPreset,
              ...(isCloudflare
                ? {
                    compatibilityDate: "2025-09-01",
                    cloudflare: {
                      deployConfig: true,
                      nodeCompat: true,
                    },
                  }
                : {}),
            }),
          ]
        : []),
      viteReact(),
    ],
  };
});
