import type { Metadata } from 'next';
import { stubPages } from '@/content/pages';
import { StubPageTemplate } from '@/components/site/StubPageTemplate';

const pageCopy = stubPages.faq;

export const metadata: Metadata = {
  title: pageCopy.metaTitle,
  description: pageCopy.metaDescription,
};

export default function FaqPage() {
  return (
    <StubPageTemplate
      h1={pageCopy.h1}
      intro={pageCopy.intro}
      breadcrumbs={[{ label: pageCopy.breadcrumbLabel }]}
      currentPath="/faq"
    />
  );
}
