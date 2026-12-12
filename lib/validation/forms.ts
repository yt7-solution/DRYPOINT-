import { z } from 'zod';
import { isValidDateString, parseTimeToMinutes } from '@/lib/dates';

export function extractPhoneDigits(rawPhone: string): string {
  return rawPhone.replace(/\D/g, '');
}

const optionalTrimmedString = (maxLen = 300) =>
  z.preprocess(
    (val) => {
      if (typeof val !== 'string') return undefined;
      const trimmed = val.trim();
      return trimmed.length === 0 ? undefined : trimmed;
    },
    z.string().max(maxLen).optional()
  );

const optionalEmail = z.preprocess(
  (val) => {
    if (typeof val !== 'string') return undefined;
    const trimmed = val.trim();
    return trimmed.length === 0 ? undefined : trimmed.toLowerCase();
  },
  z.string().email('Enter a valid email address.').max(254).optional()
);

const requiredPhone = z
  .string()
  .trim()
  .min(1, 'Enter a phone number so our team can reach you.')
  .refine((val) => {
    const digits = extractPhoneDigits(val);
    return digits.length >= 7 && digits.length <= 15;
  }, 'Enter a valid phone number (7 to 15 digits).');

const utmSchema = z
  .object({
    utm_source: optionalTrimmedString(120),
    utm_medium: optionalTrimmedString(120),
    utm_campaign: optionalTrimmedString(120),
    utm_term: optionalTrimmedString(120),
    utm_content: optionalTrimmedString(120),
  })
  .strip()
  .optional();

export const leadRequestSchema = z
  .object({
    damage_type: z
      .string()
      .trim()
      .min(1, 'Select the type of water damage.')
      .max(120),
    is_active_leak: z.enum(['yes', 'no', 'not_sure'], {
      error: 'Tell us whether water is still flowing or spreading.',
    }),
    property_type: z.enum(['home', 'business', 'not_sure'], {
      error: 'Select the property type.',
    }),
    address: z
      .string()
      .trim()
      .min(3, 'Enter the street address.')
      .max(240),
    city: z.string().trim().min(1, 'Enter the city.').max(120),
    postal_code: z
      .string()
      .trim()
      .min(2, 'Enter the ZIP or postal code.')
      .max(32),
    country: z.string().trim().min(2, 'Enter the country.').max(100),
    full_name: z
      .string()
      .trim()
      .min(2, 'Enter your full name.')
      .max(160),
    phone: requiredPhone,
    email: optionalEmail,
    preferred_contact: z.enum(['call', 'whatsapp', 'email'], {
      error: 'Select how you prefer to be contacted.',
    }),
    insurance_claim: z.enum(['yes', 'no', 'not_sure'], {
      error: 'Select whether this involves an insurance claim.',
    }),
    insurance_company: optionalTrimmedString(160),
    message: optionalTrimmedString(2000),
    consent: z.literal(true, {
      error: 'Confirm that we may contact you regarding this request.',
    }),
    website: optionalTrimmedString(200),
    utm: utmSchema,
  })
  .strip();

export const availabilityQuerySchema = z.object({
  date: z
    .string()
    .trim()
    .refine(isValidDateString, 'Invalid date. Expected YYYY-MM-DD.'),
  service: z.string().trim().min(1, 'Service slug is required.').max(120),
});

export const bookingRequestSchema = z
  .object({
    service: z
      .string()
      .trim()
      .min(1, 'Select the type of water damage.')
      .max(120),
    date: z
      .string()
      .trim()
      .refine(isValidDateString, 'Select a valid inspection date.'),
    time: z
      .string()
      .trim()
      .refine(
        (val) => parseTimeToMinutes(val) !== null,
        'Select an available inspection time.'
      ),
    full_name: z
      .string()
      .trim()
      .min(2, 'Enter your full name.')
      .max(160),
    phone: requiredPhone,
    email: optionalEmail,
    address: z
      .string()
      .trim()
      .min(3, 'Enter the property street address.')
      .max(240),
    notes: optionalTrimmedString(2000),
    website: optionalTrimmedString(200),
    utm: utmSchema,
  })
  .strip();

export type LeadRequestInput = z.infer<typeof leadRequestSchema>;
export type BookingRequestInput = z.infer<typeof bookingRequestSchema>;
