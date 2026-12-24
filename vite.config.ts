// Owned TanStack Start config (decoupled from Lovable).
// Plugin order mirrors the proven setup: tailwind -> tsconfig paths -> TanStack Start
// -> nitro (build only) -> React.
//
// Deployment target: a plain Node server for the Bluehost VPS. Nitro's `node-server`
// preset emits `.output/server/index.mjs`, which we run in production with:
//   node .output/server/index.mjs      (see the "start" script in package.json)
// Supabase holds the data, so this process stays small and light on the VPS.
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";

export default defineConfig(async ({ command }) => {
  const plugins = [
    tailwindcss(),
    tsConfigPaths({ projects: ["./tsconfig.json"] }),
    // src/server.ts is our SSR error-handling entry (wraps TanStack Start's server entry).
    tanstackStart({ server: { entry: "server" } }),
  ];

  // Nitro bundles the production server; only needed at build time.
  if (command === "build") {
    const { nitro } = await import("nitro/vite");
    plugins.push(nitro({ preset: "node-server" }));
  }

  plugins.push(viteReact());

  return { plugins };
});
