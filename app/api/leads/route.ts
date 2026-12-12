import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAuthServerClient } from '@/lib/supabase/auth-server';
import {
  extractPhoneDigits,
  leadRequestSchema,
} from '@/lib/validation/forms';
import { homeContent } from '@/content/home';

function mapTriState(value: 'yes' | 'no' | 'not_sure'): boolean | null {
  if (value === 'yes') return true;
  if (value === 'no') return false;
  return null;
}

export async function POST(req: NextRequest) {
  const { client: supabase } = createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ code: 'not_configured' }, { status: 500 });
  }

  const rawBody = (await req.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;

  if (!rawBody || typeof rawBody !== 'object') {
    return NextResponse.json(
      { error: 'Invalid request payload.' },
      { status: 400 }
    );
  }

  // Silently accept honeypot submissions without saving anything
  if (typeof rawBody.website === 'string' && rawBody.website.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  const parsed = leadRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return NextResponse.json(
      {
        error: 'Please check the highlighted fields.',
        fieldErrors,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  if (data.website && data.website.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  let customerUserId: string | null = null;
  try {
    const authClient = await createSupabaseAuthServerClient();
    if (authClient) {
      const {
        data: { user },
      } = await authClient.auth.getUser();
      if (user?.id) {
        customerUserId = user.id;
      }
    }
  } catch {
    customerUserId = null;
  }

  const phoneDigits = extractPhoneDigits(data.phone);
  const oneHourAgoIso = new Date(Date.now() - 60 * 60 * 1000).toISOString();

  // Database rate limit: block >= 3 leads in the last hour by phone_digits or email
  const phoneCountRes = await supabase
    .from('leads')
    .select('id', { count: 'exact', head: true })
    .eq('phone_digits', phoneDigits)
    .gte('created_at', oneHourAgoIso);

  if (phoneCountRes.error) {
    return NextResponse.json({ code: 'not_configured' }, { status: 500 });
  }

  let emailCount = 0;
  if (data.email) {
    const emailCountRes = await supabase
      .from('leads')
      .select('id', { count: 'exact', head: true })
      .eq('email', data.email)
      .gte('created_at', oneHourAgoIso);

    if (emailCountRes.error) {
      return NextResponse.json({ code: 'not_configured' }, { status: 500 });
    }
    emailCount = emailCountRes.count ?? 0;
  }

  if ((phoneCountRes.count ?? 0) >= 3 || emailCount >= 3) {
    return NextResponse.json(
      {
        error:
          'You have submitted several requests recently. If water is still flowing, please call our 24/7 phone line directly.',
      },
      { status: 429 }
    );
  }

  // Resolve whether selected service is marked emergency
  let serviceIsEmergency =
    homeContent.damageRing.fallbackServices.find(
      (s) => s.slug === data.damage_type
    )?.is_emergency ?? false;

  const serviceLookup = await supabase
    .from('services')
    .select('is_emergency')
    .eq('slug', data.damage_type)
    .maybeSingle();

  if (!serviceLookup.error && serviceLookup.data) {
    serviceIsEmergency = Boolean(serviceLookup.data.is_emergency);
  }

  const isActiveLeakBool = mapTriState(data.is_active_leak);
  const insuranceClaimBool = mapTriState(data.insurance_claim);
  const priority =
    isActiveLeakBool === true || serviceIsEmergency ? 'emergency' : 'normal';

  const insertLeadRes = await supabase
    .from('leads')
    .insert({
      source: 'website_form',
      status: 'new',
      priority,
      customer_user_id: customerUserId,
      full_name: data.full_name,
      email: data.email ?? null,
      phone: data.phone,
      phone_digits: phoneDigits,
      address: data.address,
      city: data.city,
      country: data.country,
      property_type: data.property_type,
      damage_type: data.damage_type,
      is_active_leak: isActiveLeakBool,
      insurance_claim: insuranceClaimBool,
      insurance_company: data.insurance_company ?? null,
      message: data.message ?? null,
      consent: true,
      details: {
        postal_code: data.postal_code,
        preferred_contact: data.preferred_contact,
        is_active_leak_choice: data.is_active_leak,
        insurance_claim_choice: data.insurance_claim,
        utm: data.utm ?? {},
      },
    })
    .select('id')
    .single();

  if (insertLeadRes.error || !insertLeadRes.data) {
    return NextResponse.json(
      { error: 'Unable to save your request right now. Please call us 24/7.' },
      { status: 500 }
    );
  }

  await supabase.from('activities').insert({
    lead_id: insertLeadRes.data.id,
    type: 'system',
    body: 'Lead created from the website form',
  });

  return NextResponse.json({ ok: true });
}
