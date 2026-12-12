import { createClient, type SupabaseClient } from '@supabase/supabase-js';

function isConfiguredValue(value?: string | null): value is string {
  return Boolean(value && value.trim().length > 0 && !value.trim().startsWith('PASTE_'));
}

export function getAnonSupabaseConfig(): {
  url: string | null;
  anonKey: string | null;
  missing: string[];
} {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? null;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? null;
  const missing: string[] = [];

  if (!isConfiguredValue(url)) {
    missing.push('NEXT_PUBLIC_SUPABASE_URL');
  }
  if (!isConfiguredValue(anonKey)) {
    missing.push('NEXT_PUBLIC_SUPABASE_ANON_KEY');
  }

  return {
    url: isConfiguredValue(url) ? url.trim() : null,
    anonKey: isConfiguredValue(anonKey) ? anonKey.trim() : null,
    missing,
  };
}

export function createSupabaseAnonClient(): SupabaseClient | null {
  const { url, anonKey, missing } = getAnonSupabaseConfig();
  if (missing.length > 0 || !url || !anonKey) {
    return null;
  }

  return createClient(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
