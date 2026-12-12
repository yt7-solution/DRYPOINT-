const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export interface DateParts {
  year: number;
  month: number; // 1..12
  day: number; // 1..31
}

export interface DayOption {
  date: string; // YYYY-MM-DD
  weekdayShort: string;
  monthShort: string;
  dayNum: string;
  label: string;
}

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function getDaysInMonth(year: number, month: number): number {
  switch (month) {
    case 2:
      return isLeapYear(year) ? 29 : 28;
    case 4:
    case 6:
    case 9:
    case 11:
      return 30;
    default:
      return 31;
  }
}

export function parseDateString(dateStr: string): DateParts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12) return null;
  const maxDay = getDaysInMonth(year, month);
  if (day < 1 || day > maxDay) return null;

  return { year, month, day };
}

export function isValidDateString(dateStr: string): boolean {
  return parseDateString(dateStr) !== null;
}

export function formatDateParts(parts: DateParts): string {
  const y = String(parts.year).padStart(4, '0');
  const m = String(parts.month).padStart(2, '0');
  const d = String(parts.day).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Sakamoto's algorithm: returns 0 (Sunday) .. 6 (Saturday) for a YYYY-MM-DD calendar date.
 */
export function getDayOfWeek(dateStr: string): number {
  const parts = parseDateString(dateStr);
  if (!parts) return 0;

  let y = parts.year;
  const m = parts.month;
  const d = parts.day;
  const t = [0, 3, 2, 5, 0, 3, 5, 1, 4, 6, 2, 4];
  if (m < 3) y -= 1;
  return (y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) + t[m - 1] + d) % 7;
}

export function addDaysToDateString(dateStr: string, daysToAdd: number): string {
  const parts = parseDateString(dateStr);
  if (!parts) return dateStr;

  let { year, month, day } = parts;
  let remaining = Math.trunc(daysToAdd);

  while (remaining > 0) {
    const dim = getDaysInMonth(year, month);
    if (day + remaining <= dim) {
      day += remaining;
      remaining = 0;
    } else {
      remaining -= dim - day + 1;
      day = 1;
      month += 1;
      if (month > 12) {
        month = 1;
        year += 1;
      }
    }
  }

  while (remaining < 0) {
    if (day + remaining >= 1) {
      day += remaining;
      remaining = 0;
    } else {
      remaining += day;
      month -= 1;
      if (month < 1) {
        month = 12;
        year -= 1;
      }
      day = getDaysInMonth(year, month);
    }
  }

  return formatDateParts({ year, month, day });
}

function toEpochDayCount(dateStr: string): number {
  const parts = parseDateString(dateStr);
  if (!parts) return 0;
  let y = parts.year;
  const m = parts.month;
  const d = parts.day;
  y -= m <= 2 ? 1 : 0;
  const era = Math.floor((y >= 0 ? y : y - 399) / 400);
  const yoe = y - era * 400;
  const doy = Math.floor((153 * (m + (m > 2 ? -3 : 9)) + 2) / 5) + d - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  return era * 146097 + doe - 719468;
}

export function diffDays(targetDateStr: string, baseDateStr: string): number {
  return toEpochDayCount(targetDateStr) - toEpochDayCount(baseDateStr);
}

/**
 * Returns the current date ('YYYY-MM-DD') and minutes since midnight in the given IANA time zone.
 */
export function getNowInTimeZone(timeZone: string): {
  dateStr: string;
  minutesSinceMidnight: number;
} {
  const safeTz = (() => {
    try {
      new Intl.DateTimeFormat('en-US', { timeZone }).format(new Date());
      return timeZone;
    } catch {
      return 'America/Chicago';
    }
  })();

  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: safeTz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });

  const parts = formatter.formatToParts(new Date());
  const lookup: Record<string, string> = {};
  for (const part of parts) {
    if (part.type !== 'literal') {
      lookup[part.type] = part.value;
    }
  }

  const year = Number(lookup.year);
  const month = Number(lookup.month);
  const day = Number(lookup.day);
  let hour = Number(lookup.hour);
  if (hour === 24) hour = 0;
  const minute = Number(lookup.minute);

  return {
    dateStr: formatDateParts({ year, month, day }),
    minutesSinceMidnight: hour * 60 + minute,
  };
}

export function buildUpcomingDayOptions(
  startDateStr: string,
  count: number
): DayOption[] {
  const list: DayOption[] = [];
  for (let i = 0; i < count; i++) {
    const date = addDaysToDateString(startDateStr, i);
    const parts = parseDateString(date);
    if (!parts) continue;
    const dow = getDayOfWeek(date);
    const weekdayShort = WEEKDAY_SHORT[dow];
    const monthShort = MONTH_SHORT[parts.month - 1];
    const dayNum = String(parts.day);
    list.push({
      date,
      weekdayShort,
      monthShort,
      dayNum,
      label: `${weekdayShort}, ${monthShort} ${dayNum}`,
    });
  }
  return list;
}

export function parseTimeToMinutes(timeStr: string): number | null {
  const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(timeStr.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
  return hours * 60 + minutes;
}

export function formatMinutesToStoredTime(totalMinutes: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.round(totalMinutes)));
  const hh = String(Math.floor(clamped / 60)).padStart(2, '0');
  const mm = String(clamped % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}
