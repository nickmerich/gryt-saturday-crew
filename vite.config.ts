// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, nitro (build-only using cloudflare as a default target),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import path from "node:path";
import { loadEnv } from "vite";
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { mcpPlugin } from "@lovable.dev/mcp-js/stacks/tanstack/vite";

// Load all env vars (no prefix) into process.env so server routes can read
// non-VITE_ secrets like SUPABASE_SERVICE_ROLE_KEY.
// The managed mode-specific files, not an inherited development process token,
// are authoritative for this public Stripe key in both browser and server builds.
delete process.env["VITE_PAYMENTS_CLIENT_TOKEN"];
const serverEnv = loadEnv(process.env.NODE_ENV || "development", process.cwd(), "");
// Vite selects public tokens using its actual build mode. Copying development
// VITE_* values into process.env here overrides .env.production during publish.
Object.assign(
  process.env,
  Object.fromEntries(Object.entries(serverEnv).filter(([key]) => !key.startsWith("VITE_"))),
);

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
    // Inventory is request-time data, not a snapshot taken during the build.
    prerender: {
      filter: ({ path }: { path: string }) =>
        !["/calendar", "/saturday", "/shop", "/shop/checkout", "/shop/pittsburgh-cap"].includes(path),
    },
  },
  vite: {
    plugins: [mcpPlugin()],
    // Unique per build. src/server.ts uses it to version the edge HTML cache so a
    // new deploy never serves HTML that points at the previous build's JS chunks.
    define: {
      __GRYT_BUILD_ID__: JSON.stringify(Date.now().toString(36)),
    },
    resolve: {
      alias: {
        "entities/lib/decode.js": path.resolve(
          process.cwd(),
          "node_modules/entities/lib/decode.js",
        ),
        "entities/lib/encode.js": path.resolve(
          process.cwd(),
          "node_modules/entities/lib/encode.js",
        ),
        entities: path.resolve(process.cwd(), "node_modules/entities"),
      },
    },
  },
});
