'use client';
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from 'lucide-react';
import type { DamageServiceItem } from '@/lib/services';
import { isPlaceholderAsset, siteConfig } from '@/lib/site.config';
import { homeContent } from '@/content/home';
import {
  DamageTypeIllustration,
  RingCenterEmblem,
} from '@/components/home/DamageRingIcons';

interface DamageRingSectionProps {
  services: DamageServiceItem[];
}

function getCircularPos(index: number, frontIndex: number, total: number) {
  let diff = (index - frontIndex) % total;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  const abs = Math.abs(diff);
  if (abs === 0) return 'front';
  if (abs === 1) return 'near';
  if (abs === 2) return 'side';
  return 'back';
}

function formatMetaLine(service: DamageServiceItem) {
  const { damageRing } = homeContent;
  if (service.is_emergency) {
    return damageRing.emergencyMetaLabel;
  }
  return `${damageRing.scheduledMetaPrefix} ${service.inspection_minutes} ${damageRing.scheduledMetaSuffix}`;
}

export function DamageRingSection({ services }: DamageRingSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageShellRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);

  const angleRef = useRef<number>(0);
  const targetAngleRef = useRef<number | null>(null);
  const frontRef = useRef<number>(0);
  const autoRef = useRef<boolean>(true);
  const userPausedRef = useRef<boolean>(false);
  const hoverPausedRef = useRef<boolean>(false);
  const inViewRef = useRef<boolean>(true);
  const reduceMotionRef = useRef<boolean>(false);
  const rafIdRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const lastInteractionRef = useRef<number>(0);
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    startAngle: number;
    locked: boolean;
  } | null>(null);

  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [failedPhotos, setFailedPhotos] = useState<Record<string, boolean>>({});

  const total = services.length;
  const step = total > 0 ? 360 / total : 45;

  const syncCardPositions = useCallback(
    (frontIdx: number) => {
      for (let i = 0; i < total; i++) {
        const cardEl = cardRefs.current[i];
        if (!cardEl) continue;
        const pos = getCircularPos(i, frontIdx, total);
        if (cardEl.dataset.pos !== pos) {
          cardEl.dataset.pos = pos;
        }
        const isFront = pos === 'front';
        const links = cardEl.querySelectorAll<HTMLAnchorElement>('a');
        links.forEach((a) => {
          a.tabIndex = isFront ? 0 : -1;
        });
      }
    },
    [total]
  );

  const computeFrontIndex = useCallback(
    (currentAngle: number) => {
      let best = 0;
      let bestZ = -2;
      for (let i = 0; i < total; i++) {
        const rad = ((i * step + currentAngle) * Math.PI) / 180;
        const z = Math.cos(rad);
        if (z > bestZ) {
          bestZ = z;
          best = i;
        }
      }
      return best;
    },
    [step, total]
  );

  const applyRingTransform = useCallback(() => {
    const ringEl = ringRef.current;
    if (!ringEl) return;

    // Single transform write per animation frame
    ringEl.style.transform = `rotateX(-9deg) rotateY(${angleRef.current.toFixed(3)}deg)`;

    const best = computeFrontIndex(angleRef.current);
    if (best !== frontRef.current) {
      frontRef.current = best;
      syncCardPositions(best);
      setActiveIndex(best);
    }
  }, [computeFrontIndex, syncCardPositions]);

  const stopLoop = useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
  }, []);

  const tickRef = useRef<(time: number) => void>(() => {});

  useEffect(() => {
    tickRef.current = (time: number) => {
      if (!inViewRef.current || document.hidden) {
        rafIdRef.current = null;
        return;
      }

      const dt = lastTimeRef.current
        ? Math.min(50, time - lastTimeRef.current)
        : 16;
      lastTimeRef.current = time;

      if (targetAngleRef.current !== null) {
        const diff = targetAngleRef.current - angleRef.current;
        if (Math.abs(diff) < 0.12) {
          angleRef.current = targetAngleRef.current;
          targetAngleRef.current = null;
        } else {
          angleRef.current += diff * Math.min(1, dt * 0.012);
        }
      } else if (
        autoRef.current &&
        !userPausedRef.current &&
        !hoverPausedRef.current &&
        !dragRef.current?.locked &&
        !reduceMotionRef.current
      ) {
        angleRef.current -= dt * 0.011;
      }

      applyRingTransform();

      const shouldContinue =
        targetAngleRef.current !== null ||
        Boolean(dragRef.current?.locked) ||
        (autoRef.current &&
          !userPausedRef.current &&
          !hoverPausedRef.current &&
          !reduceMotionRef.current);

      if (shouldContinue) {
        rafIdRef.current = requestAnimationFrame(tickRef.current);
      } else {
        rafIdRef.current = null;
      }
    };
  }, [applyRingTransform]);

  const startLoop = useCallback(() => {
    if (rafIdRef.current !== null || !inViewRef.current || document.hidden) {
      return;
    }
    lastTimeRef.current = 0;
    rafIdRef.current = requestAnimationFrame((t) => tickRef.current(t));
  }, []);

  const scheduleAutoResume = useCallback(
    (delayMs: number) => {
      if (resumeTimerRef.current) {
        clearTimeout(resumeTimerRef.current);
      }
      resumeTimerRef.current = setTimeout(() => {
        if (
          !userPausedRef.current &&
          !hoverPausedRef.current &&
          !dragRef.current?.locked &&
          !reduceMotionRef.current
        ) {
          autoRef.current = true;
          startLoop();
        }
      }, delayMs);
    },
    [startLoop]
  );

  const goToIndex = useCallback(
    (targetIdx: number) => {
      if (total === 0) return;
      const normalizedIdx = ((targetIdx % total) + total) % total;
      const desired = -normalizedIdx * step;
      const currentMod = ((angleRef.current % 360) + 360) % 360;
      const desiredMod = ((desired % 360) + 360) % 360;
      let delta = desiredMod - currentMod;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;

      lastInteractionRef.current = performance.now();

      if (reduceMotionRef.current) {
        angleRef.current += delta;
        targetAngleRef.current = null;
        applyRingTransform();
        return;
      }

      targetAngleRef.current = angleRef.current + delta;
      startLoop();
      if (!userPausedRef.current) {
        scheduleAutoResume(2400);
      }
    },
    [applyRingTransform, scheduleAutoResume, startLoop, step, total]
  );

  const stepBy = useCallback(
    (direction: -1 | 1) => {
      goToIndex(frontRef.current + direction);
    },
    [goToIndex]
  );

  const togglePlayPause = useCallback(() => {
    const nextPlaying = !isPlaying;
    setIsPlaying(nextPlaying);
    userPausedRef.current = !nextPlaying;
    autoRef.current = nextPlaying && !reduceMotionRef.current;
    lastInteractionRef.current = performance.now();
    if (nextPlaying) {
      hoverPausedRef.current = false;
      startLoop();
    } else {
      stopLoop();
    }
  }, [isPlaying, startLoop, stopLoop]);

  // Initial card angle placement, fit scaling, IntersectionObserver, visibility, and watchdog
  useEffect(() => {
    const sectionEl = sectionRef.current;
    const stageEl = stageRef.current;
    if (!sectionEl || !stageEl || total === 0) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    reduceMotionRef.current = reduce;
    if (reduce) {
      autoRef.current = false;
      userPausedRef.current = true;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsPlaying(false);
    }

    // Place each card at its fixed perimeter angle once
    for (let i = 0; i < total; i++) {
      const cardEl = cardRefs.current[i];
      if (cardEl) {
        cardEl.style.setProperty('--card-angle', `${i * step}deg`);
      }
    }

    frontRef.current = 0;
    syncCardPositions(0);
    applyRingTransform();

    const fit = () => {
      const width = sectionEl.clientWidth;
      if (width < 768) {
        const mobileScale = Math.min(1, Math.max(0.84, width / 385));
        stageEl.style.setProperty('--dr-scale', mobileScale.toFixed(3));
      } else {
        const desktopScale = Math.min(1, Math.max(0.66, width / 1120));
        stageEl.style.setProperty('--dr-scale', desktopScale.toFixed(3));
      }
    };

    fit();
    window.addEventListener('resize', fit);

    // IntersectionObserver pauses rAF offscreen and restarts cleanly on re-entry
    const io = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = entry.isIntersecting;
        if (entry.isIntersecting) {
          if (
            !userPausedRef.current &&
            !hoverPausedRef.current &&
            !reduceMotionRef.current
          ) {
            autoRef.current = true;
            startLoop();
          }
        } else {
          stopLoop();
        }
      },
      { threshold: 0.05 }
    );
    io.observe(sectionEl);

    const onVisibility = () => {
      if (document.hidden) {
        stopLoop();
      } else if (
        inViewRef.current &&
        !userPausedRef.current &&
        !hoverPausedRef.current &&
        !reduceMotionRef.current
      ) {
        autoRef.current = true;
        startLoop();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    const onWindowBlur = () => {
      dragRef.current = null;
      hoverPausedRef.current = false;
    };
    window.addEventListener('blur', onWindowBlur);

    // Watchdog guarantees autoplay resumes after scrolling or interrupted touch gestures
    const watchdog = setInterval(() => {
      if (
        inViewRef.current &&
        !document.hidden &&
        !userPausedRef.current &&
        !hoverPausedRef.current &&
        !dragRef.current &&
        !reduceMotionRef.current &&
        performance.now() - lastInteractionRef.current > 2400
      ) {
        autoRef.current = true;
        startLoop();
      }
    }, 1500);

    if (!reduce) {
      startLoop();
    }

    return () => {
      window.removeEventListener('resize', fit);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onWindowBlur);
      io.disconnect();
      clearInterval(watchdog);
      if (resumeTimerRef.current) {
        clearTimeout(resumeTimerRef.current);
      }
      stopLoop();
    };
  }, [applyRingTransform, startLoop, step, stopLoop, syncCardPositions, total]);

  // Pointer & drag handlers with vertical scroll preservation (touch-action: pan-y)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('a, button')) return;
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startAngle: angleRef.current,
      locked: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;

    if (!drag.locked) {
      // Vertical scroll gesture: release immediately so page scrolls naturally and autoplay never stalls
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
        dragRef.current = null;
        return;
      }

      // Horizontal drag intent confirmed
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.15) {
        drag.locked = true;
        targetAngleRef.current = null;
        autoRef.current = false;
        try {
          stageShellRef.current?.setPointerCapture(e.pointerId);
        } catch {
          // Pointer capture may not be active on synthetic events
        }
        startLoop();
      } else {
        return;
      }
    }

    angleRef.current = drag.startAngle + dx * 0.35;
    lastInteractionRef.current = performance.now();
    applyRingTransform();
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;

    const wasLocked = drag.locked;
    dragRef.current = null;
    lastInteractionRef.current = performance.now();

    if (wasLocked) {
      try {
        if (stageShellRef.current?.hasPointerCapture(e.pointerId)) {
          stageShellRef.current.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore if capture was already released
      }
      scheduleAutoResume(2200);
    } else if (!userPausedRef.current && !reduceMotionRef.current) {
      scheduleAutoResume(350);
    }
  };

  const handlePointerCancel = () => {
    // Critical mobile fix: pointercancel fires when browser takes over for vertical scrolling
    dragRef.current = null;
    hoverPausedRef.current = false;
    if (!userPausedRef.current && !reduceMotionRef.current) {
      autoRef.current = true;
      startLoop();
    }
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && !reduceMotionRef.current) {
      hoverPausedRef.current = true;
      stopLoop();
    }
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse') {
      hoverPausedRef.current = false;
      if (
        !userPausedRef.current &&
        !reduceMotionRef.current &&
        !dragRef.current
      ) {
        autoRef.current = true;
        startLoop();
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepBy(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepBy(1);
    } else if (
      e.key === ' ' &&
      !(e.target as HTMLElement).closest('a, button')
    ) {
      e.preventDefault();
      togglePlayPause();
    }
  };

  if (total === 0) {
    return null;
  }

  const activeService = services[activeIndex] ?? services[0];
  const { damageRing } = homeContent;

  return (
    <section
      id="what-we-handle"
      ref={sectionRef}
      aria-label={damageRing.sectionAriaLabel}
      onKeyDown={handleKeyDown}
      tabIndex={-1}
      className="dr-section py-14 md:py-20"
    >
      <div className="dr-glow" aria-hidden="true" />

      {/* Header row (max-width 1280px) */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <p className="text-sm font-extrabold tracking-[0.14em] text-aqua sm:text-base">
              {damageRing.eyebrow}
            </p>
            <h2 className="mt-3 font-heading text-[clamp(28px,4vw,46px)] font-extrabold leading-[1.1] tracking-tight text-white">
              {damageRing.heading}
            </h2>
          </div>

          <Link
            href={damageRing.allServicesHref}
            className="group inline-flex min-h-[44px] items-center gap-2 self-start text-base font-bold text-white underline decoration-aqua decoration-2 underline-offset-4 transition-colors hover:text-aqua focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aqua md:self-end md:text-[17px]"
          >
            <span>{damageRing.allServicesLabel}</span>
            <ArrowRight
              className="h-5 w-5 shrink-0 text-aqua transition-transform duration-150 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>

      {/* 3D Ring Stage */}
      <div
        ref={stageShellRef}
        className="dr-stage-shell mt-4 md:mt-6"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerCancel}
        onLostPointerCapture={handlePointerCancel}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
      >
        <div className="dr-edge-left" aria-hidden="true" />
        <div className="dr-edge-right" aria-hidden="true" />

        <RingCenterEmblem />

        <div ref={stageRef} className="dr-stage">
          <div ref={ringRef} className="dr-ring">
            {services.map((service, idx) => {
              const photoUrl = siteConfig.DAMAGE_IMAGES[service.slug];
              const hasPhoto =
                !isPlaceholderAsset(photoUrl) && !failedPhotos[service.slug];
              const pos = getCircularPos(idx, activeIndex, total);

              return (
                <article
                  key={service.slug}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  data-pos={pos}
                  onClick={() => {
                    if (frontRef.current !== idx) {
                      goToIndex(idx);
                    }
                  }}
                  className="dr-card"
                >
                  <div className="dr-card-art">
                    {hasPhoto ? (
                      <>
                        <img
                          src={photoUrl}
                          alt={service.name}
                          className="dr-card-photo"
                          loading={idx === 0 ? 'eager' : 'lazy'}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedPhotos((prev) => ({
                              ...prev,
                              [service.slug]: true,
                            }))
                          }
                        />
                        <div
                          className="dr-card-photo-scrim"
                          aria-hidden="true"
                        />
                      </>
                    ) : (
                      <div className="dr-card-drawn">
                        <svg
                          viewBox="0 0 220 220"
                          fill="none"
                          aria-hidden="true"
                          className="dr-card-ripples"
                        >
                          <circle
                            cx="110"
                            cy="90"
                            r="42"
                            stroke="rgba(20, 184, 212, 0.22)"
                            strokeWidth="1.5"
                          />
                          <circle
                            cx="110"
                            cy="90"
                            r="70"
                            stroke="rgba(20, 184, 212, 0.14)"
                            strokeWidth="1.25"
                          />
                          <circle
                            cx="110"
                            cy="90"
                            r="98"
                            stroke="rgba(20, 184, 212, 0.08)"
                            strokeWidth="1"
                          />
                        </svg>

                        <div className="dr-card-icon-wrap">
                          <DamageTypeIllustration
                            slug={service.slug}
                            className="h-14 w-14 md:h-[68px] md:w-[68px]"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="dr-card-body">
                    <span className="dr-card-meta">
                      {formatMetaLine(service)}
                    </span>
                    <h3 className="dr-card-title">{service.name}</h3>
                    <p className="dr-card-desc">{service.description}</p>
                    <div className="dr-card-actions">
                      <Link
                        href={`/request-help?type=${encodeURIComponent(
                          service.slug
                        )}`}
                        tabIndex={pos === 'front' ? 0 : -1}
                        className="dr-card-cta"
                      >
                        {damageRing.helpButtonLabel}
                      </Link>
                      <Link
                        href={`/services/${service.slug}`}
                        tabIndex={pos === 'front' ? 0 : -1}
                        className="dr-card-details-link"
                      >
                        {damageRing.detailsLinkLabel}
                      </Link>
                    </div>
                  </div>

                  <div className="dr-card-dim" aria-hidden="true" />
                </article>
              );
            })}
          </div>
        </div>
      </div>

      {/* Active Tag + Controls Bar (Arrows, Play/Pause, Dots) */}
      <div className="relative z-10 mx-auto mt-3 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-4">
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center">
            <span className="font-mono text-sm font-semibold tabular-nums text-aqua">
              {String(activeIndex + 1).padStart(2, '0')} /{' '}
              {String(total).padStart(2, '0')}
            </span>
            <span aria-hidden="true" className="text-white/40">
              &middot;
            </span>
            <span className="font-heading text-base font-bold text-white sm:text-lg">
              {activeService.name}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => stepBy(-1)}
              aria-label={damageRing.prevAriaLabel}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-aqua/40 bg-navy-hover text-white transition-colors hover:border-aqua hover:bg-aqua hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={togglePlayPause}
              aria-label={
                isPlaying
                  ? damageRing.pauseAriaLabel
                  : damageRing.playAriaLabel
              }
              aria-pressed={!isPlaying}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-aqua/40 bg-navy-hover px-4 text-sm font-bold text-white transition-colors hover:border-aqua hover:bg-aqua hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{damageRing.pauseLabel}</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{damageRing.playLabel}</span>
                </>
              )}
            </button>

            <div
              role="tablist"
              aria-label={damageRing.sectionAriaLabel}
              className="flex items-center gap-2 px-1"
            >
              {services.map((service, dotIdx) => {
                const isActive = dotIdx === activeIndex;
                return (
                  <button
                    key={service.slug}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`${damageRing.dotAriaPrefix} ${service.name}`}
                    onClick={() => goToIndex(dotIdx)}
                    className={`h-2.5 rounded-full transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua ${
                      isActive
                        ? 'w-7 bg-aqua'
                        : 'w-2.5 bg-white/35 hover:bg-white/75'
                    }`}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => stepBy(1)}
              aria-label={damageRing.nextAriaLabel}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-aqua/40 bg-navy-hover text-white transition-colors hover:border-aqua hover:bg-aqua hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Mobile Details Panel below the compact rotating ring (< 768px) */}
        <div
          aria-live="polite"
          className="mt-6 rounded-[20px] border border-aqua/30 bg-[#0F2F52] p-5 text-left md:hidden"
        >
          <p className="text-[15px] font-bold tracking-wide text-aqua [font-variant-caps:all-small-caps]">
            {formatMetaLine(activeService)}
          </p>
          <h3 className="mt-1.5 font-heading text-[22px] font-bold leading-snug text-white">
            {activeService.name}
          </h3>
          <p className="mt-2 text-base leading-relaxed text-white/85">
            {activeService.description}
          </p>

          <div className="mt-5 flex flex-col gap-3">
            <Link
              href={`/request-help?type=${encodeURIComponent(
                activeService.slug
              )}`}
              className="inline-flex min-h-[52px] w-full items-center justify-center rounded-md bg-aqua px-5 text-base font-bold text-navy transition-colors hover:bg-aqua-hover active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {damageRing.helpButtonLabel}
            </Link>
            <Link
              href={`/services/${activeService.slug}`}
              className="inline-flex min-h-[52px] w-full items-center justify-center rounded-md border-2 border-white bg-transparent px-5 text-base font-bold text-white transition-colors hover:bg-white hover:text-navy active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua"
            >
              {damageRing.detailsLinkLabel}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
