import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { sharedPageContent, stubPages } from '@/content/pages';
import { getActiveDamageServices } from '@/lib/services';
import { getNowInTimeZone } from '@/lib/dates';
import { HelpRequestSection } from '@/components/forms/HelpRequestSection';
import { InspectionBookingSection } from '@/components/forms/InspectionBookingSection';
import { FinalCtaBand } from '@/components/home/FinalCtaBand';

import { createSupabaseAnonClient } from '@/lib/supabase/anon';

const pageCopy = stubPages['request-help'];

export const metadata: Metadata = {
  title: pageCopy.metaTitle,
  description: pageCopy.metaDescription,
};

export const dynamic = 'force-dynamic';

async function getCompanyTimeZone(): Promise<string> {
  const supabase = createSupabaseAnonClient();
  if (!supabase) return 'America/Chicago';
  try {
    const { data } = await supabase
      .from('company_settings')
      .select('time_zone')
      .limit(1)
      .maybeSingle();
    if (
      data &&
      typeof data.time_zone === 'string' &&
      data.time_zone.trim().length > 0
    ) {
      return data.time_zone.trim();
    }
  } catch {
    // Fall back silently to default company timezone
  }
  return 'America/Chicago';
}

export default async function RequestHelpPage() {
  const [services, companyTimeZone] = await Promise.all([
    getActiveDamageServices(),
    getCompanyTimeZone(),
  ]);
  const initialTodayStr = getNowInTimeZone(companyTimeZone).dateStr;

  return (
    <div className="bg-white">
      <section className="border-b border-navy/10 bg-sky">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-14 lg:px-8">
          <nav
            aria-label={sharedPageContent.breadcrumbAriaLabel}
            className="mb-5"
          >
            <ol className="flex flex-wrap items-center gap-1.5 text-sm font-medium text-ink/80">
              <li>
                <Link
                  href="/"
                  className="text-navy underline decoration-aqua decoration-2 underline-offset-4 transition-colors hover:text-navy-hover"
                >
                  {sharedPageContent.homeBreadcrumb}
                </Link>
              </li>
              <li className="inline-flex items-center gap-1.5">
                <ChevronRight
                  className="h-4 w-4 shrink-0 text-navy/45"
                  aria-hidden="true"
                />
                <span aria-current="page" className="font-semibold text-navy">
                  {pageCopy.breadcrumbLabel}
                </span>
              </li>
            </ol>
          </nav>

          <h1 className="max-w-3xl font-heading text-3xl font-extrabold tracking-tight text-navy sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12]">
            {pageCopy.h1}
          </h1>

          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink">
            {pageCopy.intro}
          </p>
        </div>
      </section>

      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="h-[460px] animate-pulse rounded-[20px] bg-sky/60" />
          </div>
        }
      >
        <HelpRequestSection
          services={services}
          sectionId="request-form"
          background="white"
          showBookingShortcut
        />
      </Suspense>

      <Suspense
        fallback={
          <div className="bg-sky py-16">
            <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
              <div className="h-[420px] animate-pulse rounded-[20px] bg-white/80" />
            </div>
          </div>
        }
      >
        <InspectionBookingSection
          services={services}
          initialTodayStr={initialTodayStr}
        />
      </Suspense>

      <FinalCtaBand />
    </div>
  );
}
