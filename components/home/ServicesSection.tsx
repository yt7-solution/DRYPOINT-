'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { homeContent } from '@/content/home';
import { formatTelHref, siteConfig } from '@/lib/site.config';
import {
  ArrowRightStrokeIcon,
  CheckBulletIcon,
  InsuranceDocIcon,
  PhoneStrokeIcon,
  ServiceIcon,
} from '@/components/home/ServiceIcons';

const cardSpanClasses = [
  'lg:col-span-6 lg:row-span-2',
  'lg:col-span-6',
  'lg:col-span-6',
  'lg:col-span-4',
  'lg:col-span-4',
  'lg:col-span-4',
] as const;

export function ServicesSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const items = Array.from(
      section.querySelectorAll<HTMLElement>('.sr-item')
    );

    const pendingItems: HTMLElement[] = [];

    items.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.96) {
        el.setAttribute('data-sr', 'hidden');
        pendingItems.push(el);
      }
    });

    if (pendingItems.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-sr', 'visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -32px 0px',
      }
    );

    pendingItems.forEach((el) => observer.observe(el));

    return () => {
      observer.disconnect();
    };
  }, []);

  const { services } = homeContent;
  const telHref = formatTelHref(siteConfig.emergencyPhone);

  return (
    <section
      id="services"
      ref={sectionRef}
      aria-labelledby="services-heading"
      className="w-full bg-sky py-16 text-ink md:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-3">
            <span
              aria-hidden="true"
              className="h-[3px] w-7 shrink-0 bg-aqua"
            />
            <p className="text-base font-extrabold tracking-[0.12em] text-[#0C7489]">
              {services.eyebrow}
            </p>
          </div>

          <h2
            id="services-heading"
            className="mt-4 font-heading text-[clamp(30px,4vw,48px)] font-extrabold leading-[1.12] tracking-tight text-navy"
          >
            {services.heading}
          </h2>

          <p className="mt-4 text-[18px] leading-relaxed text-ink">
            {services.intro}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:mt-12 md:grid-cols-2 md:gap-6 lg:grid-cols-12">
          {services.cards.map((card, index) => {
            const spanClass = cardSpanClasses[index] ?? 'lg:col-span-4';
            const delayClass = `sr-delay-${Math.min(index, 6)}`;

            if (card.featured) {
              return (
                <div
                  key={card.id}
                  className={`sr-item ${delayClass} ${spanClass}`}
                >
                  <article className="group flex h-full flex-col justify-between rounded-[20px] border border-aqua/30 bg-navy p-7 text-white transition-[transform,border-color] duration-200 sm:p-8 lg:p-10 lg:hover:-translate-y-[6px] lg:hover:border-aqua">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-aqua/35 bg-aqua/15 text-aqua transition-transform duration-200 lg:group-hover:rotate-[4deg]">
                          <ServiceIcon
                            name={card.icon}
                            className="h-9 w-9"
                          />
                        </div>

                        <span className="inline-flex items-center rounded-full bg-emergency px-4 py-1.5 text-base font-bold text-navy whitespace-nowrap">
                          {services.featuredBadge}
                        </span>
                      </div>

                      <h3 className="mt-7 font-heading text-[26px] font-extrabold leading-tight text-white sm:text-[32px]">
                        {card.title}
                      </h3>

                      <p className="mt-3 text-[18px] leading-relaxed text-white/90">
                        {card.summary}
                      </p>

                      <ul className="mt-6 space-y-3 border-t border-white/15 pt-6">
                        {card.bullets.map((bullet) => (
                          <li
                            key={bullet}
                            className="flex items-start gap-3 text-base font-medium leading-snug text-white/95"
                          >
                            <CheckBulletIcon className="mt-0.5 h-5 w-5 shrink-0 text-aqua" />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:flex-wrap sm:items-center">
                      <a
                        href={telHref}
                        className="inline-flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-md bg-emergency px-6 text-base font-bold text-navy whitespace-nowrap transition-colors duration-150 hover:bg-emergency-hover active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:w-auto sm:text-[17px]"
                      >
                        <PhoneStrokeIcon className="h-5 w-5 shrink-0" />
                        <span>{services.featuredCallLabel}</span>
                      </a>

                      <Link
                        href={card.href}
                        className="inline-flex min-h-[54px] items-center justify-center gap-2 px-2 text-base font-bold text-white underline decoration-aqua decoration-2 underline-offset-4 transition-colors duration-150 hover:text-aqua focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua sm:justify-start"
                      >
                        <span>{services.featuredLinkLabel}</span>
                        <ArrowRightStrokeIcon className="h-5 w-5 shrink-0 text-aqua" />
                      </Link>
                    </div>
                  </article>
                </div>
              );
            }

            return (
              <div
                key={card.id}
                className={`sr-item ${delayClass} ${spanClass}`}
              >
                <Link
                  href={card.href}
                  className="group flex h-full flex-col justify-between rounded-[20px] border border-[#D6E6F0] bg-white p-6 text-ink transition-[transform,border-color] duration-200 sm:p-7 lg:hover:-translate-y-[6px] lg:hover:border-aqua focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                >
                  <div>
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-aqua text-navy transition-transform duration-200 lg:group-hover:rotate-[4deg]">
                      <ServiceIcon name={card.icon} className="h-7 w-7" />
                    </div>

                    <h3 className="mt-5 font-heading text-[21px] font-extrabold leading-snug text-navy sm:text-[22px]">
                      {card.title}
                    </h3>

                    <p className="mt-2.5 text-base leading-relaxed text-ink">
                      {card.summary}
                    </p>

                    <ul className="mt-5 space-y-2.5 border-t border-[#D6E6F0] pt-5">
                      {card.bullets.map((bullet) => (
                        <li
                          key={bullet}
                          className="flex items-start gap-2.5 text-base leading-snug text-ink"
                        >
                          <CheckBulletIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#0C7489]" />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <span className="mt-6 inline-flex items-center gap-2 text-base font-bold text-navy underline decoration-aqua decoration-2 underline-offset-4">
                    <span>{services.cardActionLabel}</span>
                    <ArrowRightStrokeIcon className="h-5 w-5 shrink-0 text-navy transition-transform duration-150 lg:group-hover:translate-x-1" />
                  </span>
                </Link>
              </div>
            );
          })}
        </div>

        <div className="sr-item sr-delay-6 mt-6 sm:mt-8">
          <div className="flex flex-col gap-6 rounded-[20px] border border-aqua/30 bg-navy p-7 text-white sm:p-9 lg:flex-row lg:items-center lg:justify-between lg:p-10">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-aqua text-navy">
                <InsuranceDocIcon className="h-7 w-7" />
              </div>

              <div className="max-w-2xl space-y-2">
                <h3 className="font-heading text-[22px] font-extrabold leading-snug text-white sm:text-[26px]">
                  {services.insuranceBand.heading}
                </h3>
                <p className="text-base leading-relaxed text-white/90 sm:text-[18px]">
                  {services.insuranceBand.text}
                </p>
              </div>
            </div>

            <div className="shrink-0">
              <Link
                href={services.insuranceBand.ctaHref}
                className="inline-flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-md bg-aqua px-6 text-base font-bold text-navy whitespace-nowrap transition-colors duration-150 hover:bg-aqua-hover active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:w-auto sm:text-[17px]"
              >
                <span>{services.insuranceBand.ctaLabel}</span>
                <ArrowRightStrokeIcon className="h-5 w-5 shrink-0" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
