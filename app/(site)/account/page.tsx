import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getActiveDamageServices } from '@/lib/services';
import { authContent } from '@/content/auth';
import { AccountDashboard } from '@/components/account/AccountDashboard';

export const metadata: Metadata = {
  title: authContent.accountPage.metaTitle,
  description: authContent.accountPage.metaDescription,
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AccountPage() {
  const services = await getActiveDamageServices();

  return (
    <div className="bg-sky/35 min-h-[70svh]">
      <Suspense
        fallback={
          <div className="mx-auto max-w-5xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
            <div className="h-44 animate-pulse rounded-[20px] bg-sky/70" />
            <div className="h-64 animate-pulse rounded-[20px] bg-sky/50" />
          </div>
        }
      >
        <AccountDashboard services={services} />
      </Suspense>
    </div>
  );
}
