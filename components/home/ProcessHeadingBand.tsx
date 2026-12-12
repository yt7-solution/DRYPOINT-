'use client';

import { useEffect, useRef } from 'react';
import { homeContent } from '@/content/home';
import { ServiceIcon } from '@/components/home/ServiceIcons';

export function ProcessHeadingBand() {
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 0.96) {
      return;
    }

    el.setAttribute('data-sr', 'hidden');

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.setAttribute('data-sr', 'visible');
          observer.disconnect();
        }
      },
      {
        threshold: 0.15,
        rootMargin: '0px 0px -32px 0px',
      }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
    };
  }, []);

  const { processIntro } = homeContent;

  return (
    <section
      aria-labelledby="process-intro-heading"
      className="w-full bg-white py-16 md:py-24"
    >
      <div
        ref={contentRef}
        className="sr-item sr-item-subtle mx-auto max-w-[760px] px-4 text-center sm:px-6"
      >
        <div className="inline-flex items-center justify-center gap-3.5">
          <span aria-hidden="true" className="h-[2px] w-8 bg-aqua" />
          <p className="text-base font-extrabold tracking-[0.14em] text-[#0C7489]">
            {processIntro.eyebrow}
          </p>
          <span aria-hidden="true" className="h-[2px] w-8 bg-aqua" />
        </div>

        <h2
          id="process-intro-heading"
          className="mt-5 font-heading text-[34px] font-extrabold leading-[1.1] tracking-tight text-navy sm:text-[44px] lg:text-[56px]"
        >
          {processIntro.heading}
        </h2>

        <p className="mx-auto mt-5 max-w-[660px] text-[18px] leading-relaxed text-[#3F5B73]">
          {processIntro.subtext}
        </p>

        <div
          aria-hidden="true"
          className="mt-9 flex items-center justify-center gap-4"
        >
          <span className="h-px w-20 bg-aqua sm:w-28" />
          <ServiceIcon name="droplet" className="h-5 w-5 shrink-0 text-aqua" />
          <span className="h-px w-20 bg-aqua sm:w-28" />
        </div>
      </div>
    </section>
  );
}
