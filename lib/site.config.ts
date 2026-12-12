export const siteConfig = {
  companyName: 'DryPoint Restoration',
  tagline: '24/7 emergency water damage restoration',
  description:
    '24/7 emergency water damage restoration for homeowners, property managers, and insurance adjusters.',
  colors: {
    navy: '#0A2540',
    aqua: '#14B8D4',
    sky: '#EAF6FB',
    ink: '#0B1B2B',
    white: '#FFFFFF',
    emergencyOrange: '#FF7A1A',
  },
  LOGO_URL: 'PASTE_LOGO_URL',
  ACCOUNT_AVATAR_URL: 'PASTE_ACCOUNT_AVATAR',
  HERO_VIDEO_URL:
    'https://res.cloudinary.com/bfeayeay/video/upload/v1796991188/water_video_1.mp4',
  HERO_POSTER_URL: 'PASTE_HERO_POSTER_URL',
  VIDEO2_URL:
    'https://res.cloudinary.com/bfeayeay/video/upload/v1797019700/watervideo_2.mp4',
  VIDEO2_POSTER_URL: 'PASTE_VIDEO2_POSTER',
  ABOUT_IMAGES: [
    'PASTE_ABOUT_1',
    'PASTE_ABOUT_2',
    'PASTE_ABOUT_3',
    'PASTE_ABOUT_4',
  ] as const,
  DAMAGE_IMAGES: {} as Record<string, string>,
  phone: '+1 555 010 2030',
  emergencyPhone: '+1 555 010 2030',
  email: 'hello@drypoint.example',
  whatsapp: '15550102030',
  address: '100 Example Street, Houston, TX',
  serviceArea: 'Greater Houston area',
  socials: {
    linkedin: 'PASTE_LINKEDIN_URL',
    facebook: 'PASTE_FACEBOOK_URL',
    instagram: 'PASTE_INSTAGRAM_URL',
    youtube: 'PASTE_YOUTUBE_URL',
  },
} as const;

export function isPlaceholderAsset(value?: string | null): boolean {
  if (!value) {
    return true;
  }
  return value.trim().startsWith('PASTE_');
}

export function isDemoMode(): boolean {
  return process.env.DEMO_MODE !== 'false';
}

export function formatTelHref(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, '');
  return `tel:${cleaned}`;
}

export function formatWhatsAppHref(whatsapp: string, message?: string): string {
  const digits = whatsapp.replace(/\D/g, '');
  const base = `https://wa.me/${digits}`;
  if (!message) {
    return base;
  }
  return `${base}?text=${encodeURIComponent(message)}`;
}
