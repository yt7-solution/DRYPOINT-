import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { sharedPageContent } from '@/content/pages';
import {
  EmergencyCallButton,
  OnlineHelpButton,
  SecondaryButton,
} from '@/components/ui/BrandButton';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface StubPageTemplateProps {
  h1: string;
  intro: string;
  breadcrumbs: BreadcrumbItem[];
  currentPath?: string;
  children?: React.ReactNode;
}

export function StubPageTemplate({
  h1,
  intro,
  breadcrumbs,
  currentPath,
  children,
}: StubPageTemplateProps) {
  const fullBreadcrumbs: BreadcrumbItem[] = [
    { label: sharedPageContent.homeBreadcrumb, href: '/' },
    ...breadcrumbs,
  ];

  const secondaryHref =
    currentPath === '/emergency'
      ? sharedPageContent.ctaBand.alternateSecondaryHref
      : sharedPageContent.ctaBand.secondaryHref;
  const secondaryLabel =
    currentPath === '/emergency'
      ? sharedPageContent.ctaBand.alternateSecondaryLabel
      : sharedPageContent.ctaBand.secondaryLabel;

  return (
    <div className="bg-white">
      <section className="border-b border-navy/10 bg-sky">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
          <nav
            aria-label={sharedPageContent.breadcrumbAriaLabel}
            className="mb-6"
          >
            <ol className="flex flex-wrap items-center gap-1.5 text-sm font-medium text-ink/80">
              {fullBreadcrumbs.map((crumb, index) => {
                const isLast = index === fullBreadcrumbs.length - 1;
                return (
                  <li key={`${crumb.label}-${index}`} className="inline-flex items-center gap-1.5">
                    {index > 0 && (
                      <ChevronRight
                        className="h-4 w-4 shrink-0 text-navy/45"
                        aria-hidden="true"
                      />
                    )}
                    {isLast || !crumb.href ? (
                      <span
                        aria-current={isLast ? 'page' : undefined}
                        className="font-semibold text-navy"
                      >
                        {crumb.label}
                      </span>
                    ) : (
                      <Link
                        href={crumb.href}
                        className="text-navy underline decoration-aqua decoration-2 underline-offset-4 transition-colors hover:text-navy-hover"
                      >
                        {crumb.label}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>

          <h1 className="max-w-3xl font-heading text-3xl font-extrabold tracking-tight text-navy sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12]">
            {h1}
          </h1>

          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink">
            {intro}
          </p>
        </div>
      </section>

      {children && (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          {children}
        </section>
      )}

      <section className="bg-navy text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-3">
              <h2 className="font-heading text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {sharedPageContent.ctaBand.heading}
              </h2>
              <p className="text-base leading-relaxed text-white/85 sm:text-lg">
                {sharedPageContent.ctaBand.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <EmergencyCallButton label={sharedPageContent.ctaBand.callLabel} />
              {currentPath !== '/request-help' && (
                <OnlineHelpButton label={sharedPageContent.ctaBand.onlineLabel} />
              )}
              <SecondaryButton
                label={secondaryLabel}
                href={secondaryHref}
                tone="on-dark"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
