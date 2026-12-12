import type { Metadata, Viewport } from 'next';
import { Figtree, Sora } from 'next/font/google';
import { isDemoMode, siteConfig } from '@/lib/site.config';
import './globals.css';

const sora = Sora({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-sora',
  display: 'swap',
});

const figtree = Figtree({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-figtree',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: siteConfig.colors.navy,
  width: 'device-width',
  initialScale: 1,
};

export function generateMetadata(): Metadata {
  const demo = isDemoMode();

  return {
    title: {
      default: `${siteConfig.companyName} | ${siteConfig.tagline}`,
      template: `%s | ${siteConfig.companyName}`,
    },
    description: siteConfig.description,
    openGraph: {
      title: `${siteConfig.companyName} | ${siteConfig.tagline}`,
      description: siteConfig.description,
      type: 'website',
      siteName: siteConfig.companyName,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${siteConfig.companyName} | ${siteConfig.tagline}`,
      description: siteConfig.description,
    },
    robots: demo
      ? {
          index: false,
          follow: false,
          nocache: true,
          googleBot: {
            index: false,
            follow: false,
            noimageindex: true,
          },
        }
      : {
          index: true,
          follow: true,
        },
  };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${sora.variable} ${figtree.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-[100svh] bg-white font-sans text-ink antialiased"
      >
        {children}
      </body>
    </html>
  );
}
