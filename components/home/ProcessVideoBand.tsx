import { ArrowDown } from 'lucide-react';
import AutoVideo from '@/components/AutoVideo';
import { homeContent } from '@/content/home';
import { siteConfig } from '@/lib/site.config';

export function ProcessVideoBand() {
  const { videoBand } = homeContent;

  return (
    <section
      aria-labelledby="process-video-heading"
      className="relative flex h-[70svh] min-h-[420px] w-full items-center overflow-hidden bg-navy text-white"
    >
      <AutoVideo
        src={siteConfig.VIDEO2_URL}
        poster={siteConfig.VIDEO2_POSTER_URL}
        lazy
        label={videoBand.videoLabel}
      />

      <div
        aria-hidden="true"
        className="video-band-overlay-left pointer-events-none absolute inset-0 z-[1]"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-24 pt-10 sm:px-6 md:py-16 lg:px-8">
        <div className="max-w-xl">
          <h2
            id="process-video-heading"
            className="hero-headline-shadow font-heading text-[clamp(32px,4.5vw,56px)] font-extrabold leading-[1.08] tracking-tight text-white"
          >
            {videoBand.heading}
          </h2>

          <div className="mt-7">
            <a
              href={videoBand.ctaHref}
              className="inline-flex min-h-[54px] max-w-full items-center justify-center gap-2.5 rounded-md bg-aqua px-6 py-3 text-base font-bold text-navy transition-colors duration-150 hover:bg-aqua-hover active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:text-[17px]"
            >
              <span>{videoBand.ctaLabel}</span>
              <ArrowDown className="h-5 w-5 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
