// Compatibility entry point for saved Vercel overrides running in apps/web.
import { checkRelease } from "../../../scripts/release-config.mjs";
checkRelease(process.argv.includes("--required") ? {...process.env,COMMERCIAL_RELEASE:"true"} : process.env);
