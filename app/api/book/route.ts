import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAuthServerClient } from '@/lib/supabase/auth-server';
import {
  bookingRequestSchema,
  extractPhoneDigits,
} from '@/lib/validation/forms';
import {
  computeServerAvailability,
  normalizeRequestedSlot,
} from '@/lib/availability';
import { formatMinutesToStoredTime, parseTimeToMinutes } from '@/lib/dates';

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

  if (typeof rawBody.website === 'string' && rawBody.website.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  const parsed = bookingRequestSchema.safeParse(rawBody);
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

  // Rate limit by phone_digits / email (max 3 per hour)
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
          'You have submitted several requests recently. Please call our 24/7 line directly if you need immediate assistance.',
      },
      { status: 429 }
    );
  }

  // Re-validate availability on the server before creating records
  const availability = await computeServerAvailability(
    supabase,
    data.date,
    data.service
  );

  if (availability.status === 'tables_missing') {
    return NextResponse.json(
      {
        code: 'not_configured',
        message: "Online booking isn't set up yet.",
      },
      { status: 503 }
    );
  }

  if (availability.status === 'service_not_found') {
    return NextResponse.json(
      { error: 'Selected service is not available.' },
      { status: 404 }
    );
  }

  if (availability.status !== 'ok') {
    return NextResponse.json(
      { error: "We couldn't verify available times. Please try again." },
      { status: 500 }
    );
  }

  const normalizedSlot = normalizeRequestedSlot(data.time);
  const startMinutes = parseTimeToMinutes(normalizedSlot);
  if (startMinutes === null || !availability.slots.includes(normalizedSlot)) {
    return NextResponse.json(
      {
        code: 'slot_taken',
        error: 'That time was just taken. Please choose another time.',
      },
      { status: 409 }
    );
  }

  const endTime = formatMinutesToStoredTime(
    startMinutes + availability.inspectionMinutes
  );

  // Insert lead with source 'booking' and status 'new'
  const leadInsertRes = await supabase
    .from('leads')
    .insert({
      source: 'booking',
      status: 'new',
      priority: availability.serviceIsEmergency ? 'emergency' : 'normal',
      customer_user_id: customerUserId,
      full_name: data.full_name,
      email: data.email ?? null,
      phone: data.phone,
      phone_digits: phoneDigits,
      address: data.address,
      damage_type: data.service,
      message: data.notes ?? null,
      consent: true,
      details: {
        requested_date: data.date,
        requested_time: normalizedSlot,
        end_time: endTime,
        time_zone: availability.timeZone,
        utm: data.utm ?? {},
      },
    })
    .select('id')
    .single();

  if (leadInsertRes.error || !leadInsertRes.data) {
    return NextResponse.json(
      {
        error:
          'Unable to submit your inspection request right now. Please call us 24/7.',
      },
      { status: 500 }
    );
  }

  const leadId = leadInsertRes.data.id;

  // Insert pending appointment linked to lead_id
  const appointmentPayload: Record<string, unknown> = {
    lead_id: leadId,
    customer_user_id: customerUserId,
    service_slug: data.service,
    appointment_date: data.date,
    start_time: normalizedSlot,
    end_time: endTime,
    status: 'pending',
    notes: data.notes ?? null,
  };

  if (
    availability.serviceId !== undefined &&
    availability.serviceId !== null
  ) {
    appointmentPayload.service_id = availability.serviceId;
  }

  const apptInsertRes = await supabase
    .from('appointments')
    .insert(appointmentPayload)
    .select('id')
    .single();

  if (apptInsertRes.error) {
    // Clean up orphan lead if appointment insertion failed
    await supabase.from('leads').delete().eq('id', leadId);

    if (apptInsertRes.error.code === '23P01') {
      return NextResponse.json(
        {
          code: 'slot_taken',
          error: 'That time was just taken. Please choose another time.',
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        error:
          'Unable to submit your inspection request right now. Please call us 24/7.',
      },
      { status: 500 }
    );
  }

  await supabase.from('activities').insert({
    lead_id: leadId,
    type: 'system',
    body: 'Inspection booking requested from the website',
  });

  return NextResponse.json({ ok: true });
}
