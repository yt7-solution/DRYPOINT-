import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';

function isConfiguredValue(value?: string | null): value is string {
  return Boolean(
    value && value.trim().length > 0 && !value.trim().startsWith('PASTE_')
  );
}

export async function createSupabaseAuthServerClient(): Promise<SupabaseClient | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!isConfiguredValue(url) || !isConfiguredValue(anonKey)) {
    return null;
  }

  const cookieStore = await cookies();

  return createServerClient(url.trim(), anonKey.trim(), {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Ignore cookie writes when invoked inside read-only Server Component renders.
        }
      },
    },
  });
}
