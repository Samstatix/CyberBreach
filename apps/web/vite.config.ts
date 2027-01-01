import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

import { loadEnv } from "vite";
import { checkRelease } from "../../scripts/release-config.mjs";

export default defineConfig(({mode})=>{
  // Also inspect Vite's public .env values when builds bypass the root script.
  checkRelease({...loadEnv(mode,process.cwd(),["VITE_","NEXT_PUBLIC_"]),...process.env});
  return {
  plugins: [react()],
  server: { host: "0.0.0.0" },
  build: {
    // App routes are already lazy-loaded in App.tsx. Keep heavyweight shared
    // runtime dependencies in separately cacheable chunks as well.
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "react-vendor",
              test: /node_modules[\\/](react|react-dom|scheduler|react-router|react-router-dom)([\\/]|$)/,
              priority: 30,
            },
            {
              name: "supabase-vendor",
              test: /node_modules[\\/]@supabase[\\/]/,
              priority: 20,
            },
            {
              name: "icons-vendor",
              test: /node_modules[\\/]lucide-react[\\/]/,
              priority: 15,
            },
          ],
        },
      },
    },
  },
  };
});
