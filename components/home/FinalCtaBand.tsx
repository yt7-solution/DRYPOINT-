import Link from 'next/link';
import { Phone } from 'lucide-react';
import { homeContent } from '@/content/home';
import { formatTelHref, siteConfig } from '@/lib/site.config';

export function FinalCtaBand() {
  const { finalCta } = homeContent;
  const telHref = formatTelHref(siteConfig.emergencyPhone);

  return (
    <section
      aria-labelledby="final-cta-heading"
      className="w-full bg-navy py-16 text-white md:py-24"
    >
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <h2
          id="final-cta-heading"
          className="font-heading text-[clamp(32px,4.5vw,52px)] font-extrabold leading-[1.1] tracking-tight text-white"
        >
          {finalCta.heading}
        </h2>

        <p className="mx-auto mt-4 max-w-2xl text-[18px] leading-relaxed text-white/85">
          {finalCta.subtext}
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row sm:flex-wrap">
          <a
            href={telHref}
            className="inline-flex min-h-[56px] w-full items-center justify-center gap-2.5 rounded-md bg-emergency px-7 py-3.5 text-base font-bold text-navy whitespace-nowrap transition-colors duration-150 hover:bg-emergency-hover active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:w-auto sm:text-[17px]"
          >
            <Phone className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>
              {finalCta.callPrefix}{' '}
              <span className="tabular-nums">{siteConfig.emergencyPhone}</span>
            </span>
          </a>

          <Link
            href={finalCta.onlineHref}
            className="inline-flex min-h-[56px] w-full items-center justify-center rounded-md border-2 border-aqua bg-transparent px-7 py-3.5 text-base font-bold text-white whitespace-nowrap transition-colors duration-150 hover:bg-aqua hover:text-navy active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aqua sm:w-auto sm:text-[17px]"
          >
            {finalCta.onlineLabel}
          </Link>
        </div>
      </div>
    </section>
  );
}
