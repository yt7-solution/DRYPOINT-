'use client';
/* eslint-disable @next/next/no-img-element */

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowRight, Phone } from 'lucide-react';
import { homeContent } from '@/content/home';
import {
  formatTelHref,
  isPlaceholderAsset,
  siteConfig,
} from '@/lib/site.config';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

type ScrollTriggerModule = typeof import('gsap/ScrollTrigger').ScrollTrigger;

export default function StackingAbout() {
  const containerRef = useRef<HTMLElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const introHeadingRef = useRef<HTMLDivElement>(null);
  const cardsWrapRef = useRef<HTMLDivElement>(null);
  const cardElementsRef = useRef<(HTMLDivElement | null)[]>([]);
  const cardInnerRef = useRef<(HTMLDivElement | null)[]>([]);
  const cardDimRef = useRef<(HTMLDivElement | null)[]>([]);
  const cardImgRef = useRef<(HTMLImageElement | null)[]>([]);
  const cardContentRef = useRef<(HTMLDivElement | null)[]>([]);
  const outroRef = useRef<HTMLDivElement>(null);
  const outroContentRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLElement>(null);
  const scrollTriggerRef = useRef<ScrollTriggerModule | null>(null);

  const [activeCardIndex, setActiveCardIndex] = useState<number>(0);
  const [isProgressVisible, setIsProgressVisible] = useState<boolean>(false);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});

  useIsomorphicLayoutEffect(() => {
    if (typeof window === 'undefined') return;

    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) {
      return;
    }

    let cancelled = false;
    let mm: ReturnType<(typeof import('gsap'))['default']['matchMedia']> | null =
      null;
    let cleanupListeners: (() => void) | null = null;

    const setup = async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);

      if (cancelled || !containerRef.current) return;

      gsap.registerPlugin(ScrollTrigger);
      scrollTriggerRef.current = ScrollTrigger;

      const cards = cardElementsRef.current.filter(
        (el): el is HTMLDivElement => el !== null
      );
      const intro = introRef.current;
      const introHeading = introHeadingRef.current;
      const outro = outroRef.current;
      const outroContent = outroContentRef.current;
      const totalCards = cards.length;

      if (totalCards === 0 || !intro || !outro) return;

      mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: '(min-width: 769px)',
          isMobile: '(max-width: 768px)',
        },
        (context) => {
          const isMobile = Boolean(context.conditions?.isMobile);
          const prevScale = isMobile ? 0.93 : 0.91;
          const prevYPercent = isMobile ? -2.5 : -3.5;

          // 1. Intro fade, slight lift, and scale down on scroll
          if (introHeading) {
            gsap.to(introHeading, {
              opacity: 0,
              y: -40,
              scale: 0.96,
              ease: 'none',
              scrollTrigger: {
                trigger: intro,
                start: 'top top',
                end: 'bottom top',
                scrub: 1,
                invalidateOnRefresh: true,
              },
            });
          }

          // 2. Card pinning: each card pins at top until Outro reaches top
          cards.forEach((card, i) => {
            ScrollTrigger.create({
              id: `sa-pin-${i}`,
              trigger: card,
              start: 'top top',
              endTrigger: outro,
              end: 'top top',
              pin: true,
              pinSpacing: false,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            });
          });

          // 3. Card 0 initial image zoom settle
          const firstImg = cardImgRef.current[0];
          if (firstImg) {
            gsap.fromTo(
              firstImg,
              { scale: 1.08 },
              {
                scale: 1.0,
                ease: 'none',
                scrollTrigger: {
                  trigger: cards[0],
                  start: 'top bottom',
                  end: 'top top',
                  scrub: 1,
                },
              }
            );
          }

          // 4. Transitions between cards
          for (let i = 1; i < totalCards; i++) {
            const incomingCard = cards[i];
            const incomingImg = cardImgRef.current[i];
            const incomingContent = cardContentRef.current[i];

            const tl = gsap.timeline({
              scrollTrigger: {
                trigger: incomingCard,
                start: 'top bottom',
                end: 'top top',
                scrub: 1,
                invalidateOnRefresh: true,
              },
            });

            const prevInner = cardInnerRef.current[i - 1];
            const prevDim = cardDimRef.current[i - 1];
            if (prevInner) {
              tl.to(
                prevInner,
                {
                  scale: prevScale,
                  yPercent: prevYPercent,
                  ease: 'none',
                },
                0
              );
            }
            if (prevDim) {
              tl.to(prevDim, { opacity: 0.32, ease: 'none' }, 0);
            }

            // Earlier cards recede further to form a layered stack
            for (let j = 0; j < i - 1; j++) {
              const earlierInner = cardInnerRef.current[j];
              const earlierDim = cardDimRef.current[j];
              const depth = i - 1 - j;

              if (earlierInner) {
                tl.to(
                  earlierInner,
                  {
                    scale: Math.max(0.82, prevScale - depth * 0.04),
                    yPercent: prevYPercent - depth * 1.5,
                    ease: 'none',
                  },
                  0
                );
              }
              if (earlierDim) {
                tl.to(
                  earlierDim,
                  {
                    opacity: Math.min(0.58, 0.32 + depth * 0.12),
                    ease: 'none',
                  },
                  0
                );
              }
            }

            if (incomingImg) {
              tl.fromTo(
                incomingImg,
                { scale: 1.12 },
                { scale: 1.0, ease: 'none' },
                0
              );
            }

            if (incomingContent) {
              tl.fromTo(
                incomingContent,
                { opacity: 0.15, y: 35 },
                { opacity: 1, y: 0, ease: 'none' },
                0
              );
            }
          }

          // 5. Outro slides up over the last card
          const lastCardInner = cardInnerRef.current[totalCards - 1];
          const lastCardDim = cardDimRef.current[totalCards - 1];
          if (lastCardInner && outro) {
            const outroTl = gsap.timeline({
              scrollTrigger: {
                trigger: outro,
                start: 'top bottom',
                end: 'top top',
                scrub: 1,
                invalidateOnRefresh: true,
              },
            });

            outroTl.to(
              lastCardInner,
              {
                scale: prevScale,
                yPercent: prevYPercent,
                ease: 'none',
              },
              0
            );

            if (lastCardDim) {
              outroTl.to(lastCardDim, { opacity: 0.35, ease: 'none' }, 0);
            }

            if (outroContent) {
              outroTl.fromTo(
                outroContent,
                { opacity: 0.2, y: 40 },
                { opacity: 1, y: 0, ease: 'none' },
                0
              );
            }
          }

          // 6. Active card tracking & progress dots visibility
          cards.forEach((card, index) => {
            ScrollTrigger.create({
              trigger: card,
              start: 'top center',
              end: 'bottom center',
              onEnter: () => setActiveCardIndex(index),
              onEnterBack: () => setActiveCardIndex(index),
            });
          });

          if (cardsWrapRef.current) {
            ScrollTrigger.create({
              trigger: cardsWrapRef.current,
              start: 'top center',
              endTrigger: outro,
              end: 'top center',
              onEnter: () => setIsProgressVisible(true),
              onLeave: () => setIsProgressVisible(false),
              onEnterBack: () => setIsProgressVisible(true),
              onLeaveBack: () => setIsProgressVisible(false),
            });
          }
        },
        container
      );

      // 7. Image load & resize refresh listeners
      const handleResize = () => {
        ScrollTrigger.refresh();
      };
      window.addEventListener('resize', handleResize);

      const images = container.querySelectorAll('img');
      let loadedCount = 0;
      const totalImgCount = images.length;

      const onImageLoaded = () => {
        loadedCount++;
        if (loadedCount >= totalImgCount) {
          ScrollTrigger.refresh();
        }
      };

      images.forEach((img) => {
        if (img.complete) {
          onImageLoaded();
        } else {
          img.addEventListener('load', onImageLoaded);
          img.addEventListener('error', onImageLoaded);
        }
      });

      cleanupListeners = () => {
        window.removeEventListener('resize', handleResize);
        images.forEach((img) => {
          img.removeEventListener('load', onImageLoaded);
          img.removeEventListener('error', onImageLoaded);
        });
      };
    };

    setup();

    return () => {
      cancelled = true;
      cleanupListeners?.();
      mm?.revert();
    };
  }, []);

  const about = homeContent.about;
  const totalCards = about.cards.length;
  const telHref = formatTelHref(siteConfig.emergencyPhone);

  const handleDotClick = (index: number) => {
    const targetPin = scrollTriggerRef.current?.getById(`sa-pin-${index}`);
    if (targetPin) {
      window.scrollTo({
        top: targetPin.start,
        behavior: 'smooth',
      });
    } else {
      cardElementsRef.current[index]?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="about"
      ref={containerRef}
      className="sa-section"
      aria-label={about.sectionAriaLabel}
    >
      <div ref={introRef} className="sa-intro">
        <div ref={introHeadingRef} className="sa-intro-content">
          <span className="sa-intro-eyebrow">{about.intro.eyebrow}</span>
          <h2 className="sa-intro-heading">{about.intro.heading}</h2>
          <div className="sa-intro-prompt" aria-hidden="true">
            <span>{about.intro.scrollPrompt}</span>
            <ArrowDown className="sa-intro-prompt-icon" aria-hidden="true" />
          </div>
        </div>
      </div>

      <div ref={cardsWrapRef} className="sa-cards-wrap">
        {about.cards.map((card, idx) => {
          const cardNumber = `${String(idx + 1).padStart(2, '0')} / ${String(
            totalCards
          ).padStart(2, '0')}`;
          const imageSrc = siteConfig.ABOUT_IMAGES[idx];
          const showPhoto =
            !isPlaceholderAsset(imageSrc) && !failedImages[idx];

          return (
            <div
              key={card.eyebrow}
              ref={(el) => {
                cardElementsRef.current[idx] = el;
              }}
              className="sa-card"
              data-card-index={idx}
            >
              <div
                ref={(el) => {
                  cardInnerRef.current[idx] = el;
                }}
                className="sa-card-inner"
              >
                <div className="sa-card-img-wrap">
                  {showPhoto && (
                    <>
                      <img
                        ref={(el) => {
                          cardImgRef.current[idx] = el;
                        }}
                        src={imageSrc}
                        alt={card.alt}
                        className="sa-card-img"
                        loading={idx === 0 ? 'eager' : 'lazy'}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [idx]: true }))
                        }
                      />
                      <div className="sa-card-scrim" aria-hidden="true" />
                    </>
                  )}
                </div>

                <div
                  ref={(el) => {
                    cardDimRef.current[idx] = el;
                  }}
                  className="sa-card-dim"
                  aria-hidden="true"
                />

                <header className="sa-card-header">
                  <span className="sa-card-eyebrow">{card.eyebrow}</span>
                  <span className="sa-card-number">{cardNumber}</span>
                </header>

                <div
                  ref={(el) => {
                    cardContentRef.current[idx] = el;
                  }}
                  className="sa-card-content"
                >
                  <h3 className="sa-card-title">{card.title}</h3>
                  <p className="sa-card-text">{card.text}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <nav
        ref={progressRef}
        className={`sa-progress ${isProgressVisible ? 'is-visible' : ''}`}
        aria-label={about.progressAriaLabel}
      >
        {about.cards.map((card, dotIdx) => (
          <button
            key={card.eyebrow}
            type="button"
            className={`sa-progress-dot ${
              activeCardIndex === dotIdx ? 'is-active' : ''
            }`}
            aria-label={`${about.jumpToCardPrefix} ${dotIdx + 1} ${about.jumpToCardSeparator} ${totalCards}`}
            aria-current={activeCardIndex === dotIdx ? 'step' : undefined}
            onClick={() => handleDotClick(dotIdx)}
          />
        ))}
      </nav>

      <div ref={outroRef} className="sa-outro">
        <div ref={outroContentRef} className="sa-outro-content">
          <h2 className="sa-outro-heading">{about.outro.heading}</h2>
          <div className="sa-outro-actions">
            <a href={telHref} className="sa-outro-btn-call">
              <Phone className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{about.outro.callLabel}</span>
            </a>
            <Link href={about.outro.onlineHref} className="sa-outro-btn-online">
              <span>{about.outro.onlineLabel}</span>
              <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
