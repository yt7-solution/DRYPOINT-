import type { Metadata } from 'next';
import { stubPages } from '@/content/pages';
import { StubPageTemplate } from '@/components/site/StubPageTemplate';

const pageCopy = stubPages.terms;

export const metadata: Metadata = {
  title: pageCopy.metaTitle,
  description: pageCopy.metaDescription,
};

export default function TermsPage() {
  return (
    <StubPageTemplate
      h1={pageCopy.h1}
      intro={pageCopy.intro}
      breadcrumbs={[{ label: pageCopy.breadcrumbLabel }]}
      currentPath="/terms"
    />
  );
}
