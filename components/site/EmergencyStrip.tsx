import { Phone } from 'lucide-react';
import { formatTelHref, siteConfig } from '@/lib/site.config';
import { navigationContent } from '@/content/navigation';

export function EmergencyStrip() {
  const telHref = formatTelHref(siteConfig.emergencyPhone);

  return (
    <div className="h-10 w-full bg-emergency text-navy">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-center px-4 sm:px-6 lg:px-8">
        <a
          href={telHref}
          aria-label={`${navigationContent.emergencyStrip.ariaPrefix} ${siteConfig.emergencyPhone}`}
          className="inline-flex h-full items-center justify-center gap-2 text-center text-sm font-bold tracking-tight text-navy underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-navy sm:text-[15px]"
        >
          <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {navigationContent.emergencyStrip.prefix}{' '}
            <span className="tabular-nums font-extrabold">
              {siteConfig.emergencyPhone}
            </span>
          </span>
        </a>
      </div>
    </div>
  );
}
