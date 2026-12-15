export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  return Boolean(url && anonKey && url.startsWith("https://"));
}

export function isServiceRoleConfigured(): boolean {
  return Boolean(isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY?.trim());
}

export function isResendConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

export function isAiConfigured(): boolean {
  return Boolean(process.env.OPENAI_API_KEY?.trim());
}

export function getIntegrationStatus() {
  return {
    supabase: isSupabaseConfigured(),
    supabaseServiceRole: isServiceRoleConfigured(),
    resend: isResendConfigured(),
    aiAssistant: isAiConfigured(),
    analytics: Boolean(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN?.trim()),
    mode: isSupabaseConfigured() ? ("supabase" as const) : ("local_store" as const),
  };
}
