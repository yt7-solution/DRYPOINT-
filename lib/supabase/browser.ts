import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';

let browserClient: SupabaseClient | null = null;

function isConfiguredValue(value?: string | null): value is string {
  return Boolean(
    value && value.trim().length > 0 && !value.trim().startsWith('PASTE_')
  );
}

export function isSupabaseBrowserConfigured(): boolean {
  return (
    isConfiguredValue(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    isConfiguredValue(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  );
}

export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (typeof window === 'undefined') {
    return null;
  }

  if (browserClient) {
    return browserClient;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!isConfiguredValue(url) || !isConfiguredValue(anonKey)) {
    return null;
  }

  browserClient = createBrowserClient(url.trim(), anonKey.trim(), {
    auth: {
      flowType: 'pkce',
    },
  });

  return browserClient;
}
