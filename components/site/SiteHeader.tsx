'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { navigationContent } from '@/content/navigation';
import { EmergencyCallButton, OnlineHelpButton } from '@/components/ui/BrandButton';
import { BrandLogo } from '@/components/ui/SiteMedia';
import { HeaderAccountControl } from '@/components/site/HeaderAccountControl';

export function SiteHeader() {
  const pathname = usePathname();
  const [openPathname, setOpenPathname] = useState<string | null>(null);
  const menuOpen = openPathname !== null && openPathname === pathname;

  // Close drawer on Escape key and lock background scroll while open
  useEffect(() => {
    if (!menuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenPathname(null);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [menuOpen]);

  const closeMenu = () => setOpenPathname(null);
  const toggleMenu = () =>
    setOpenPathname((prev) => (prev === pathname ? null : pathname));

  const isActiveRoute = (href: string, matchPrefix?: string) => {
    if (!pathname) return false;
    if (pathname === href) return true;
    if (matchPrefix && pathname.startsWith(`${matchPrefix}/`)) return true;
    return false;
  };

  return (
    <MotionConfig reducedMotion="user">
      <header className="sticky top-0 z-40 h-[60px] w-full border-b border-aqua/30 bg-navy md:h-[72px]">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aqua"
            aria-label={navigationContent.homeLinkAriaLabel}
          >
            <BrandLogo />
          </Link>

          <nav
            aria-label={navigationContent.primaryNavAriaLabel}
            className="hidden items-center gap-6 lg:flex xl:gap-7"
          >
            {navigationContent.mainNav.map((item) => {
              const active = isActiveRoute(item.href, item.matchPrefix);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'group relative inline-flex h-[72px] items-center text-base font-bold whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-aqua',
                    active ? 'text-white' : 'text-white/90 hover:text-white'
                  )}
                >
                  <span>{item.label}</span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute bottom-0 left-0 right-0 h-[3px] bg-aqua transition-transform duration-200 origin-left',
                      active
                        ? 'scale-x-100'
                        : 'scale-x-0 group-hover:scale-x-100 group-focus-visible:scale-x-100'
                    )}
                  />
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-3 lg:flex shrink-0">
            <HeaderAccountControl variant="desktop" />
            <EmergencyCallButton
              label={navigationContent.headerCtas.callLabel}
              className="px-4"
            />
            <OnlineHelpButton
              label={navigationContent.headerCtas.onlineLabel}
              href={navigationContent.headerCtas.onlineHref}
              className="px-4"
            />
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <HeaderAccountControl variant="mobile" />
            <button
              type="button"
              onClick={toggleMenu}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={
                menuOpen
                  ? navigationContent.mobileMenu.closeLabel
                  : navigationContent.mobileMenu.openLabel
              }
              className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-aqua/30 text-white transition-colors duration-150 hover:bg-navy-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua"
            >
              {menuOpen ? (
                <X className="h-6 w-6" aria-hidden="true" />
              ) : (
                <Menu className="h-6 w-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 bg-ink/70"
              onClick={closeMenu}
              aria-hidden="true"
            />

            <motion.div
              id="mobile-navigation-drawer"
              role="dialog"
              aria-modal="true"
              aria-label={navigationContent.mobileMenu.navAriaLabel}
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="fixed right-0 top-0 flex h-[100svh] w-full max-w-sm flex-col border-l border-aqua/30 bg-navy text-white shadow-2xl"
            >
              <div className="flex h-[60px] items-center justify-between border-b border-aqua/30 px-4">
                <Link
                  href="/"
                  onClick={closeMenu}
                  className="inline-flex items-center"
                >
                  <BrandLogo />
                </Link>
                <button
                  type="button"
                  onClick={closeMenu}
                  aria-label={navigationContent.mobileMenu.closeLabel}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-aqua/30 text-white transition-colors hover:bg-navy-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua"
                >
                  <X className="h-6 w-6" aria-hidden="true" />
                </button>
              </div>

              <nav
                aria-label={navigationContent.mobileMenu.navAriaLabel}
                className="flex-1 overflow-y-auto px-4 py-6"
              >
                <ul className="space-y-1">
                  {navigationContent.mainNav.map((item) => {
                    const active = isActiveRoute(item.href, item.matchPrefix);

                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={closeMenu}
                          aria-current={active ? 'page' : undefined}
                          className={cn(
                            'flex min-h-[52px] items-center justify-between rounded-md px-3 text-lg font-bold transition-colors',
                            active
                              ? 'bg-navy-hover text-white'
                              : 'text-white/90 hover:bg-navy-hover hover:text-white'
                          )}
                        >
                          <span>{item.label}</span>
                          {active && (
                            <span
                              aria-hidden="true"
                              className="h-[3px] w-8 bg-aqua"
                            />
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              <div className="space-y-3 border-t border-aqua/30 p-4">
                <HeaderAccountControl variant="drawer" onNavigate={closeMenu} />
                <EmergencyCallButton
                  label={navigationContent.headerCtas.callLabel}
                  className="w-full"
                />
                <OnlineHelpButton
                  label={navigationContent.headerCtas.onlineLabel}
                  href={navigationContent.headerCtas.onlineHref}
                  className="w-full"
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
