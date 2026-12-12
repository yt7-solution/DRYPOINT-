import Link from 'next/link';
import {
  ArrowRight,
  ChevronDown,
  ClipboardCheck,
  FileCheck2,
  Phone,
  PhoneCall,
} from 'lucide-react';
import AutoVideo from '@/components/AutoVideo';
import { formatTelHref, siteConfig } from '@/lib/site.config';
import { homeContent, type ReassuranceIconName } from '@/content/home';

function ReassuranceIcon({ name }: { name: ReassuranceIconName }) {
  switch (name) {
    case 'phone':
      return <PhoneCall className="h-4 w-4 shrink-0 text-aqua" aria-hidden="true" />;
    case 'insurance':
      return <FileCheck2 className="h-4 w-4 shrink-0 text-aqua" aria-hidden="true" />;
    case 'assessment':
      return <ClipboardCheck className="h-4 w-4 shrink-0 text-aqua" aria-hidden="true" />;
  }
}

export function HomeHero() {
  const telHref = formatTelHref(siteConfig.emergencyPhone);

  return (
    <section
      id="top"
      className="relative flex min-h-[calc(100svh-112px)] w-full items-center overflow-hidden bg-navy text-white"
    >
      <AutoVideo
        src={siteConfig.HERO_VIDEO_URL}
        poster={siteConfig.HERO_POSTER_URL}
        label={homeContent.hero.videoLabel}
      />

      <div
        aria-hidden="true"
        className="hero-overlay-left pointer-events-none absolute inset-0 z-[1]"
      />
      <div
        aria-hidden="true"
        className="hero-overlay-bottom pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[25%]"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-24 pt-12 sm:px-6 sm:pb-28 sm:pt-16 lg:px-8">
        <div className="max-w-[720px]">
          <p className="text-sm font-extrabold tracking-[0.1em] text-aqua sm:text-[15px]">
            {homeContent.hero.eyebrow}
          </p>

          <h1 className="hero-headline-shadow mt-4 font-heading text-[clamp(40px,6vw,76px)] font-extrabold leading-[1.06] tracking-tight text-white">
            {homeContent.hero.h1}
          </h1>

          <p className="mt-5 max-w-[620px] text-[18px] leading-relaxed text-white/95 sm:text-[20px] sm:leading-[1.55]">
            {homeContent.hero.subtext}
          </p>

          <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:flex-wrap sm:items-center">
            <a
              href={telHref}
              className="relative inline-flex h-[60px] w-full items-center justify-center gap-2.5 rounded-full bg-emergency px-7 text-base font-bold text-navy whitespace-nowrap transition-colors duration-150 hover:bg-emergency-hover active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:w-auto sm:text-[17px]"
            >
              <span
                aria-hidden="true"
                className="hero-call-pulse pointer-events-none absolute inset-0 rounded-full ring-2 ring-emergency"
              />
              <Phone className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>
                {homeContent.hero.callPrefix}{' '}
                <span className="tabular-nums">{siteConfig.emergencyPhone}</span>
              </span>
            </a>

            <Link
              href={homeContent.hero.onlineHref}
              className="inline-flex h-[60px] w-full items-center justify-center gap-2 rounded-md bg-aqua px-7 text-base font-bold text-navy whitespace-nowrap transition-colors duration-150 hover:bg-aqua-hover active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:w-auto sm:text-[17px]"
            >
              <span>{homeContent.hero.onlineLabel}</span>
            </Link>
          </div>

          <div className="mt-5">
            <Link
              href={homeContent.hero.firstHourHref}
              className="group inline-flex min-h-[44px] items-center gap-2 text-base font-bold text-white transition-colors duration-150 hover:text-aqua focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aqua sm:text-[17px]"
            >
              <span className="relative pb-1">
                <span>{homeContent.hero.firstHourLabel}</span>
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-0 right-0 h-[2px] bg-white/40"
                />
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-0 right-0 h-[2px] origin-left scale-x-0 bg-aqua transition-transform duration-200 group-hover:scale-x-100 group-focus-visible:scale-x-100"
                />
              </span>
              <ArrowRight
                className="h-4 w-4 shrink-0 text-aqua transition-transform duration-150 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </div>

          <ul className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-7 sm:gap-y-2.5">
            {homeContent.hero.reassurance.map((item) => (
              <li
                key={item.id}
                className="inline-flex items-center gap-2 text-sm font-semibold text-white/95 sm:text-[15px]"
              >
                <ReassuranceIcon name={item.id} />
                {item.href ? (
                  <Link
                    href={item.href}
                    className="underline decoration-aqua/75 decoration-2 underline-offset-4 transition-colors hover:text-aqua"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <span>{item.label}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <a
        href="#trust-marquee"
        aria-label={homeContent.hero.scrollCueLabel}
        className="hero-scroll-cue-btn absolute bottom-4 left-1/2 z-10 inline-flex h-11 w-11 -translate-x-1/2 items-center justify-center rounded-full border border-white/30 bg-navy/45 text-white transition-colors duration-150 hover:border-aqua hover:text-aqua focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua"
      >
        <ChevronDown className="hero-scroll-cue h-5 w-5" aria-hidden="true" />
      </a>
    </section>
  );
}
