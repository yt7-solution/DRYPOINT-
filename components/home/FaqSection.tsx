import Link from 'next/link';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { homeContent } from '@/content/home';

export function FaqSection() {
  const { faq } = homeContent;

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="w-full bg-sky py-16 text-ink md:py-24"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="inline-flex items-center justify-center gap-3">
            <span aria-hidden="true" className="h-[2px] w-7 bg-aqua" />
            <p className="text-base font-extrabold tracking-[0.12em] text-[#0C7489]">
              {faq.eyebrow}
            </p>
            <span aria-hidden="true" className="h-[2px] w-7 bg-aqua" />
          </div>

          <h2
            id="faq-heading"
            className="mt-4 font-heading text-[clamp(30px,4vw,46px)] font-extrabold leading-[1.12] tracking-tight text-navy"
          >
            {faq.heading}
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-[18px] leading-relaxed text-[#3F5B73]">
            {faq.intro}
          </p>
        </div>

        <div className="mt-10 space-y-3.5 md:mt-12">
          {faq.items.map((item) => (
            <details
              key={item.question}
              className="group rounded-[16px] border border-[#D6E6F0] bg-white transition-colors open:border-aqua"
            >
              <summary className="flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left font-heading text-lg font-bold leading-snug text-navy focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-aqua sm:px-6 sm:text-[19px] [&::-webkit-details-marker]:hidden">
                <span>{item.question}</span>
                <ChevronDown
                  className="faq-chevron h-5 w-5 shrink-0 text-[#0C7489]"
                  aria-hidden="true"
                />
              </summary>

              <div className="border-t border-[#D6E6F0]/70 px-5 pb-5 pt-3.5 text-base leading-relaxed text-ink sm:px-6 sm:text-[17px]">
                <p>{item.answer}</p>
              </div>
            </details>
          ))}
        </div>

        <div className="mt-8 flex flex-col items-center justify-center gap-2 text-center sm:flex-row sm:gap-3">
          <span className="text-base font-medium text-[#3F5B73]">
            {faq.bookCtaPrompt}
          </span>
          <Link
            href={faq.bookCtaHref}
            className="inline-flex min-h-[44px] items-center gap-1.5 text-base font-bold text-navy underline decoration-aqua decoration-2 underline-offset-4 transition-colors hover:text-navy-hover"
          >
            <span>{faq.bookCtaLabel}</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
