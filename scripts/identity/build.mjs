import { build } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

// This fixture is compiled separately. No test identity controls enter the deployable bundle.
process.env.VITE_CYRO_ENABLED="true";
await build({
  root:resolve("scripts/identity"),
  configFile:false,
  plugins:[react()],
  resolve:{alias:{"../../lib/supabase":resolve("scripts/identity/client.js")}},
  build:{outDir:resolve("scripts/identity/dist")}
});
