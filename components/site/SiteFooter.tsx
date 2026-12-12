import Link from 'next/link';
import { Mail, MapPin, Phone, Clock } from 'lucide-react';
import { formatTelHref, isDemoMode, siteConfig } from '@/lib/site.config';
import { navigationContent } from '@/content/navigation';
import { samplePlaceholders } from '@/content/placeholders';
import { BrandLogo } from '@/components/ui/SiteMedia';

export function SiteFooter() {
  const demo = isDemoMode();
  const telHref = formatTelHref(siteConfig.phone);
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-aqua/30 bg-navy text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <Link
              href="/"
              className="inline-flex items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aqua"
            >
              <BrandLogo />
            </Link>

            <p className="max-w-sm text-base leading-relaxed text-white/85">
              {siteConfig.companyName} — {siteConfig.tagline}.
            </p>

            <div className="inline-flex items-center gap-2 pt-1 text-base font-bold text-aqua">
              <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{navigationContent.footer.emergencyLineLabel}</span>
            </div>

            <address className="space-y-2.5 pt-2 text-sm not-italic text-white/90">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-aqua" aria-hidden="true" />
                <div>
                  <span className="sr-only">
                    {navigationContent.footer.addressLabel}:
                  </span>
                  <p>{siteConfig.address}</p>
                  <p className="text-white/75">
                    {navigationContent.footer.serviceAreaLabel}:{' '}
                    {siteConfig.serviceArea}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-aqua" aria-hidden="true" />
                <a
                  href={telHref}
                  className="tabular-nums font-semibold text-white underline-offset-4 hover:text-aqua hover:underline"
                >
                  {siteConfig.phone}
                </a>
              </div>

              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-aqua" aria-hidden="true" />
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="font-semibold text-white underline-offset-4 hover:text-aqua hover:underline"
                >
                  {siteConfig.email}
                </a>
              </div>
            </address>
          </div>

          <div className="lg:col-span-3">
            <h2 className="font-heading text-base font-bold text-white">
              {navigationContent.footer.columns.servicesHeading}
            </h2>
            <ul className="mt-4 space-y-2.5">
              {navigationContent.footer.servicesLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-block text-sm font-medium text-white/85 underline-offset-4 transition-colors hover:text-aqua hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h2 className="font-heading text-base font-bold text-white">
              {navigationContent.footer.columns.companyHeading}
            </h2>
            <ul className="mt-4 space-y-2.5">
              {navigationContent.footer.companyLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-block text-sm font-medium text-white/85 underline-offset-4 transition-colors hover:text-aqua hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h2 className="font-heading text-base font-bold text-white">
              {navigationContent.footer.columns.legalHeading}
            </h2>
            <ul className="mt-4 space-y-2.5">
              {navigationContent.footer.legalLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-block text-sm font-medium text-white/85 underline-offset-4 transition-colors hover:text-aqua hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/15 pt-6 text-sm text-white/80 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>
              &copy; {currentYear} {siteConfig.companyName}.{' '}
              {navigationContent.footer.rightsSuffix}
            </span>
            <span aria-hidden="true" className="text-white/40">
              &middot;
            </span>
            <span>{samplePlaceholders.licenseNumber}</span>
          </div>

          {demo && (
            <p className="text-xs font-medium text-white/75">
              {samplePlaceholders.demoNotice}
            </p>
          )}
        </div>
      </div>
    </footer>
  );
}
