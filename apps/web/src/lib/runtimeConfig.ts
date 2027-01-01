/**
 * Public browser configuration shared by the Vite build and the later Next.js mount.
 * Only publishable Supabase values and a public lab portal URL belong here.
 */
const viteEnv = import.meta.env;
const nextEnv = typeof process === "undefined" ? {} : process.env;

function publicPage(value?:string){
  if(!value)return "";
  try{
    const url=new URL(value);
    return url.protocol==="https:" && !url.username && !url.password && !url.search ? url.href : "";
  }catch{return ""}
}

export const runtimeConfig = {
  cyroEnabled:(viteEnv?.VITE_CYRO_ENABLED ?? nextEnv.NEXT_PUBLIC_CYRO_ENABLED)==="true",
  supportUrl:publicPage(viteEnv?.VITE_SUPPORT_URL || nextEnv.NEXT_PUBLIC_SUPPORT_URL),
  privacyUrl:publicPage(viteEnv?.VITE_PRIVACY_URL || nextEnv.NEXT_PUBLIC_PRIVACY_URL),
  termsUrl:publicPage(viteEnv?.VITE_TERMS_URL || nextEnv.NEXT_PUBLIC_TERMS_URL),
  supabaseUrl: viteEnv?.VITE_SUPABASE_URL?.trim() || nextEnv.NEXT_PUBLIC_SUPABASE_URL?.trim() || "",
  supabaseAnonKey: viteEnv?.VITE_SUPABASE_ANON_KEY?.trim() || nextEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || "",
  labPortalUrl: viteEnv?.VITE_CYBERBREACH_LAB_PORTAL_URL?.trim() || nextEnv.NEXT_PUBLIC_CYBERBREACH_LAB_PORTAL_URL?.trim() || ""
};
