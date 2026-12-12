import { homeContent } from '@/content/home';
import { createSupabaseAnonClient } from '@/lib/supabase/anon';

export interface DamageServiceItem {
  slug: string;
  name: string;
  description: string;
  is_emergency: boolean;
  inspection_minutes: number;
  inspection_capacity: number;
  sort_order: number;
}

const FALLBACK_SERVICES: DamageServiceItem[] =
  homeContent.damageRing.fallbackServices.map((item) => ({
    ...item,
    inspection_capacity: 1,
  }));

function isValidRow(row: unknown): row is Partial<DamageServiceItem> {
  return (
    typeof row === 'object' &&
    row !== null &&
    typeof (row as { slug?: unknown }).slug === 'string' &&
    typeof (row as { name?: unknown }).name === 'string'
  );
}

/**
 * Loads active rows from the Supabase "services" table on the server using the anon key.
 * Falls back to the local 8-item list whenever env vars are absent or the query fails.
 */
export async function getActiveDamageServices(): Promise<DamageServiceItem[]> {
  const supabase = createSupabaseAnonClient();
  if (!supabase) {
    return FALLBACK_SERVICES;
  }

  try {
    const columns =
      'slug, name, description, is_emergency, inspection_minutes, inspection_capacity, sort_order';

    let result = await supabase
      .from('services')
      .select(columns)
      .eq('is_active', true)
      .order('sort_order', { ascending: true });

    if (result.error) {
      result = await supabase
        .from('services')
        .select(columns)
        .eq('active', true)
        .order('sort_order', { ascending: true });
    }

    if (result.error || !Array.isArray(result.data) || result.data.length === 0) {
      return FALLBACK_SERVICES;
    }

    const mapped: DamageServiceItem[] = result.data
      .filter(isValidRow)
      .map((row, idx) => ({
        slug: row.slug!,
        name: row.name!,
        description:
          typeof row.description === 'string' && row.description.trim().length > 0
            ? row.description.trim()
            : FALLBACK_SERVICES.find((f) => f.slug === row.slug)?.description ??
              'Emergency extraction, structural drying and insurer-ready documentation.',
        is_emergency: Boolean(row.is_emergency),
        inspection_minutes:
          typeof row.inspection_minutes === 'number' &&
          Number.isFinite(row.inspection_minutes) &&
          row.inspection_minutes > 0
            ? Math.round(row.inspection_minutes)
            : 45,
        inspection_capacity:
          typeof row.inspection_capacity === 'number' &&
          Number.isFinite(row.inspection_capacity) &&
          row.inspection_capacity > 0
            ? Math.round(row.inspection_capacity)
            : 1,
        sort_order:
          typeof row.sort_order === 'number' && Number.isFinite(row.sort_order)
            ? row.sort_order
            : idx + 1,
      }));

    return mapped.length > 0 ? mapped : FALLBACK_SERVICES;
  } catch {
    return FALLBACK_SERVICES;
  }
}
