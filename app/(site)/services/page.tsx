import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { serviceStubs, sharedPageContent, stubPages } from '@/content/pages';
import { StubPageTemplate } from '@/components/site/StubPageTemplate';

const pageCopy = stubPages.services;

export const metadata: Metadata = {
  title: pageCopy.metaTitle,
  description: pageCopy.metaDescription,
};

export default function ServicesPage() {
  return (
    <StubPageTemplate
      h1={pageCopy.h1}
      intro={pageCopy.intro}
      breadcrumbs={[{ label: pageCopy.breadcrumbLabel }]}
      currentPath="/services"
    >
      <div className="space-y-6">
        <h2 className="font-heading text-2xl font-bold text-navy">
          {sharedPageContent.servicesSection.listHeading}
        </h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {serviceStubs.map((service) => (
            <Link
              key={service.slug}
              href={`/services/${service.slug}`}
              className="group flex flex-col justify-between rounded-md border border-navy/15 bg-white p-6 transition-colors hover:border-aqua focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua"
            >
              <div className="space-y-2.5">
                <h3 className="font-heading text-xl font-bold text-navy">
                  {service.title}
                </h3>
                <p className="text-base leading-relaxed text-ink/85">
                  {service.summary}
                </p>
              </div>

              <span className="mt-6 inline-flex items-center gap-1.5 text-base font-bold text-navy underline decoration-aqua decoration-2 underline-offset-4">
                <span>{sharedPageContent.servicesSection.viewDetailsLabel}</span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </StubPageTemplate>
  );
}
