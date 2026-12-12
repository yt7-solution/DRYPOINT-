'use client';

import { useState } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { isPlaceholderAsset, siteConfig } from '@/lib/site.config';
import { navigationContent } from '@/content/navigation';

interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className }: BrandLogoProps) {
  const [imageError, setImageError] = useState(false);
  const useFallback = isPlaceholderAsset(siteConfig.LOGO_URL) || imageError;

  if (useFallback) {
    return (
      <span
        className={cn(
          'inline-flex items-baseline gap-1.5 font-heading text-base font-extrabold tracking-tight text-white whitespace-nowrap shrink-0 sm:text-lg',
          className
        )}
      >
        <span>{navigationContent.brandFallback.primary}</span>
        <span className="text-aqua" aria-hidden="true">
          {navigationContent.brandFallback.separator}
        </span>
        <span className="font-semibold tracking-normal text-white/95">
          {navigationContent.brandFallback.secondary}
        </span>
      </span>
    );
  }

  return (
    <span className={cn('relative inline-flex items-center shrink-0', className)}>
      <Image
        src={siteConfig.LOGO_URL}
        alt={siteConfig.companyName}
        width={180}
        height={40}
        priority
        referrerPolicy="no-referrer"
        className="h-8 w-auto object-contain md:h-9"
        onError={() => setImageError(true)}
      />
    </span>
  );
}

interface SiteMediaProps {
  src: string;
  alt: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
}

/**
 * Renders a solid navy block whenever an asset starts with PASTE_ or fails to load.
 */
export function SiteMedia({
  src,
  alt,
  sizes = '100vw',
  priority = false,
  className,
}: SiteMediaProps) {
  const [hasError, setHasError] = useState(false);

  if (isPlaceholderAsset(src) || hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn('h-full w-full bg-navy', className)}
      />
    );
  }

  return (
    <div className={cn('relative h-full w-full overflow-hidden bg-navy', className)}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        loading={priority ? undefined : 'lazy'}
        referrerPolicy="no-referrer"
        className="object-cover"
        onError={() => setHasError(true)}
      />
    </div>
  );
}
