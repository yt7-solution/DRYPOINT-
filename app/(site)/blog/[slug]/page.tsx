import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import {
  blogStubs,
  getBlogStubBySlug,
  sharedPageContent,
  stubPages,
} from '@/content/pages';
import { StubPageTemplate } from '@/components/site/StubPageTemplate';

interface BlogArticlePageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return blogStubs.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: BlogArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getBlogStubBySlug(slug);

  if (!article) {
    return {
      title: stubPages.blog.metaTitle,
    };
  }

  return {
    title: article.title,
    description: article.summary,
  };
}

export default async function BlogArticlePage({
  params,
}: BlogArticlePageProps) {
  const { slug } = await params;
  const article = getBlogStubBySlug(slug);

  if (!article) {
    notFound();
  }

  return (
    <StubPageTemplate
      h1={article.title}
      intro={article.intro}
      breadcrumbs={[
        { label: stubPages.blog.breadcrumbLabel, href: '/blog' },
        { label: article.title },
      ]}
      currentPath={`/blog/${article.slug}`}
    >
      <div className="space-y-6">
        <p className="text-sm font-semibold text-navy/70">{article.category}</p>
        <p className="max-w-2xl text-base leading-relaxed text-ink">
          {article.summary}
        </p>
        <Link
          href="/blog"
          className="inline-flex min-h-[44px] items-center gap-2 text-base font-bold text-navy underline decoration-aqua decoration-2 underline-offset-4 hover:text-navy-hover"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{sharedPageContent.blogSection.backLabel}</span>
        </Link>
      </div>
    </StubPageTemplate>
  );
}
