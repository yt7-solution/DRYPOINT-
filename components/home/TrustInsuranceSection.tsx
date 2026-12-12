import { Check, FileText } from 'lucide-react';
import { homeContent } from '@/content/home';
import { samplePlaceholders } from '@/content/placeholders';
import { OnlineHelpButton } from '@/components/ui/BrandButton';

export function TrustInsuranceSection() {
  const { trustInsurance } = homeContent;

  return (
    <section
      id="trust"
      aria-labelledby="trust-insurance-heading"
      className="w-full bg-white py-16 text-ink md:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-3">
              <span
                aria-hidden="true"
                className="h-[3px] w-7 shrink-0 bg-aqua"
              />
              <p className="text-base font-extrabold tracking-[0.12em] text-[#0C7489]">
                {trustInsurance.eyebrow}
              </p>
            </div>

            <h2
              id="trust-insurance-heading"
              className="mt-4 font-heading text-[clamp(30px,4vw,46px)] font-extrabold leading-[1.12] tracking-tight text-navy"
            >
              {trustInsurance.heading}
            </h2>

            <p className="mt-4 max-w-xl text-[18px] leading-relaxed text-[#3F5B73]">
              {trustInsurance.intro}
            </p>

            <ul className="mt-7 space-y-3.5">
              {trustInsurance.checks.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-base font-medium leading-snug text-ink sm:text-[17px]"
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-aqua/20 text-navy">
                    <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8">
              <OnlineHelpButton
                label={trustInsurance.ctaLabel}
                href={trustInsurance.ctaHref}
                showIcon
              />
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
              {samplePlaceholders.sampleDocuments.map((doc) => (
                <article
                  key={doc.title}
                  className="relative flex min-h-[196px] flex-col justify-between overflow-hidden rounded-[20px] border border-[#D6E6F0] bg-sky/45 p-6"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex select-none items-center justify-center -rotate-[24deg] font-heading text-3xl font-extrabold tracking-[0.22em] text-navy/[0.08]"
                  >
                    {samplePlaceholders.sampleWatermark}
                  </span>

                  <div className="relative z-10 flex items-start justify-between gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-aqua/40 bg-white text-navy">
                      <FileText className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="text-xs font-bold tracking-wider uppercase text-[#0C7489]">
                      {samplePlaceholders.sampleWatermark}
                    </span>
                  </div>

                  <div className="relative z-10 mt-5 space-y-1.5">
                    <h3 className="font-heading text-lg font-bold leading-snug text-navy">
                      {doc.title}
                    </h3>
                    <p className="text-sm leading-snug text-[#3F5B73]">
                      {doc.subtitle}
                    </p>
                  </div>

                  <div className="relative z-10 mt-4 border-t border-[#D6E6F0] pt-3">
                    <p className="text-xs font-semibold text-navy/75">
                      {doc.refLabel}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
