import Link from 'next/link';
import {
  BadgeCheck,
  ClipboardCheck,
  Clock,
  Droplets,
  FileText,
  ShieldCheck,
} from 'lucide-react';
import { homeContent, type MarqueeIconName } from '@/content/home';

function MarqueeIcon({ name }: { name: MarqueeIconName }) {
  switch (name) {
    case 'emergency':
      return <Clock className="h-5 w-5 shrink-0 text-navy" aria-hidden="true" />;
    case 'insurance':
      return <FileText className="h-5 w-5 shrink-0 text-navy" aria-hidden="true" />;
    case 'assessment':
      return <ClipboardCheck className="h-5 w-5 shrink-0 text-navy" aria-hidden="true" />;
    case 'moisture':
      return <Droplets className="h-5 w-5 shrink-0 text-navy" aria-hidden="true" />;
    case 'certified':
      return <BadgeCheck className="h-5 w-5 shrink-0 text-navy" aria-hidden="true" />;
    case 'licensed':
      return <ShieldCheck className="h-5 w-5 shrink-0 text-navy" aria-hidden="true" />;
  }
}

function MarqueeItemsGroup({ isDuplicate = false }: { isDuplicate?: boolean }) {
  const items = homeContent.trustMarquee.items;

  return (
    <div
      aria-hidden={isDuplicate ? true : undefined}
      className={`trust-marquee-group flex shrink-0 items-center ${
        isDuplicate ? 'trust-marquee-duplicate' : ''
      }`}
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1;

        return (
          <div key={`${item.id}-${isDuplicate ? 'dup' : 'main'}`} className="flex items-center">
            <Link
              href={item.href}
              tabIndex={isDuplicate ? -1 : undefined}
              className="inline-flex h-[72px] items-center gap-2.5 px-6 text-base font-bold text-navy whitespace-nowrap underline-offset-4 transition-opacity duration-150 hover:underline focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-navy"
            >
              <MarqueeIcon name={item.id} />
              <span>{item.label}</span>
            </Link>
            <span
              aria-hidden="true"
              className={`h-2 w-2 shrink-0 rotate-45 bg-navy ${
                isLast ? 'trust-marquee-trailing-diamond' : ''
              }`}
            />
          </div>
        );
      })}
    </div>
  );
}

export function TrustMarquee() {
  return (
    <section
      id="trust-marquee"
      aria-label={homeContent.trustMarquee.ariaLabel}
      className="trust-marquee-wrap relative flex min-h-[72px] w-full items-center overflow-hidden border-y border-navy/15 bg-aqua text-navy"
    >
      <div className="trust-marquee-track">
        <MarqueeItemsGroup />
        <MarqueeItemsGroup isDuplicate />
      </div>
    </section>
  );
}
