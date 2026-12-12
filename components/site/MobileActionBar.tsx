'use client';

import { usePathname } from 'next/navigation';
import { MessageCircle, Phone } from 'lucide-react';
import {
  formatTelHref,
  formatWhatsAppHref,
  siteConfig,
} from '@/lib/site.config';
import { navigationContent } from '@/content/navigation';

export function MobileActionBar() {
  const pathname = usePathname();

  if (pathname?.startsWith('/admin')) {
    return null;
  }

  const telHref = formatTelHref(siteConfig.emergencyPhone);
  const whatsappHref = formatWhatsAppHref(
    siteConfig.whatsapp,
    navigationContent.mobileBar.whatsappPrefill
  );

  return (
    <div
      role="region"
      aria-label={navigationContent.mobileBar.ariaLabel}
      className="fixed bottom-0 inset-x-0 z-40 border-t border-aqua/30 bg-navy md:hidden"
    >
      <div className="grid grid-cols-2">
        <a
          href={telHref}
          className="inline-flex h-[56px] items-center justify-center gap-2 bg-emergency px-3 text-base font-bold text-navy whitespace-nowrap transition-colors duration-150 hover:bg-emergency-hover active:bg-emergency-hover focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-navy"
        >
          <Phone className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{navigationContent.mobileBar.callLabel}</span>
        </a>

        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-[56px] items-center justify-center gap-2 bg-aqua px-3 text-base font-bold text-navy whitespace-nowrap transition-colors duration-150 hover:bg-aqua-hover active:bg-aqua-hover focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-navy"
        >
          <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{navigationContent.mobileBar.messageLabel}</span>
        </a>
      </div>
    </div>
  );
}
