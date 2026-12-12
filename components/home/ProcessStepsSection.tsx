'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { homeContent } from '@/content/home';
import { ProcessStepSvg } from '@/components/home/ProcessStepsIcons';

export function ProcessStepsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      return;
    }

    // Apply hidden/animated start state only after hydration so SSR HTML stays visible if JS fails
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHydrated(true);

    const nodes = stepRefs.current.filter(
      (el): el is HTMLDivElement => el !== null
    );
    if (nodes.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting) {
            el.classList.add('in');
            el.classList.add('was-in');
            el.removeAttribute('data-leave');
          } else {
            el.classList.remove('in');
            el.classList.add('was-in');
            const rootTop = entry.rootBounds?.top ?? 0;
            el.setAttribute(
              'data-leave',
              entry.boundingClientRect.top < rootTop ? 'past' : 'upcoming'
            );
          }
        });
      },
      {
        threshold: 0.25,
        rootMargin: '-8% 0px',
      }
    );

    nodes.forEach((node) => observer.observe(node));

    return () => {
      observer.disconnect();
    };
  }, []);

  const { processSteps } = homeContent;
  const totalSteps = processSteps.steps.length;

  return (
    <section
      id="process"
      ref={sectionRef}
      aria-labelledby="process-steps-heading"
      className="scroll-mt-20 w-full bg-sky py-16 text-ink md:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-3">
            <span aria-hidden="true" className="h-[3px] w-7 shrink-0 bg-aqua" />
            <p className="text-base font-extrabold tracking-[0.12em] text-[#0C7489]">
              {processSteps.eyebrow}
            </p>
          </div>

          <h2
            id="process-steps-heading"
            className="mt-4 font-heading text-[clamp(30px,4vw,48px)] font-extrabold leading-[1.12] tracking-tight text-navy"
          >
            {processSteps.heading}
          </h2>
        </div>

        <ol
          className={`mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8 ${
            hydrated ? 'ps-hydrated' : ''
          }`}
        >
          {processSteps.steps.map((step, index) => {
            const hasDesktopRightConnector = index % 3 !== 2;
            const hasMobileBottomConnector = index < totalSteps - 1;
            const delayStyle = {
              '--ps-delay': `${index * 90}ms`,
            } as CSSProperties;

            return (
              <li key={step.number} className="relative">
                <div
                  ref={(el) => {
                    stepRefs.current[index] = el;
                  }}
                  style={delayStyle}
                  className="ps-step relative flex h-full items-stretch gap-4 lg:block"
                >
                  {/* Mobile vertical timeline node + 3px aqua connector */}
                  <div
                    aria-hidden="true"
                    className="relative flex w-10 shrink-0 flex-col items-center lg:hidden"
                  >
                    <span className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-aqua bg-navy font-heading text-sm font-extrabold tabular-nums text-aqua">
                      {step.number}
                    </span>

                    {hasMobileBottomConnector && (
                      <span className="relative my-1.5 w-[3px] flex-1 overflow-hidden rounded-full bg-aqua/20">
                        <span className="ps-connector-mobile-fill absolute inset-0 bg-aqua" />
                      </span>
                    )}
                  </div>

                  {/* Step Card */}
                  <article className="ps-step-card relative flex w-full flex-1 flex-col justify-between rounded-[20px] border border-aqua/25 bg-navy p-6 text-white sm:p-7">
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <div className="ps-icon-tile flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-aqua/35 bg-[#0F2F52] text-aqua lg:h-[72px] lg:w-[72px]">
                          <ProcessStepSvg
                            name={step.icon}
                            className="h-8 w-8 lg:h-9 lg:w-9"
                          />
                        </div>

                        <span
                          aria-hidden="true"
                          className="font-heading text-[48px] font-extrabold leading-none tabular-nums text-aqua/40 lg:text-[56px]"
                        >
                          {step.number}
                        </span>
                      </div>

                      <h3 className="mt-6 font-heading text-[22px] font-bold leading-snug text-white">
                        {step.title}
                      </h3>

                      <p className="mt-2.5 text-base leading-relaxed text-white/[0.82]">
                        {step.description}
                      </p>
                    </div>

                    <div className="mt-6 pt-1">
                      <span className="inline-flex items-center rounded-md border border-aqua/75 px-3 py-1.5 text-sm font-semibold text-aqua">
                        {step.chip}
                      </span>
                    </div>
                  </article>

                  {/* Desktop horizontal connector line spanning gap between grid columns */}
                  {hasDesktopRightConnector && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-8 top-1/2 hidden h-[3px] w-8 -translate-y-1/2 overflow-hidden bg-aqua/20 lg:block"
                    >
                      <span className="ps-connector-desktop-fill block h-full w-full bg-aqua" />
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
