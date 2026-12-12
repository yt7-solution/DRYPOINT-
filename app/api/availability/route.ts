import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { availabilityQuerySchema } from '@/lib/validation/forms';
import { computeServerAvailability } from '@/lib/availability';

export async function GET(req: NextRequest) {
  const { client: supabase } = createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ code: 'not_configured' }, { status: 500 });
  }

  const { searchParams } = req.nextUrl;
  const parsed = availabilityQuerySchema.safeParse({
    date: searchParams.get('date') ?? '',
    service: searchParams.get('service') ?? '',
  });

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? 'Invalid query parameters.',
      },
      { status: 400 }
    );
  }

  const { date, service } = parsed.data;
  const result = await computeServerAvailability(supabase, date, service);

  if (result.status === 'tables_missing') {
    return NextResponse.json(
      {
        code: 'not_configured',
        message: "Online booking isn't set up yet.",
      },
      { status: 503 }
    );
  }

  if (result.status === 'service_not_found') {
    return NextResponse.json(
      { error: 'Selected service is not available for booking.' },
      { status: 404 }
    );
  }

  if (result.status !== 'ok') {
    return NextResponse.json(
      { error: "We couldn't load the available times. Please try again." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    date,
    service,
    timeZone: result.timeZone,
    inspectionMinutes: result.inspectionMinutes,
    slots: result.slots,
  });
}
