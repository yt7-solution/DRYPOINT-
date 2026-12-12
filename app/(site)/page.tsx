import { Suspense } from 'react';
import { HomeHero } from '@/components/home/HomeHero';
import { TrustMarquee } from '@/components/home/TrustMarquee';
import StackingAbout from '@/components/home/StackingAbout';
import { ServicesSection } from '@/components/home/ServicesSection';
import { ProcessHeadingBand } from '@/components/home/ProcessHeadingBand';
import { ProcessVideoBand } from '@/components/home/ProcessVideoBand';
import { DamageRingSection } from '@/components/home/DamageRingSection';
import { ProcessStepsSection } from '@/components/home/ProcessStepsSection';
import { TrustInsuranceSection } from '@/components/home/TrustInsuranceSection';
import { FaqSection } from '@/components/home/FaqSection';
import { HelpRequestSection } from '@/components/forms/HelpRequestSection';
import { FinalCtaBand } from '@/components/home/FinalCtaBand';
import { getActiveDamageServices } from '@/lib/services';

export default async function HomePage() {
  const damageServices = await getActiveDamageServices();

  return (
    <>
      <HomeHero />
      <TrustMarquee />
      <StackingAbout />
      <ServicesSection />
      <ProcessHeadingBand />
      <ProcessVideoBand />
      <DamageRingSection services={damageServices} />
      <ProcessStepsSection />
      <TrustInsuranceSection />
      <FaqSection />
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="h-[440px] animate-pulse rounded-[20px] bg-sky/60" />
          </div>
        }
      >
        <HelpRequestSection
          services={damageServices}
          sectionId="contact"
          background="white"
          showBookingShortcut
        />
      </Suspense>
      <FinalCtaBand />
    </>
  );
}
