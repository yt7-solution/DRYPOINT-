import Link from 'next/link';
import { Phone, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatTelHref, siteConfig } from '@/lib/site.config';

const baseButtonClasses =
  'inline-flex min-h-[52px] items-center justify-center gap-2 rounded-md px-5 py-3 text-base font-bold leading-none whitespace-nowrap shrink-0 transition-colors duration-150 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2';

interface EmergencyCallButtonProps {
  label: string;
  phone?: string;
  className?: string;
  showIcon?: boolean;
}

/**
 * Emergency Orange (#FF7A1A) is reserved strictly for tel: emergency call actions.
 */
export function EmergencyCallButton({
  label,
  phone = siteConfig.emergencyPhone,
  className,
  showIcon = true,
}: EmergencyCallButtonProps) {
  return (
    <a
      href={formatTelHref(phone)}
      className={cn(
        baseButtonClasses,
        'bg-emergency text-navy hover:bg-emergency-hover focus-visible:outline-white',
        className
      )}
    >
      {showIcon && <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />}
      <span>{label}</span>
    </a>
  );
}

interface OnlineHelpButtonProps {
  label: string;
  href?: string;
  className?: string;
  showIcon?: boolean;
}

export function OnlineHelpButton({
  label,
  href = '/request-help',
  className,
  showIcon = false,
}: OnlineHelpButtonProps) {
  return (
    <Link
      href={href}
      className={cn(
        baseButtonClasses,
        'bg-aqua text-navy hover:bg-aqua-hover focus-visible:outline-white',
        className
      )}
    >
      <span>{label}</span>
      {showIcon && <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />}
    </Link>
  );
}

interface SecondaryButtonProps {
  label: string;
  href: string;
  tone?: 'on-dark' | 'on-light';
  className?: string;
}

export function SecondaryButton({
  label,
  href,
  tone = 'on-dark',
  className,
}: SecondaryButtonProps) {
  return (
    <Link
      href={href}
      className={cn(
        baseButtonClasses,
        tone === 'on-dark'
          ? 'border-2 border-white bg-transparent text-white hover:bg-white hover:text-navy focus-visible:outline-aqua'
          : 'border-2 border-navy bg-transparent text-navy hover:bg-navy hover:text-white focus-visible:outline-navy',
        className
      )}
    >
      <span>{label}</span>
    </Link>
  );
}
