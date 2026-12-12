import { navigationContent } from '@/content/navigation';
import { AuthProvider } from '@/components/auth/AuthProvider';
import { EmergencyStrip } from '@/components/site/EmergencyStrip';
import { SiteHeader } from '@/components/site/SiteHeader';
import { SiteFooter } from '@/components/site/SiteFooter';
import { MobileActionBar } from '@/components/site/MobileActionBar';

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      <div className="flex min-h-[100svh] flex-col pb-[56px] md:pb-0">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-aqua focus:px-4 focus:py-3 focus:text-base focus:font-bold focus:text-navy"
        >
          {navigationContent.skipToContent}
        </a>

        <EmergencyStrip />
        <SiteHeader />

        <main id="main-content" className="flex-1">
          {children}
        </main>

        <SiteFooter />
        <MobileActionBar />
      </div>
    </AuthProvider>
  );
}
