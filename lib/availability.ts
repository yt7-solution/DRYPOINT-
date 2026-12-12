import type { SupabaseClient } from '@supabase/supabase-js';
import {
  diffDays,
  formatMinutesToStoredTime,
  getDayOfWeek,
  getNowInTimeZone,
  isValidDateString,
  parseTimeToMinutes,
} from '@/lib/dates';

export interface AvailabilityResult {
  status: 'ok' | 'tables_missing' | 'service_not_found' | 'error';
  timeZone: string;
  inspectionMinutes: number;
  inspectionCapacity: number;
  serviceId?: string | number | null;
  serviceSlug?: string;
  serviceIsEmergency?: boolean;
  slots: string[];
}

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  if (error.code === '42P01' || error.code === 'PGRST205') return true;
  const msg = (error.message ?? '').toLowerCase();
  return msg.includes('does not exist') || msg.includes('could not find the table');
}

function normalizeTimeKey(timeStr: string): string {
  const mins = parseTimeToMinutes(timeStr);
  if (mins === null) return timeStr.trim();
  return formatMinutesToStoredTime(mins);
}

export async function computeServerAvailability(
  supabase: SupabaseClient,
  dateStr: string,
  serviceSlug: string
): Promise<AvailabilityResult> {
  if (!isValidDateString(dateStr)) {
    return {
      status: 'error',
      timeZone: 'America/Chicago',
      inspectionMinutes: 45,
      inspectionCapacity: 1,
      slots: [],
    };
  }

  // 1. Load company_settings
  const settingsRes = await supabase
    .from('company_settings')
    .select('*')
    .limit(1)
    .maybeSingle();

  if (settingsRes.error) {
    if (isMissingTableError(settingsRes.error)) {
      return {
        status: 'tables_missing',
        timeZone: 'America/Chicago',
        inspectionMinutes: 45,
        inspectionCapacity: 1,
        slots: [],
      };
    }
    return {
      status: 'error',
      timeZone: 'America/Chicago',
      inspectionMinutes: 45,
      inspectionCapacity: 1,
      slots: [],
    };
  }

  const settings = (settingsRes.data ?? {}) as Record<string, unknown>;
  const timeZone =
    typeof settings.time_zone === 'string' && settings.time_zone.trim().length > 0
      ? settings.time_zone.trim()
      : 'America/Chicago';

  const slotIntervalMinutes =
    typeof settings.slot_interval_minutes === 'number' &&
    settings.slot_interval_minutes > 0
      ? Math.round(settings.slot_interval_minutes)
      : 30;

  const bookingNoticeHours =
    typeof settings.booking_notice_hours === 'number' &&
    settings.booking_notice_hours >= 0
      ? settings.booking_notice_hours
      : 2;

  // 2. Load selected service
  const serviceRes = await supabase
    .from('services')
    .select('*')
    .eq('slug', serviceSlug)
    .maybeSingle();

  if (serviceRes.error) {
    if (isMissingTableError(serviceRes.error)) {
      return {
        status: 'tables_missing',
        timeZone,
        inspectionMinutes: 45,
        inspectionCapacity: 1,
        slots: [],
      };
    }
    return {
      status: 'error',
      timeZone,
      inspectionMinutes: 45,
      inspectionCapacity: 1,
      slots: [],
    };
  }

  if (!serviceRes.data || serviceRes.data.is_active === false) {
    return {
      status: 'service_not_found',
      timeZone,
      inspectionMinutes: 45,
      inspectionCapacity: 1,
      slots: [],
    };
  }

  const serviceRow = serviceRes.data as Record<string, unknown>;
  const inspectionMinutes =
    typeof serviceRow.inspection_minutes === 'number' &&
    serviceRow.inspection_minutes > 0
      ? Math.round(serviceRow.inspection_minutes)
      : 45;
  const inspectionCapacity =
    typeof serviceRow.inspection_capacity === 'number' &&
    serviceRow.inspection_capacity > 0
      ? Math.round(serviceRow.inspection_capacity)
      : 1;
  const serviceIsEmergency = Boolean(serviceRow.is_emergency);
  const serviceId =
    typeof serviceRow.id === 'string' || typeof serviceRow.id === 'number'
      ? serviceRow.id
      : null;

  // Reject past dates immediately in company time zone
  const now = getNowInTimeZone(timeZone);
  const dayDifference = diffDays(dateStr, now.dateStr);
  if (dayDifference < 0) {
    return {
      status: 'ok',
      timeZone,
      inspectionMinutes,
      inspectionCapacity,
      serviceId,
      serviceSlug,
      serviceIsEmergency,
      slots: [],
    };
  }

  // 3. Load business_hours
  const hoursRes = await supabase.from('business_hours').select('*');
  if (hoursRes.error) {
    return {
      status: isMissingTableError(hoursRes.error) ? 'tables_missing' : 'error',
      timeZone,
      inspectionMinutes,
      inspectionCapacity,
      slots: [],
    };
  }

  const weekday = getDayOfWeek(dateStr);
  const dayHoursRows = ((hoursRes.data ?? []) as Record<string, unknown>[]).filter(
    (row) => {
      const dow =
        typeof row.day_of_week === 'number'
          ? row.day_of_week
          : typeof row.weekday === 'number'
            ? row.weekday
            : null;
      return dow === weekday;
    }
  );

  if (dayHoursRows.length === 0) {
    return {
      status: 'ok',
      timeZone,
      inspectionMinutes,
      inspectionCapacity,
      serviceId,
      serviceSlug,
      serviceIsEmergency,
      slots: [],
    };
  }

  // 4. Load blocked_dates
  const blockedRes = await supabase.from('blocked_dates').select('*');
  if (blockedRes.error) {
    return {
      status: isMissingTableError(blockedRes.error) ? 'tables_missing' : 'error',
      timeZone,
      inspectionMinutes,
      inspectionCapacity,
      slots: [],
    };
  }

  const matchingBlocks = ((blockedRes.data ?? []) as Record<string, unknown>[]).filter(
    (row) => {
      const bDate =
        typeof row.blocked_date === 'string'
          ? row.blocked_date
          : typeof row.date === 'string'
            ? row.date
            : null;
      return bDate === dateStr;
    }
  );

  const partialBlockedWindows: Array<{ start: number; end: number }> = [];
  for (const block of matchingBlocks) {
    const startRaw =
      typeof block.start_time === 'string' ? parseTimeToMinutes(block.start_time) : null;
    const endRaw =
      typeof block.end_time === 'string' ? parseTimeToMinutes(block.end_time) : null;

    if (startRaw !== null && endRaw !== null && endRaw > startRaw) {
      partialBlockedWindows.push({ start: startRaw, end: endRaw });
    } else {
      // Full-day block
      return {
        status: 'ok',
        timeZone,
        inspectionMinutes,
        inspectionCapacity,
        serviceId,
        serviceSlug,
        serviceIsEmergency,
        slots: [],
      };
    }
  }

  // 5. Load active appointments on dateStr (pending or confirmed)
  const apptsRes = await supabase
    .from('appointments')
    .select('*')
    .in('status', ['pending', 'confirmed']);

  if (apptsRes.error) {
    return {
      status: isMissingTableError(apptsRes.error) ? 'tables_missing' : 'error',
      timeZone,
      inspectionMinutes,
      inspectionCapacity,
      slots: [],
    };
  }

  const activeAppointments: Array<{ start: number; end: number }> = [];
  for (const row of (apptsRes.data ?? []) as Record<string, unknown>[]) {
    const rowDate =
      typeof row.appointment_date === 'string'
        ? row.appointment_date
        : typeof row.date === 'string'
          ? row.date
          : null;
    if (rowDate !== dateStr) continue;

    const startMin =
      typeof row.start_time === 'string' ? parseTimeToMinutes(row.start_time) : null;
    if (startMin === null) continue;

    const parsedEndMin =
      typeof row.end_time === 'string' ? parseTimeToMinutes(row.end_time) : null;
    const endMin =
      parsedEndMin !== null && parsedEndMin > startMin
        ? parsedEndMin
        : startMin + inspectionMinutes;

    activeAppointments.push({ start: startMin, end: endMin });
  }

  // 6. Compute candidate slots within open business hours windows
  const earliestAllowedMinutes =
    now.minutesSinceMidnight + bookingNoticeHours * 60;
  const candidateSlotSet = new Set<number>();

  for (const bh of dayHoursRows) {
    const explicitlyClosed =
      bh.is_closed === true || bh.is_open === false || bh.closed === true;
    if (explicitlyClosed) continue;

    const openRaw =
      typeof bh.open_time === 'string'
        ? bh.open_time
        : typeof bh.start_time === 'string'
          ? bh.start_time
          : null;
    const closeRaw =
      typeof bh.close_time === 'string'
        ? bh.close_time
        : typeof bh.end_time === 'string'
          ? bh.end_time
          : null;

    if (!openRaw || !closeRaw) continue;

    const openMin = parseTimeToMinutes(openRaw);
    const closeMin = parseTimeToMinutes(closeRaw);
    if (openMin === null || closeMin === null || closeMin <= openMin) continue;

    for (
      let slotStart = openMin;
      slotStart + inspectionMinutes <= closeMin;
      slotStart += slotIntervalMinutes
    ) {
      const slotEnd = slotStart + inspectionMinutes;

      // Notice window check in company time zone
      const absoluteMinutesFromToday = dayDifference * 1440 + slotStart;
      if (absoluteMinutesFromToday < earliestAllowedMinutes) {
        continue;
      }

      // Partial blocked window overlap check
      const hitsBlock = partialBlockedWindows.some(
        (win) => win.start < slotEnd && win.end > slotStart
      );
      if (hitsBlock) continue;

      // Capacity check against active (pending or confirmed) appointments
      let overlapCount = 0;
      for (const appt of activeAppointments) {
        if (appt.start < slotEnd && appt.end > slotStart) {
          overlapCount += 1;
        }
      }

      if (overlapCount < inspectionCapacity) {
        candidateSlotSet.add(slotStart);
      }
    }
  }

  const sortedMinutes = Array.from(candidateSlotSet).sort((a, b) => a - b);
  const slots = sortedMinutes.map(formatMinutesToStoredTime);

  return {
    status: 'ok',
    timeZone,
    inspectionMinutes,
    inspectionCapacity,
    serviceId,
    serviceSlug,
    serviceIsEmergency,
    slots,
  };
}

export function normalizeRequestedSlot(timeStr: string): string {
  return normalizeTimeKey(timeStr);
}
