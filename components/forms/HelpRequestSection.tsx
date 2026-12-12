'use client';

import { useId, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  MessageCircle,
  Phone,
  ShieldAlert,
} from 'lucide-react';
import type { DamageServiceItem } from '@/lib/services';
import { extractPhoneDigits } from '@/lib/validation/forms';
import {
  formatTelHref,
  formatWhatsAppHref,
  siteConfig,
} from '@/lib/site.config';
import { requestHelpContent } from '@/content/requestHelp';
import { authContent } from '@/content/auth';
import { useAuth } from '@/components/auth/AuthProvider';

interface HelpRequestSectionProps {
  services: DamageServiceItem[];
  sectionId?: string;
  background?: 'white' | 'sky';
  showBookingShortcut?: boolean;
}

type TriState = 'yes' | 'no' | 'not_sure';
type PropertyType = 'home' | 'business' | 'not_sure';
type PreferredContact = 'call' | 'whatsapp' | 'email';

interface FormValues {
  damage_type: string;
  is_active_leak: TriState | '';
  property_type: PropertyType | '';
  address: string;
  city: string;
  postal_code: string;
  country: string;
  full_name: string;
  phone: string;
  email: string;
  preferred_contact: PreferredContact;
  insurance_claim: TriState | '';
  insurance_company: string;
  message: string;
  consent: boolean;
  website: string; // honeypot
}

type FieldErrors = Partial<Record<keyof FormValues | 'form', string>>;

const STEP_1_FIELDS: Array<keyof FormValues> = [
  'damage_type',
  'is_active_leak',
  'property_type',
];
const STEP_2_FIELDS: Array<keyof FormValues> = [
  'address',
  'city',
  'postal_code',
  'country',
];
const STEP_3_FIELDS: Array<keyof FormValues> = [
  'full_name',
  'phone',
  'email',
  'preferred_contact',
  'insurance_claim',
  'consent',
];

