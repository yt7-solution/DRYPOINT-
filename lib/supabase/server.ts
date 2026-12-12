import { createClient, type SupabaseClient } from '@supabase/supabase-js';

function isConfiguredValue(value?: string | null): value is string {
  return Boolean(value && value.trim().length > 0 && !value.trim().startsWith('PASTE_'));
}

export function createSupabaseServerClient(): {
  client: SupabaseClient | null;
  missing: string[];
} {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const missing: string[] = [];

  if (!isConfiguredValue(url)) {
    missing.push('NEXT_PUBLIC_SUPABASE_URL');
  }
  if (!isConfiguredValue(serviceRoleKey)) {
    missing.push('SUPABASE_SERVICE_ROLE_KEY');
  }

  if (missing.length > 0 || !url || !serviceRoleKey) {
    console.error('Missing required Supabase configuration:', missing.join(', '));
    return { client: null, missing };
  }

  return {
    client: createClient(url.trim(), serviceRoleKey.trim(), {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    }),
    missing: [],
  };
}
