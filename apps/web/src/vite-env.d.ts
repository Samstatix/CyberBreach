interface ImportMetaEnv {
  readonly VITE_CYRO_ENABLED?: string;
  readonly VITE_SUPPORT_URL?: string;
  readonly VITE_PRIVACY_URL?: string;
  readonly VITE_TERMS_URL?: string;
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
  readonly VITE_CYBERBREACH_LAB_PORTAL_URL?: string;
}
interface ImportMeta { readonly env: ImportMetaEnv; }
