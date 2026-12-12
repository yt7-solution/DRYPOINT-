import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import {
  getServiceStubBySlug,
  serviceStubs,
  sharedPageContent,
  stubPages,
} from '@/content/pages';
import { StubPageTemplate } from '@/components/site/StubPageTemplate';

interface ServiceDetailPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return serviceStubs.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({
  params,
}: ServiceDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = getServiceStubBySlug(slug);

  if (!service) {
    return {
      title: stubPages.services.metaTitle,
    };
  }

  return {
    title: service.title,
    description: service.summary,
  };
}

export default async function ServiceDetailPage({
  params,
}: ServiceDetailPageProps) {
  const { slug } = await params;
  const service = getServiceStubBySlug(slug);

  if (!service) {
    notFound();
  }

  return (
    <StubPageTemplate
      h1={service.title}
      intro={service.intro}
      breadcrumbs={[
        { label: stubPages.services.breadcrumbLabel, href: '/services' },
        { label: service.title },
      ]}
      currentPath={`/services/${service.slug}`}
    >
      <div className="space-y-6">
        <p className="max-w-2xl text-base leading-relaxed text-ink">
          {service.summary}
        </p>
        <Link
          href="/services"
          className="inline-flex min-h-[44px] items-center gap-2 text-base font-bold text-navy underline decoration-aqua decoration-2 underline-offset-4 hover:text-navy-hover"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{sharedPageContent.servicesSection.backLabel}</span>
        </Link>
      </div>
    </StubPageTemplate>
  );
}
