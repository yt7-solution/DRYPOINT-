'use client';

import { useCallback, useId, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Phone,
  RefreshCw,
} from 'lucide-react';
import type { DamageServiceItem } from '@/lib/services';
import { buildUpcomingDayOptions, type DayOption } from '@/lib/dates';
import { extractPhoneDigits } from '@/lib/validation/forms';
import { formatTelHref, siteConfig } from '@/lib/site.config';
import { requestHelpContent } from '@/content/requestHelp';
import { authContent } from '@/content/auth';
import { useAuth } from '@/components/auth/AuthProvider';

interface InspectionBookingSectionProps {
  services: DamageServiceItem[];
  initialTodayStr: string;
}

type SlotsState =
  | { status: 'idle' }
  | { status: 'loading' }
  | {
      status: 'ready';
      slots: string[];
      timeZone: string;
      inspectionMinutes: number;
    }
  | { status: 'not_configured' }
  | { status: 'error' };

interface BookingFormValues {
  service: string;
  date: string;
  time: string;
  full_name: string;
  phone: string;
  email: string;
  address: string;
  notes: string;
  website: string; // honeypot
}

type BookingErrors = Partial<Record<keyof BookingFormValues | 'form', string>>;

export function InspectionBookingSection({
  services,
  initialTodayStr,
}: InspectionBookingSectionProps) {
  const searchParams = useSearchParams();
  const baseId = useId();
  const typeParam = searchParams.get('type') ?? '';
  const initialServiceSlug =
    services.find((s) => s.slug === typeParam)?.slug ??
    services[0]?.slug ??
    '';

  const dayOptions: DayOption[] = buildUpcomingDayOptions(initialTodayStr, 14);

  const { user, profile, openAuthDialog } = useAuth();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [values, setValues] = useState<BookingFormValues>({
    service: initialServiceSlug,
    date: initialTodayStr,
    time: '',
    full_name: '',
    phone: '',
    email: '',
    address: '',
    notes: '',
    website: '',
  });
  const [touched, setTouched] = useState<
    Partial<Record<keyof BookingFormValues, boolean>>
  >({});
  const [errors, setErrors] = useState<BookingErrors>({});
  const [slotsState, setSlotsState] = useState<SlotsState>({ status: 'idle' });
  const [slotNotice, setSlotNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState('');
  const [trackPromptDismissed, setTrackPromptDismissed] = useState(false);

  const [serviceTouched, setServiceTouched] = useState(false);

  const effectiveService = serviceTouched
    ? values.service
    : (services.find((s) => s.slug === typeParam)?.slug ?? values.service);

  const userMetaFullName =
    typeof user?.user_metadata?.full_name === 'string'
      ? user.user_metadata.full_name
      : '';

  const resolvedFullName = touched.full_name
    ? values.full_name
    : values.full_name || profile?.full_name || userMetaFullName || '';
  const resolvedPhone = touched.phone
    ? values.phone
    : values.phone || profile?.phone || '';
  const resolvedEmail = touched.email
    ? values.email
    : values.email || user?.email || '';
  const resolvedAddress = touched.address
    ? values.address
    : values.address || profile?.address || '';

  const fieldRefs = useRef<
    Partial<Record<keyof BookingFormValues, HTMLElement | null>>
  >({});
  const requestSeqRef = useRef(0);

  const loadAvailability = useCallback(
    async (dateStr: string, serviceSlug: string) => {
      if (!dateStr || !serviceSlug) return;
      const reqId = ++requestSeqRef.current;
      setSlotsState({ status: 'loading' });

      try {
        const res = await fetch(
          `/api/availability?date=${encodeURIComponent(
            dateStr
          )}&service=${encodeURIComponent(serviceSlug)}`,
          { cache: 'no-store' }
        );
        const payload = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          code?: string;
          slots?: string[];
          timeZone?: string;
          inspectionMinutes?: number;
        };

        if (reqId !== requestSeqRef.current) return;

        if (
          res.status === 503 ||
          payload.code === 'not_configured' ||
          (res.status === 500 && payload.code === 'not_configured')
        ) {
          setSlotsState({ status: 'not_configured' });
          return;
        }

        if (!res.ok || !Array.isArray(payload.slots)) {
          setSlotsState({ status: 'error' });
          return;
        }

        setSlotsState({
          status: 'ready',
          slots: payload.slots,
          timeZone: payload.timeZone ?? 'America/Chicago',
          inspectionMinutes: payload.inspectionMinutes ?? 45,
        });
      } catch {
        if (reqId !== requestSeqRef.current) return;
        setSlotsState({ status: 'error' });
      }
    },
    []
  );

  const setField = <K extends keyof BookingFormValues>(
    key: K,
    val: BookingFormValues[K]
  ) => {
    setTouched((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
    setValues((prev) => ({ ...prev, [key]: val }));
    setErrors((prev) => {
      if (!prev[key] && !prev.form) return prev;
      const copy = { ...prev };
      delete copy[key];
      delete copy.form;
      return copy;
    });
  };

  const focusFirstError = (
    nextErrors: BookingErrors,
    orderedKeys: Array<keyof BookingFormValues>
  ) => {
    for (const key of orderedKeys) {
      if (nextErrors[key]) {
        const target = fieldRefs.current[key];
        if (target && typeof target.focus === 'function') {
          target.focus();
        }
        break;
      }
    }
  };

  const handleStep1Continue = () => {
    if (!effectiveService) {
      const nextErrors: BookingErrors = {
        service: 'Select the type of water damage.',
      };
      setErrors(nextErrors);
      focusFirstError(nextErrors, ['service']);
      return;
    }
    setErrors({});
    setSlotNotice(null);
    setStep(2);
    void loadAvailability(values.date, effectiveService);
  };

  const handleStep2Continue = () => {
    if (!values.time) {
      setErrors({ time: 'Select an available inspection time.' });
      return;
    }
    setErrors({});
    setSlotNotice(null);
    setStep(3);
  };

  const validateDetails = (): BookingErrors => {
    const next: BookingErrors = {};
    if (resolvedFullName.trim().length < 2) {
      next.full_name = 'Enter your full name.';
    }
    const digits = extractPhoneDigits(resolvedPhone);
    if (resolvedPhone.trim().length === 0) {
      next.phone = 'Enter a phone number.';
    } else if (digits.length < 7 || digits.length > 15) {
      next.phone = 'Enter a valid phone number (7 to 15 digits).';
    }
    if (resolvedEmail.trim().length > 0) {
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resolvedEmail.trim());
      if (!emailOk) {
        next.email = 'Enter a valid email address.';
      }
    }
    if (resolvedAddress.trim().length < 3) {
      next.address = 'Enter the property street address.';
    }
    return next;
  };

  const handleSubmitBooking = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextErrors = validateDetails();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      focusFirstError(nextErrors, ['full_name', 'phone', 'email', 'address']);
      return;
    }

    setSubmitting(true);
    setErrors({});

    const utm: Record<string, string> = {};
    for (const key of [
      'utm_source',
      'utm_medium',
      'utm_campaign',
      'utm_term',
      'utm_content',
    ] as const) {
      const val = searchParams.get(key);
      if (val && val.trim().length > 0) {
        utm[key] = val.trim();
      }
    }

    try {
      const res = await fetch('/api/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service: effectiveService,
          date: values.date,
          time: values.time,
          full_name: resolvedFullName,
          phone: resolvedPhone,
          email: resolvedEmail,
          address: resolvedAddress,
          notes: values.notes,
          website: values.website,
          utm,
        }),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        code?: string;
        error?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!res.ok) {
        if (payload.code === 'not_configured') {
          setSlotsState({ status: 'not_configured' });
          setStep(2);
          return;
        }

        if (res.status === 409 || payload.code === 'slot_taken') {
          // Keep user's entered form details, return to Step 2, show message, and refresh slots
          setValues((prev) => ({ ...prev, time: '' }));
          setSlotNotice(
            payload.error ??
              'That time was just taken. Please choose another time.'
          );
          setStep(2);
          await loadAvailability(values.date, effectiveService);
          return;
        }

        if (payload.fieldErrors) {
          const mapped: BookingErrors = { ...payload.fieldErrors };
          setErrors(mapped);
          focusFirstError(mapped, ['full_name', 'phone', 'email', 'address']);
          return;
        }

        setErrors({
          form:
            payload.error ??
            'Unable to submit your inspection request right now. Please call 24/7.',
        });
        return;
      }

      setSubmittedEmail(resolvedEmail.trim());
      setTrackPromptDismissed(false);
      setStep(4);
    } catch {
      setErrors({
        form: 'Network error while submitting your request. Please try again or call 24/7.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const { bookingSection } = requestHelpContent;
  const selectedService = services.find((s) => s.slug === effectiveService);
  const selectedDay = dayOptions.find((d) => d.date === values.date);
  const telHref = formatTelHref(siteConfig.emergencyPhone);

  return (
    <section
      id="book"
      aria-labelledby={`${baseId}-heading`}
      className="scroll-mt-24 w-full border-t border-navy/10 bg-sky py-16 text-ink md:py-24"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-3">
            <span aria-hidden="true" className="h-[3px] w-7 shrink-0 bg-aqua" />
            <p className="text-base font-extrabold tracking-[0.12em] text-[#0C7489]">
              {bookingSection.eyebrow}
            </p>
          </div>

          <h2
            id={`${baseId}-heading`}
            className="mt-4 font-heading text-[clamp(30px,4vw,44px)] font-extrabold leading-[1.12] tracking-tight text-navy"
          >
            {bookingSection.heading}
          </h2>

          <p className="mt-4 text-[18px] leading-relaxed text-[#3F5B73]">
            {bookingSection.intro}
          </p>
        </div>

        <div className="mt-10 rounded-[20px] border border-[#D6E6F0] bg-white p-6 sm:p-8 md:p-10">
          {/* 4-Step Indicator */}
          <div
            aria-label="Inspection booking steps"
            className="mb-8 grid grid-cols-2 gap-2 sm:grid-cols-4"
          >
            {bookingSection.steps.map((item) => {
              const active = step === item.id;
              const done = step > item.id;
              return (
                <div
                  key={item.id}
                  className={`rounded-lg border px-3 py-2.5 transition-colors ${
                    active
                      ? 'border-navy bg-navy text-white'
                      : done
                        ? 'border-aqua bg-sky text-navy'
                        : 'border-[#D6E6F0] bg-white text-[#3F5B73]'
                  }`}
                >
                  <p
                    className={`text-xs font-bold tabular-nums ${
                      active ? 'text-aqua' : 'text-[#0C7489]'
                    }`}
                  >
                    Step {item.id} of 4
                  </p>
                  <p className="mt-0.5 truncate text-sm font-bold">
                    {item.label}
                  </p>
                </div>
              );
            })}
          </div>

          {/* STEP 1: Damage type */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <label
                  htmlFor={`${baseId}-service`}
                  className="block text-base font-bold text-navy"
                >
                  {bookingSection.damageTypeLabel}
                </label>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {services.map((svc) => {
                    const selected = effectiveService === svc.slug;
                    return (
                      <button
                        key={svc.slug}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          setServiceTouched(true);
                          setField('service', svc.slug);
                          setField('time', '');
                        }}
                        className={`flex min-h-[64px] flex-col items-start justify-center rounded-xl border px-4 py-3 text-left transition-colors ${
                          selected
                            ? 'border-navy bg-navy text-white'
                            : 'border-[#D6E6F0] bg-white text-navy hover:border-aqua'
                        }`}
                      >
                        <span className="font-heading text-base font-bold">
                          {svc.name}
                        </span>
                        <span
                          className={`mt-1 text-sm ${
                            selected ? 'text-aqua' : 'text-[#3F5B73]'
                          }`}
                        >
                          {bookingSection.durationNotePrefix}{' '}
                          {svc.inspection_minutes}{' '}
                          {bookingSection.durationNoteSuffix}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {errors.service && (
                  <p className="mt-2 text-sm font-semibold text-red-700">
                    {errors.service}
                  </p>
                )}
              </div>

              <div className="flex justify-end border-t border-[#D6E6F0] pt-6">
                <button
                  type="button"
                  onClick={handleStep1Continue}
                  className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-md bg-aqua px-6 text-base font-bold text-navy transition-colors hover:bg-aqua-hover sm:text-[17px]"
                >
                  <span>{bookingSection.buttons.next}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Date & Time */}
          {step === 2 && (
            <div className="space-y-7">
              {slotNotice && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-base font-semibold text-amber-950"
                >
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>{slotNotice}</span>
                </div>
              )}

              {slotsState.status === 'not_configured' ? (
                <div
                  role="status"
                  className="space-y-4 rounded-xl border border-[#D6E6F0] bg-sky/45 p-6"
                >
                  <h3 className="font-heading text-xl font-bold text-navy">
                    {bookingSection.notConfiguredTitle}
                  </h3>
                  <p className="text-base leading-relaxed text-[#3F5B73]">
                    {bookingSection.notConfiguredBody}
                  </p>
                  <div className="pt-1">
                    <a
                      href={telHref}
                      className="inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-md bg-emergency px-6 text-base font-bold text-navy transition-colors hover:bg-emergency-hover"
                    >
                      <Phone className="h-5 w-5 shrink-0" aria-hidden="true" />
                      <span>
                        {bookingSection.success.callPrefix}{' '}
                        <span className="tabular-nums">
                          {siteConfig.emergencyPhone}
                        </span>
                      </span>
                    </a>
                  </div>
                </div>
              ) : (
                <>
                  {/* Horizontal day strip on phones, clean grid on wider screens */}
                  <div>
                    <div className="flex items-center gap-2">
                      <Calendar
                        className="h-5 w-5 shrink-0 text-[#0C7489]"
                        aria-hidden="true"
                      />
                      <span className="text-base font-bold text-navy">
                        {bookingSection.dateLabel}
                      </span>
                    </div>

                    <div className="mt-3 flex gap-2.5 overflow-x-auto pb-2 sm:grid sm:grid-cols-7 sm:overflow-visible sm:pb-0">
                      {dayOptions.map((day) => {
                        const selected = values.date === day.date;
                        return (
                          <button
                            key={day.date}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => {
                              setSlotNotice(null);
                              setField('date', day.date);
                              setField('time', '');
                              void loadAvailability(day.date, effectiveService);
                            }}
                            className={`flex min-h-[64px] min-w-[78px] shrink-0 flex-col items-center justify-center rounded-xl border px-3 py-2 text-center transition-colors sm:min-w-0 ${
                              selected
                                ? 'border-navy bg-navy text-white'
                                : 'border-[#D6E6F0] bg-white text-navy hover:border-aqua'
                            }`}
                          >
                            <span
                              className={`text-xs font-bold uppercase ${
                                selected ? 'text-aqua' : 'text-[#3F5B73]'
                              }`}
                            >
                              {day.weekdayShort}
                            </span>
                            <span className="mt-0.5 font-heading text-lg font-extrabold tabular-nums">
                              {day.dayNum}
                            </span>
                            <span
                              className={`text-xs font-medium ${
                                selected ? 'text-white/85' : 'text-[#3F5B73]'
                              }`}
                            >
                              {day.monthShort}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Available Times */}
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Clock
                          className="h-5 w-5 shrink-0 text-[#0C7489]"
                          aria-hidden="true"
                        />
                        <span className="text-base font-bold text-navy">
                          {bookingSection.timeLabel}
                        </span>
                      </div>

                      {slotsState.status === 'ready' && (
                        <span className="text-sm font-medium text-[#3F5B73]">
                          {bookingSection.timezoneNotePrefix}{' '}
                          {slotsState.timeZone}
                        </span>
                      )}
                    </div>

                    {/* Loading skeletons */}
                    {slotsState.status === 'loading' && (
                      <div
                        aria-label={bookingSection.slotsLoadingLabel}
                        className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-6"
                      >
                        {Array.from({ length: 8 }).map((_, idx) => (
                          <div
                            key={idx}
                            className="h-[48px] animate-pulse rounded-lg bg-sky"
                          />
                        ))}
                      </div>
                    )}

                    {/* Error state */}
                    {slotsState.status === 'error' && (
                      <div
                        role="alert"
                        className="mt-3 flex flex-col items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-5 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <p className="text-base font-semibold text-red-900">
                          {bookingSection.slotsErrorMessage}
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            void loadAvailability(values.date, effectiveService)
                          }
                          className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-md border-2 border-navy bg-white px-4 text-sm font-bold text-navy transition-colors hover:bg-navy hover:text-white"
                        >
                          <RefreshCw className="h-4 w-4" aria-hidden="true" />
                          <span>{bookingSection.slotsTryAgainLabel}</span>
                        </button>
                      </div>
                    )}

                    {/* Empty state */}
                    {slotsState.status === 'ready' &&
                      slotsState.slots.length === 0 && (
                        <div className="mt-3 rounded-xl border border-[#D6E6F0] bg-sky/40 p-5 text-base font-medium text-ink">
                          {bookingSection.slotsEmptyMessage}
                        </div>
                      )}

                    {/* Slots wrapping grid */}
                    {slotsState.status === 'ready' &&
                      slotsState.slots.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2.5">
                          {slotsState.slots.map((slot) => {
                            const selected = values.time === slot;
                            return (
                              <button
                                key={slot}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => setField('time', slot)}
                                className={`inline-flex min-h-[48px] min-w-[96px] items-center justify-center rounded-lg border px-4 text-base font-bold tabular-nums transition-colors ${
                                  selected
                                    ? 'border-navy bg-navy text-white'
                                    : 'border-[#D6E6F0] bg-white text-navy hover:border-aqua'
                                }`}
                              >
                                {slot}
                              </button>
                            );
                          })}
                        </div>
                      )}

                    {errors.time && (
                      <p className="mt-2 text-sm font-semibold text-red-700">
                        {errors.time}
                      </p>
                    )}
                  </div>
                </>
              )}

              <div className="flex flex-col-reverse gap-3 border-t border-[#D6E6F0] pt-6 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setErrors({});
                    setStep(1);
                  }}
                  className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-md border-2 border-navy bg-transparent px-5 text-base font-bold text-navy transition-colors hover:bg-navy hover:text-white"
                >
                  <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{bookingSection.buttons.back}</span>
                </button>

                {slotsState.status === 'ready' && slotsState.slots.length > 0 && (
                  <button
                    type="button"
                    onClick={handleStep2Continue}
                    className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-md bg-aqua px-6 text-base font-bold text-navy transition-colors hover:bg-aqua-hover sm:text-[17px]"
                  >
                    <span>{bookingSection.buttons.next}</span>
                    <ArrowRight
                      className="h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* STEP 3: Contact & Property Details */}
          {step === 3 && (
            <form onSubmit={handleSubmitBooking} noValidate className="space-y-5">
              {user && (
                <p className="rounded-lg border border-aqua/40 bg-sky/55 px-4 py-2.5 text-sm font-semibold text-navy">
                  {authContent.prefill.signedInAsPrefix}{' '}
                  <span className="font-bold">{user.email}</span>
                </p>
              )}

              <div className="rounded-xl border border-[#D6E6F0] bg-sky/45 px-4 py-3 text-sm font-semibold text-navy sm:text-base">
                {selectedService?.name} &middot; {selectedDay?.label ?? values.date}{' '}
                &middot; <span className="tabular-nums">{values.time}</span>
              </div>

              {errors.form && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-base font-semibold text-red-900"
                >
                  {errors.form}
                </div>
              )}

              {/* Honeypot */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
              >
                <label htmlFor={`${baseId}-book-website`}>
                  Leave this field blank
                </label>
                <input
                  id={`${baseId}-book-website`}
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={values.website}
                  onChange={(e) => setField('website', e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor={`${baseId}-book-name`}
                    className="block text-base font-bold text-navy"
                  >
                    {bookingSection.fields.fullNameLabel}
                  </label>
                  <input
                    id={`${baseId}-book-name`}
                    ref={(el) => {
                      fieldRefs.current.full_name = el;
                    }}
                    type="text"
                    autoComplete="name"
                    placeholder={bookingSection.fields.fullNamePlaceholder}
                    value={resolvedFullName}
                    onChange={(e) => setField('full_name', e.target.value)}
                    aria-invalid={Boolean(errors.full_name)}
                    aria-describedby={
                      errors.full_name ? `${baseId}-book-name-error` : undefined
                    }
                    className="mt-2 block min-h-[52px] w-full rounded-lg border border-navy/25 bg-white px-4 text-base text-ink focus:border-aqua focus:outline-none"
                  />
                  {errors.full_name && (
                    <p
                      id={`${baseId}-book-name-error`}
                      className="mt-1.5 text-sm font-semibold text-red-700"
                    >
                      {errors.full_name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor={`${baseId}-book-phone`}
                    className="block text-base font-bold text-navy"
                  >
                    {bookingSection.fields.phoneLabel}
                  </label>
                  <input
                    id={`${baseId}-book-phone`}
                    ref={(el) => {
                      fieldRefs.current.phone = el;
                    }}
                    type="tel"
                    autoComplete="tel"
                    placeholder={bookingSection.fields.phonePlaceholder}
                    value={resolvedPhone}
                    onChange={(e) => setField('phone', e.target.value)}
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={
                      errors.phone ? `${baseId}-book-phone-error` : undefined
                    }
                    className="mt-2 block min-h-[52px] w-full rounded-lg border border-navy/25 bg-white px-4 text-base text-ink focus:border-aqua focus:outline-none"
                  />
                  {errors.phone && (
                    <p
                      id={`${baseId}-book-phone-error`}
                      className="mt-1.5 text-sm font-semibold text-red-700"
                    >
                      {errors.phone}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor={`${baseId}-book-email`}
                    className="block text-base font-bold text-navy"
                  >
                    {bookingSection.fields.emailLabel}
                  </label>
                  <input
                    id={`${baseId}-book-email`}
                    ref={(el) => {
                      fieldRefs.current.email = el;
                    }}
                    type="email"
                    autoComplete="email"
                    placeholder={bookingSection.fields.emailPlaceholder}
                    value={resolvedEmail}
                    onChange={(e) => setField('email', e.target.value)}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={
                      errors.email ? `${baseId}-book-email-error` : undefined
                    }
                    className="mt-2 block min-h-[52px] w-full rounded-lg border border-navy/25 bg-white px-4 text-base text-ink focus:border-aqua focus:outline-none"
                  />
                  {errors.email && (
                    <p
                      id={`${baseId}-book-email-error`}
                      className="mt-1.5 text-sm font-semibold text-red-700"
                    >
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor={`${baseId}-book-address`}
                    className="block text-base font-bold text-navy"
                  >
                    {bookingSection.fields.addressLabel}
                  </label>
                  <input
                    id={`${baseId}-book-address`}
                    ref={(el) => {
                      fieldRefs.current.address = el;
                    }}
                    type="text"
                    autoComplete="street-address"
                    placeholder={bookingSection.fields.addressPlaceholder}
                    value={resolvedAddress}
                    onChange={(e) => setField('address', e.target.value)}
                    aria-invalid={Boolean(errors.address)}
                    aria-describedby={
                      errors.address
                        ? `${baseId}-book-address-error`
                        : undefined
                    }
                    className="mt-2 block min-h-[52px] w-full rounded-lg border border-navy/25 bg-white px-4 text-base text-ink focus:border-aqua focus:outline-none"
                  />
                  {errors.address && (
                    <p
                      id={`${baseId}-book-address-error`}
                      className="mt-1.5 text-sm font-semibold text-red-700"
                    >
                      {errors.address}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor={`${baseId}-book-notes`}
                  className="block text-base font-bold text-navy"
                >
                  {bookingSection.fields.notesLabel}
                </label>
                <textarea
                  id={`${baseId}-book-notes`}
                  rows={3}
                  placeholder={bookingSection.fields.notesPlaceholder}
                  value={values.notes}
                  onChange={(e) => setField('notes', e.target.value)}
                  className="mt-2 block min-h-[104px] w-full rounded-lg border border-navy/25 bg-white p-4 text-base text-ink focus:border-aqua focus:outline-none"
                />
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-[#D6E6F0] pt-6 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setErrors({});
                    setStep(2);
                  }}
                  className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-md border-2 border-navy bg-transparent px-5 text-base font-bold text-navy transition-colors hover:bg-navy hover:text-white"
                >
                  <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{bookingSection.buttons.back}</span>
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[52px] items-center justify-center rounded-md bg-aqua px-7 text-base font-bold text-navy transition-colors hover:bg-aqua-hover disabled:cursor-not-allowed disabled:opacity-60 sm:text-[17px]"
                >
                  {submitting
                    ? bookingSection.buttons.submitting
                    : bookingSection.buttons.submit}
                </button>
              </div>
            </form>
          )}

          {/* STEP 4: Pending Request Received */}
          {step === 4 && (
            <div role="status" className="space-y-6 py-2">
              <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-aqua/20 text-navy">
                <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
              </div>

              <div className="space-y-2">
                <h3 className="font-heading text-2xl font-extrabold text-navy sm:text-[28px]">
                  {bookingSection.success.heading}
                </h3>
                <p className="max-w-2xl text-base leading-relaxed text-[#3F5B73] sm:text-lg">
                  {bookingSection.success.body}
                </p>
              </div>

              <dl className="grid grid-cols-1 gap-4 rounded-xl border border-[#D6E6F0] bg-sky/40 p-5 sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wide text-[#0C7489]">
                    {bookingSection.success.summaryLabels.service}
                  </dt>
                  <dd className="mt-1 text-base font-bold text-navy">
                    {selectedService?.name ?? effectiveService}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wide text-[#0C7489]">
                    {bookingSection.success.summaryLabels.date}
                  </dt>
                  <dd className="mt-1 text-base font-bold text-navy">
                    {selectedDay?.label ?? values.date} ({values.date})
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wide text-[#0C7489]">
                    {bookingSection.success.summaryLabels.time}
                  </dt>
                  <dd className="mt-1 text-base font-bold tabular-nums text-navy">
                    {values.time}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wide text-[#0C7489]">
                    {bookingSection.success.summaryLabels.address}
                  </dt>
                  <dd className="mt-1 text-base font-bold text-navy">
                    {resolvedAddress}
                  </dd>
                </div>
              </dl>

              <p className="text-base font-semibold text-navy">
                {bookingSection.success.emergencyNote}
              </p>

              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <a
                  href={telHref}
                  className="inline-flex min-h-[54px] items-center justify-center gap-2.5 rounded-md bg-emergency px-6 text-base font-bold text-navy transition-colors hover:bg-emergency-hover"
                >
                  <Phone className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>
                    {bookingSection.success.callPrefix}{' '}
                    <span className="tabular-nums">
                      {siteConfig.emergencyPhone}
                    </span>
                  </span>
                </a>

                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setField('time', '');
                    setErrors({});
                    setSlotNotice(null);
                  }}
                  className="inline-flex min-h-[54px] items-center justify-center rounded-md border-2 border-navy bg-transparent px-5 text-base font-bold text-navy transition-colors hover:bg-navy hover:text-white"
                >
                  {bookingSection.buttons.bookAnother}
                </button>
              </div>

              {!user && !trackPromptDismissed && (
                <div className="mt-4 rounded-xl border border-[#D6E6F0] bg-sky/50 p-5">
                  <h4 className="font-heading text-lg font-extrabold text-navy">
                    {authContent.trackPrompt.heading}
                  </h4>
                  <p className="mt-1 text-sm text-[#3F5B73]">
                    {authContent.trackPrompt.body}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={(e) =>
                        openAuthDialog({
                          view: 'signup',
                          email: submittedEmail || resolvedEmail,
                          triggerEl: e.currentTarget,
                        })
                      }
                      className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-aqua px-4 text-sm font-bold text-navy transition-colors hover:bg-aqua-hover"
                    >
                      {authContent.trackPrompt.createButton}
                    </button>
                    <button
                      type="button"
                      onClick={() => setTrackPromptDismissed(true)}
                      className="inline-flex min-h-[44px] items-center justify-center px-3 text-sm font-bold text-[#3F5B73] hover:text-navy"
                    >
                      {authContent.trackPrompt.dismissButton}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