export function HelpRequestSection({
  services,
  sectionId = 'contact',
  background = 'white',
  showBookingShortcut = true,
}: HelpRequestSectionProps) {
  const searchParams = useSearchParams();
  const baseId = useId();
  const typeParam = searchParams.get('type') ?? '';

  const matchedSlug = services.some((s) => s.slug === typeParam)
    ? typeParam
    : '';

  const { user, profile, openAuthDialog } = useAuth();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [values, setValues] = useState<FormValues>({
    damage_type: matchedSlug,
    is_active_leak: '',
    property_type: '',
    address: '',
    city: '',
    postal_code: '',
    country: 'United States',
    full_name: '',
    phone: '',
    email: '',
    preferred_contact: 'call',
    insurance_claim: '',
    insurance_company: '',
    message: '',
    consent: false,
    website: '',
  });
  const [touched, setTouched] = useState<Partial<Record<keyof FormValues, boolean>>>({});
  const [damageTypeTouched, setDamageTypeTouched] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState('');
  const [trackPromptDismissed, setTrackPromptDismissed] = useState(false);

  const fieldRefs = useRef<
    Partial<Record<keyof FormValues, HTMLElement | null>>
  >({});

  const effectiveDamageType = damageTypeTouched
    ? values.damage_type
    : values.damage_type || matchedSlug;

  const userMetaFullName =
    typeof user?.user_metadata?.full_name === 'string'
      ? user.user_metadata.full_name
      : '';

  const resolvedAddress = touched.address
    ? values.address
    : values.address || profile?.address || '';
  const resolvedCity = touched.city
    ? values.city
    : values.city || profile?.city || '';
  const resolvedPostal = touched.postal_code
    ? values.postal_code
    : values.postal_code || profile?.postal_code || '';
  const resolvedCountry = touched.country
    ? values.country
    : profile?.country || values.country;
  const resolvedFullName = touched.full_name
    ? values.full_name
    : values.full_name || profile?.full_name || userMetaFullName || '';
  const resolvedPhone = touched.phone
    ? values.phone
    : values.phone || profile?.phone || '';
  const resolvedEmail = touched.email
    ? values.email
    : values.email || user?.email || '';

  const focusFirstError = (
    nextErrors: FieldErrors,
    orderedKeys: Array<keyof FormValues>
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

  const setField = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    setTouched((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key] && !prev.form) return prev;
      const copy = { ...prev };
      delete copy[key];
      delete copy.form;
      return copy;
    });
  };

  const validateStep1 = (): FieldErrors => {
    const next: FieldErrors = {};
    if (!effectiveDamageType.trim()) {
      next.damage_type = 'Select the type of water damage.';
    }
    if (!values.is_active_leak) {
      next.is_active_leak = 'Tell us whether water is still flowing.';
    }
    if (!values.property_type) {
      next.property_type = 'Select the property type.';
    }
    return next;
  };

  const validateStep2 = (): FieldErrors => {
    const next: FieldErrors = {};
    if (resolvedAddress.trim().length < 3) {
      next.address = 'Enter the street address.';
    }
    if (resolvedCity.trim().length < 1) {
      next.city = 'Enter the city.';
    }
    if (resolvedPostal.trim().length < 2) {
      next.postal_code = 'Enter the ZIP or postal code.';
    }
    if (resolvedCountry.trim().length < 2) {
      next.country = 'Select or enter the country.';
    }
    return next;
  };

  const validateStep3 = (): FieldErrors => {
    const next: FieldErrors = {};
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
    if (!values.insurance_claim) {
      next.insurance_claim =
        'Select whether this involves an insurance claim.';
    }
    if (!values.consent) {
      next.consent = 'Confirm that we may contact you about this request.';
    }
    return next;
  };

  const handleNext = () => {
    if (step === 1) {
      const nextErrors = validateStep1();
      if (Object.keys(nextErrors).length > 0) {
        setErrors(nextErrors);
        focusFirstError(nextErrors, STEP_1_FIELDS);
        return;
      }
      setErrors({});
      setStep(2);
    } else if (step === 2) {
      const nextErrors = validateStep2();
      if (Object.keys(nextErrors).length > 0) {
        setErrors(nextErrors);
        focusFirstError(nextErrors, STEP_2_FIELDS);
        return;
      }
      setErrors({});
      setStep(3);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (step < 3) {
      handleNext();
      return;
    }

    const nextErrors = validateStep3();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      focusFirstError(nextErrors, STEP_3_FIELDS);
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
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          damage_type: effectiveDamageType,
          is_active_leak: values.is_active_leak,
          property_type: values.property_type,
          address: resolvedAddress,
          city: resolvedCity,
          postal_code: resolvedPostal,
          country: resolvedCountry,
          full_name: resolvedFullName,
          phone: resolvedPhone,
          email: resolvedEmail,
          preferred_contact: values.preferred_contact,
          insurance_claim: values.insurance_claim,
          insurance_company: values.insurance_company,
          message: values.message,
          consent: values.consent,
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
          setErrors({ form: requestHelpContent.helpSection.notConfiguredMessage });
        } else if (payload.fieldErrors) {
          const mappedErrors: FieldErrors = { ...payload.fieldErrors };
          setErrors(mappedErrors);
          if (STEP_1_FIELDS.some((k) => mappedErrors[k])) {
            setStep(1);
            focusFirstError(mappedErrors, STEP_1_FIELDS);
          } else if (STEP_2_FIELDS.some((k) => mappedErrors[k])) {
            setStep(2);
            focusFirstError(mappedErrors, STEP_2_FIELDS);
          } else {
            focusFirstError(mappedErrors, STEP_3_FIELDS);
          }
        } else {
          setErrors({
            form:
              payload.error ??
              'Unable to send your request right now. Please call our 24/7 line.',
          });
        }
        return;
      }

      setSubmittedEmail(resolvedEmail.trim());
      setTrackPromptDismissed(false);
      setSubmitted(true);
    } catch {
      setErrors({
        form: 'Network error while sending your request. Please check your connection or call 24/7.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmitted(false);
    setStep(1);
    setTouched({});
    setDamageTypeTouched(false);
    setErrors({});
    setValues((prev) => ({
      ...prev,
      damage_type: matchedSlug,
      is_active_leak: '',
      property_type: '',
      address: '',
      city: '',
      postal_code: '',
      full_name: '',
      phone: '',
      email: '',
      insurance_claim: '',
      insurance_company: '',
      message: '',
      consent: false,
      website: '',
    }));
  };

  const { helpSection } = requestHelpContent;
  const telHref = formatTelHref(siteConfig.emergencyPhone);
  const whatsappHref = formatWhatsAppHref(
    siteConfig.whatsapp,
    helpSection.emergencyCard.whatsappPrefill
  );

  const sectionBgClass = background === 'sky' ? 'bg-sky' : 'bg-white';

  return (
    <section
      id={sectionId}
      aria-labelledby={`${baseId}-heading`}
      className={`scroll-mt-20 w-full py-16 text-ink md:py-24 ${sectionBgClass}`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-3">
            <span aria-hidden="true" className="h-[3px] w-7 shrink-0 bg-aqua" />
            <p className="text-base font-extrabold tracking-[0.12em] text-[#0C7489]">
              {helpSection.eyebrow}
            </p>
          </div>

          <h2
            id={`${baseId}-heading`}
            className="mt-4 font-heading text-[clamp(30px,4vw,46px)] font-extrabold leading-[1.12] tracking-tight text-navy"
          >
            {helpSection.heading}
          </h2>

          <p className="mt-4 text-[18px] leading-relaxed text-[#3F5B73]">
            {helpSection.intro}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Emergency Card */}
          <aside className="rounded-[20px] border border-aqua/30 bg-navy p-7 text-white sm:p-8 lg:col-span-5">
            <div className="inline-flex items-center gap-2 text-sm font-bold tracking-wide text-aqua">
              <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{helpSection.emergencyCard.badge}</span>
            </div>

            <h3 className="mt-4 font-heading text-[26px] font-extrabold leading-tight text-white">
              {helpSection.emergencyCard.heading}
            </h3>

            <p className="mt-3 text-base leading-relaxed text-white/85">
              {helpSection.emergencyCard.description}
            </p>

            <div className="mt-7 space-y-3.5">
              <a
                href={telHref}
                className="inline-flex min-h-[56px] w-full items-center justify-center gap-2.5 rounded-md bg-emergency px-5 text-base font-bold text-navy whitespace-nowrap transition-colors duration-150 hover:bg-emergency-hover active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:text-[17px]"
              >
                <Phone className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>
                  {helpSection.emergencyCard.callPrefix}{' '}
                  <span className="tabular-nums">
                    {siteConfig.emergencyPhone}
                  </span>
                </span>
              </a>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-md bg-aqua px-5 text-base font-bold text-navy whitespace-nowrap transition-colors duration-150 hover:bg-aqua-hover active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:text-[17px]"
              >
                <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{helpSection.emergencyCard.whatsappLabel}</span>
              </a>
            </div>

            {showBookingShortcut && (
              <div className="mt-6 border-t border-white/15 pt-5">
                <Link
                  href={helpSection.emergencyCard.jumpToBookHref}
                  className="inline-flex min-h-[44px] items-center gap-2 text-base font-bold text-white underline decoration-aqua decoration-2 underline-offset-4 transition-colors hover:text-aqua"
                >
                  <span>{helpSection.emergencyCard.jumpToBookLabel}</span>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-aqua"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            )}
          </aside>

          {/* Right 3-Step Form */}
          <div className="rounded-[20px] border border-[#D6E6F0] bg-white p-6 sm:p-8 lg:col-span-7">
            {submitted ? (
              <div role="status" className="space-y-6 py-4">
                <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-aqua/20 text-navy">
                  <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
                </div>

                <div className="space-y-2.5">
                  <h3 className="font-heading text-2xl font-extrabold leading-snug text-navy sm:text-[28px]">
                    {helpSection.success.heading}
                  </h3>
                  <p className="inline-flex items-center gap-2 text-base font-bold text-navy">
                    <ShieldAlert
                      className="h-5 w-5 shrink-0 text-[#0C7489]"
                      aria-hidden="true"
                    />
                    <span>{helpSection.success.note}</span>
                  </p>
                </div>

                <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap">
                  <a
                    href={telHref}
                    className="inline-flex min-h-[56px] items-center justify-center gap-2.5 rounded-md bg-emergency px-6 text-base font-bold text-navy whitespace-nowrap transition-colors hover:bg-emergency-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy sm:text-[17px]"
                  >
                    <Phone className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>
                      {helpSection.success.callPrefix}{' '}
                      <span className="tabular-nums">
                        {siteConfig.emergencyPhone}
                      </span>
                    </span>
                  </a>

                  <button
                    type="button"
                    onClick={resetForm}
                    className="inline-flex min-h-[56px] items-center justify-center rounded-md border-2 border-navy bg-transparent px-5 text-base font-bold text-navy transition-colors hover:bg-navy hover:text-white"
                  >
                    {helpSection.buttons.reset}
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
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-7">
                {user && (
                  <p className="rounded-lg border border-aqua/40 bg-sky/55 px-4 py-2.5 text-sm font-semibold text-navy">
                    {authContent.prefill.signedInAsPrefix}{' '}
                    <span className="font-bold">{user.email}</span>
                  </p>
                )}
                {/* Step indicator */}
                <div aria-label="Form progress" className="space-y-3">
                  <div className="grid grid-cols-3 gap-2">
                    {helpSection.steps.map((item) => {
                      const active = step === item.id;
                      const done = step > item.id;
                      return (
                        <div
                          key={item.id}
                          className={`rounded-lg border px-3 py-2.5 text-left transition-colors ${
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
                            Step {item.id} of 3
                          </p>
                          <p className="mt-0.5 truncate text-sm font-bold">
                            {item.label}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {errors.form && (
                  <div
                    role="alert"
                    className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-base font-semibold text-red-900"
                  >
                    {errors.form}
                  </div>
                )}

                {/* Honeypot field - hidden from real users */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
                >
                  <label htmlFor={`${baseId}-website`}>
                    {helpSection.fields.honeypotLabel}
                  </label>
                  <input
                    id={`${baseId}-website`}
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={values.website}
                    onChange={(e) => setField('website', e.target.value)}
                  />
                </div>

                {/* STEP 1: What happened? */}
                {step === 1 && (
                  <div className="space-y-6">
                    <div>
                      <label
                        htmlFor={`${baseId}-damage-type`}
                        className="block text-base font-bold text-navy"
                      >
                        {helpSection.fields.damageTypeLabel}
                      </label>
                      <select
                        id={`${baseId}-damage-type`}
                        ref={(el) => {
                          fieldRefs.current.damage_type = el;
                        }}
                        value={effectiveDamageType}
                        onChange={(e) => {
                          setDamageTypeTouched(true);
                          setField('damage_type', e.target.value);
                        }}
                        aria-invalid={Boolean(errors.damage_type)}
                        aria-describedby={
                          errors.damage_type
                            ? `${baseId}-damage-type-error`
                            : undefined
                        }
                        className="mt-2 block min-h-[52px] w-full rounded-lg border border-navy/25 bg-white px-4 text-base font-medium text-ink focus:border-aqua focus:outline-none"
                      >
                        <option value="">
                          {helpSection.fields.damageTypePlaceholder}
                        </option>
                        {services.map((svc) => (
                          <option key={svc.slug} value={svc.slug}>
                            {svc.name}
                          </option>
                        ))}
                      </select>
                      {errors.damage_type && (
                        <p
                          id={`${baseId}-damage-type-error`}
                          className="mt-1.5 text-sm font-semibold text-red-700"
                        >
                          {errors.damage_type}
                        </p>
                      )}
                    </div>

                    <fieldset>
                      <legend className="text-base font-bold text-navy">
                        {helpSection.fields.activeLeakLabel}
                      </legend>
                      <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                        {helpSection.fields.activeLeakOptions.map((opt, idx) => {
                          const inputId = `${baseId}-leak-${opt.value}`;
                          const checked = values.is_active_leak === opt.value;
                          return (
                            <label
                              key={opt.value}
                              htmlFor={inputId}
                              className={`flex min-h-[52px] cursor-pointer items-center justify-center rounded-lg border px-4 text-base font-bold transition-colors ${
                                checked
                                  ? 'border-navy bg-navy text-white'
                                  : 'border-navy/25 bg-white text-navy hover:border-aqua'
                              }`}
                            >
                              <input
                                id={inputId}
                                ref={
                                  idx === 0
                                    ? (el) => {
                                        fieldRefs.current.is_active_leak = el;
                                      }
                                    : undefined
                                }
                                type="radio"
                                name="is_active_leak"
                                value={opt.value}
                                checked={checked}
                                onChange={() =>
                                  setField('is_active_leak', opt.value)
                                }
                                className="sr-only"
                              />
                              <span>{opt.label}</span>
                            </label>
                          );
                        })}
                      </div>
                      {errors.is_active_leak && (
                        <p className="mt-1.5 text-sm font-semibold text-red-700">
                          {errors.is_active_leak}
                        </p>
                      )}
                    </fieldset>

                    <fieldset>
                      <legend className="text-base font-bold text-navy">
                        {helpSection.fields.propertyTypeLabel}
                      </legend>
                      <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                        {helpSection.fields.propertyTypeOptions.map(
                          (opt, idx) => {
                            const inputId = `${baseId}-prop-${opt.value}`;
                            const checked = values.property_type === opt.value;
                            return (
                              <label
                                key={opt.value}
                                htmlFor={inputId}
                                className={`flex min-h-[52px] cursor-pointer items-center justify-center rounded-lg border px-4 text-base font-bold transition-colors ${
                                  checked
                                    ? 'border-navy bg-navy text-white'
                                    : 'border-navy/25 bg-white text-navy hover:border-aqua'
                                }`}
                              >
                                <input
                                  id={inputId}
                                  ref={
                                    idx === 0
                                      ? (el) => {
                                          fieldRefs.current.property_type = el;
                                        }
                                      : undefined
                                  }
                                  type="radio"
                                  name="property_type"
                                  value={opt.value}
                                  checked={checked}
                                  onChange={() =>
                                    setField('property_type', opt.value)
                                  }
                                  className="sr-only"
                                />
                                <span>{opt.label}</span>
                              </label>
                            );
                          }
                        )}
                      </div>
                      {errors.property_type && (
                        <p className="mt-1.5 text-sm font-semibold text-red-700">
                          {errors.property_type}
                        </p>
                      )}
                    </fieldset>
                  </div>
                )}

                {/* STEP 2: Where? */}
                {step === 2 && (
                  <div className="space-y-5">
                    <div>
                      <label
                        htmlFor={`${baseId}-address`}
                        className="block text-base font-bold text-navy"
                      >
                        {helpSection.fields.addressLabel}
                      </label>
                      <input
                        id={`${baseId}-address`}
                        ref={(el) => {
                          fieldRefs.current.address = el;
                        }}
                        type="text"
                        autoComplete="street-address"
                        placeholder={helpSection.fields.addressPlaceholder}
                        value={resolvedAddress}
                        onChange={(e) => setField('address', e.target.value)}
                        aria-invalid={Boolean(errors.address)}
                        aria-describedby={
                          errors.address ? `${baseId}-address-error` : undefined
                        }
                        className="mt-2 block min-h-[52px] w-full rounded-lg border border-navy/25 bg-white px-4 text-base text-ink focus:border-aqua focus:outline-none"
                      />
                      {errors.address && (
                        <p
                          id={`${baseId}-address-error`}
                          className="mt-1.5 text-sm font-semibold text-red-700"
                        >
                          {errors.address}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor={`${baseId}-city`}
                          className="block text-base font-bold text-navy"
                        >
                          {helpSection.fields.cityLabel}
                        </label>
                        <input
                          id={`${baseId}-city`}
                          ref={(el) => {
                            fieldRefs.current.city = el;
                          }}
                          type="text"
                          autoComplete="address-level2"
                          placeholder={helpSection.fields.cityPlaceholder}
                          value={resolvedCity}
                          onChange={(e) => setField('city', e.target.value)}
                          aria-invalid={Boolean(errors.city)}
                          aria-describedby={
                            errors.city ? `${baseId}-city-error` : undefined
                          }
                          className="mt-2 block min-h-[52px] w-full rounded-lg border border-navy/25 bg-white px-4 text-base text-ink focus:border-aqua focus:outline-none"
                        />
                        {errors.city && (
                          <p
                            id={`${baseId}-city-error`}
                            className="mt-1.5 text-sm font-semibold text-red-700"
                          >
                            {errors.city}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor={`${baseId}-postal`}
                          className="block text-base font-bold text-navy"
                        >
                          {helpSection.fields.postalCodeLabel}
                        </label>
                        <input
                          id={`${baseId}-postal`}
                          ref={(el) => {
                            fieldRefs.current.postal_code = el;
                          }}
                          type="text"
                          autoComplete="postal-code"
                          placeholder={helpSection.fields.postalCodePlaceholder}
                          value={resolvedPostal}
                          onChange={(e) =>
                            setField('postal_code', e.target.value)
                          }
                          aria-invalid={Boolean(errors.postal_code)}
                          aria-describedby={
                            errors.postal_code
                              ? `${baseId}-postal-error`
                              : undefined
                          }
                          className="mt-2 block min-h-[52px] w-full rounded-lg border border-navy/25 bg-white px-4 text-base text-ink focus:border-aqua focus:outline-none"
                        />
                        {errors.postal_code && (
                          <p
                            id={`${baseId}-postal-error`}
                            className="mt-1.5 text-sm font-semibold text-red-700"
                          >
                            {errors.postal_code}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor={`${baseId}-country`}
                        className="block text-base font-bold text-navy"
                      >
                        {helpSection.fields.countryLabel}
                      </label>
                      <select
                        id={`${baseId}-country`}
                        ref={(el) => {
                          fieldRefs.current.country = el;
                        }}
                        value={resolvedCountry}
                        onChange={(e) => setField('country', e.target.value)}
                        aria-invalid={Boolean(errors.country)}
                        aria-describedby={
                          errors.country ? `${baseId}-country-error` : undefined
                        }
                        className="mt-2 block min-h-[52px] w-full rounded-lg border border-navy/25 bg-white px-4 text-base font-medium text-ink focus:border-aqua focus:outline-none"
                      >
                        {helpSection.fields.countryOptions.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                      {errors.country && (
                        <p
                          id={`${baseId}-country-error`}
                          className="mt-1.5 text-sm font-semibold text-red-700"
                        >
                          {errors.country}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* STEP 3: How can we reach you? */}
                {step === 3 && (
                  <div className="space-y-5">
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor={`${baseId}-full-name`}
                          className="block text-base font-bold text-navy"
                        >
                          {helpSection.fields.fullNameLabel}
                        </label>
                        <input
                          id={`${baseId}-full-name`}
                          ref={(el) => {
                            fieldRefs.current.full_name = el;
                          }}
                          type="text"
                          autoComplete="name"
                          placeholder={helpSection.fields.fullNamePlaceholder}
                          value={resolvedFullName}
                          onChange={(e) =>
                            setField('full_name', e.target.value)
                          }
                          aria-invalid={Boolean(errors.full_name)}
                          aria-describedby={
                            errors.full_name
                              ? `${baseId}-full-name-error`
                              : undefined
                          }
                          className="mt-2 block min-h-[52px] w-full rounded-lg border border-navy/25 bg-white px-4 text-base text-ink focus:border-aqua focus:outline-none"
                        />
                        {errors.full_name && (
                          <p
                            id={`${baseId}-full-name-error`}
                            className="mt-1.5 text-sm font-semibold text-red-700"
                          >
                            {errors.full_name}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor={`${baseId}-phone`}
                          className="block text-base font-bold text-navy"
                        >
                          {helpSection.fields.phoneLabel}
                        </label>
                        <input
                          id={`${baseId}-phone`}
                          ref={(el) => {
                            fieldRefs.current.phone = el;
                          }}
                          type="tel"
                          autoComplete="tel"
                          placeholder={helpSection.fields.phonePlaceholder}
                          value={resolvedPhone}
                          onChange={(e) => setField('phone', e.target.value)}
                          aria-invalid={Boolean(errors.phone)}
                          aria-describedby={
                            errors.phone ? `${baseId}-phone-error` : undefined
                          }
                          className="mt-2 block min-h-[52px] w-full rounded-lg border border-navy/25 bg-white px-4 text-base text-ink focus:border-aqua focus:outline-none"
                        />
                        {errors.phone && (
                          <p
                            id={`${baseId}-phone-error`}
                            className="mt-1.5 text-sm font-semibold text-red-700"
                          >
                            {errors.phone}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor={`${baseId}-email`}
                        className="block text-base font-bold text-navy"
                      >
                        {helpSection.fields.emailLabel}
                      </label>
                      <input
                        id={`${baseId}-email`}
                        ref={(el) => {
                          fieldRefs.current.email = el;
                        }}
                        type="email"
                        autoComplete="email"
                        placeholder={helpSection.fields.emailPlaceholder}
                        value={resolvedEmail}
                        onChange={(e) => setField('email', e.target.value)}
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={
                          errors.email ? `${baseId}-email-error` : undefined
                        }
                        className="mt-2 block min-h-[52px] w-full rounded-lg border border-navy/25 bg-white px-4 text-base text-ink focus:border-aqua focus:outline-none"
                      />
                      {errors.email && (
                        <p
                          id={`${baseId}-email-error`}
                          className="mt-1.5 text-sm font-semibold text-red-700"
                        >
                          {errors.email}
                        </p>
                      )}
                    </div>

                    <fieldset>
                      <legend className="text-base font-bold text-navy">
                        {helpSection.fields.preferredContactLabel}
                      </legend>
                      <div className="mt-2.5 grid grid-cols-3 gap-2.5">
                        {helpSection.fields.preferredContactOptions.map(
                          (opt, idx) => {
                            const inputId = `${baseId}-pref-${opt.value}`;
                            const checked =
                              values.preferred_contact === opt.value;
                            return (
                              <label
                                key={opt.value}
                                htmlFor={inputId}
                                className={`flex min-h-[52px] cursor-pointer items-center justify-center rounded-lg border px-3 text-base font-bold transition-colors ${
                                  checked
                                    ? 'border-navy bg-navy text-white'
                                    : 'border-navy/25 bg-white text-navy hover:border-aqua'
                                }`}
                              >
                                <input
                                  id={inputId}
                                  ref={
                                    idx === 0
                                      ? (el) => {
                                          fieldRefs.current.preferred_contact =
                                            el;
                                        }
                                      : undefined
                                  }
                                  type="radio"
                                  name="preferred_contact"
                                  value={opt.value}
                                  checked={checked}
                                  onChange={() =>
                                    setField('preferred_contact', opt.value)
                                  }
                                  className="sr-only"
                                />
                                <span>{opt.label}</span>
                              </label>
                            );
                          }
                        )}
                      </div>
                    </fieldset>

                    <fieldset>
                      <legend className="text-base font-bold text-navy">
                        {helpSection.fields.insuranceClaimLabel}
                      </legend>
                      <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                        {helpSection.fields.insuranceClaimOptions.map(
                          (opt, idx) => {
                            const inputId = `${baseId}-ins-${opt.value}`;
                            const checked =
                              values.insurance_claim === opt.value;
                            return (
                              <label
                                key={opt.value}
                                htmlFor={inputId}
                                className={`flex min-h-[52px] cursor-pointer items-center justify-center rounded-lg border px-4 text-base font-bold transition-colors ${
                                  checked
                                    ? 'border-navy bg-navy text-white'
                                    : 'border-navy/25 bg-white text-navy hover:border-aqua'
                                }`}
                              >
                                <input
                                  id={inputId}
                                  ref={
                                    idx === 0
                                      ? (el) => {
                                          fieldRefs.current.insurance_claim =
                                            el;
                                        }
                                      : undefined
                                  }
                                  type="radio"
                                  name="insurance_claim"
                                  value={opt.value}
                                  checked={checked}
                                  onChange={() =>
                                    setField('insurance_claim', opt.value)
                                  }
                                  className="sr-only"
                                />
                                <span>{opt.label}</span>
                              </label>
                            );
                          }
                        )}
                      </div>
                      {errors.insurance_claim && (
                        <p className="mt-1.5 text-sm font-semibold text-red-700">
                          {errors.insurance_claim}
                        </p>
                      )}
                    </fieldset>

                    {values.insurance_claim !== 'no' && (
                      <div>
                        <label
                          htmlFor={`${baseId}-ins-company`}
                          className="block text-base font-bold text-navy"
                        >
                          {helpSection.fields.insuranceCompanyLabel}
                        </label>
                        <input
                          id={`${baseId}-ins-company`}
                          type="text"
                          placeholder={
                            helpSection.fields.insuranceCompanyPlaceholder
                          }
                          value={values.insurance_company}
                          onChange={(e) =>
                            setField('insurance_company', e.target.value)
                          }
                          className="mt-2 block min-h-[52px] w-full rounded-lg border border-navy/25 bg-white px-4 text-base text-ink focus:border-aqua focus:outline-none"
                        />
                      </div>
                    )}

                    <div>
                      <label
                        htmlFor={`${baseId}-message`}
                        className="block text-base font-bold text-navy"
                      >
                        {helpSection.fields.messageLabel}
                      </label>
                      <textarea
                        id={`${baseId}-message`}
                        rows={3}
                        placeholder={helpSection.fields.messagePlaceholder}
                        value={values.message}
                        onChange={(e) => setField('message', e.target.value)}
                        className="mt-2 block min-h-[104px] w-full rounded-lg border border-navy/25 bg-white p-4 text-base text-ink focus:border-aqua focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`${baseId}-consent`}
                        className="flex cursor-pointer items-start gap-3 rounded-lg border border-navy/15 bg-sky/40 p-4"
                      >
                        <input
                          id={`${baseId}-consent`}
                          ref={(el) => {
                            fieldRefs.current.consent = el;
                          }}
                          type="checkbox"
                          checked={values.consent}
                          onChange={(e) =>
                            setField('consent', e.target.checked)
                          }
                          aria-invalid={Boolean(errors.consent)}
                          aria-describedby={
                            errors.consent
                              ? `${baseId}-consent-error`
                              : undefined
                          }
                          className="mt-1 h-5 w-5 shrink-0 accent-navy"
                        />
                        <span className="text-sm font-medium leading-relaxed text-ink sm:text-base">
                          {helpSection.fields.consentLabel}
                        </span>
                      </label>
                      {errors.consent && (
                        <p
                          id={`${baseId}-consent-error`}
                          className="mt-1.5 text-sm font-semibold text-red-700"
                        >
                          {errors.consent}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Form navigation buttons */}
                <div className="flex flex-col-reverse gap-3 border-t border-[#D6E6F0] pt-6 sm:flex-row sm:items-center sm:justify-between">
                  {step > 1 ? (
                    <button
                      type="button"
                      onClick={() => {
                        setErrors({});
                        setStep((prev) => (prev === 3 ? 2 : 1));
                      }}
                      className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-md border-2 border-navy bg-transparent px-5 text-base font-bold text-navy transition-colors hover:bg-navy hover:text-white"
                    >
                      <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{helpSection.buttons.back}</span>
                    </button>
                  ) : (
                    <div />
                  )}

                  {step < 3 ? (
                    <button
                      type="button"
                      onClick={handleNext}
                      className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-md bg-aqua px-6 text-base font-bold text-navy transition-colors hover:bg-aqua-hover active:scale-[0.99] sm:text-[17px]"
                    >
                      <span>{helpSection.buttons.next}</span>
                      <ArrowRight
                        className="h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-md bg-aqua px-7 text-base font-bold text-navy transition-colors hover:bg-aqua-hover active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 sm:text-[17px]"
                    >
                      <span>
                        {submitting
                          ? helpSection.buttons.submitting
                          : helpSection.buttons.submit}
                      </span>
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
