'use client';

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';
import { useAuth } from '@/components/auth/AuthProvider';
import { authContent } from '@/content/auth';
import { isPlaceholderAsset, siteConfig } from '@/lib/site.config';

const BUBBLE_DISMISSED_KEY = 'drypoint_signup_bubble_dismissed';
const BUBBLE_EVENT = 'drypoint-bubble-change';

function subscribeBubbleDismissed(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => callback();
  window.addEventListener('storage', handler);
  window.addEventListener(BUBBLE_EVENT, handler);
  return () => {
    window.removeEventListener('storage', handler);
    window.removeEventListener(BUBBLE_EVENT, handler);
  };
}

function getBubbleDismissedSnapshot(): boolean {
  try {
    return window.localStorage.getItem(BUBBLE_DISMISSED_KEY) === '1';
  } catch {
    return false;
  }
}

function getBubbleDismissedServerSnapshot(): boolean {
  // Hidden during SSR and revealed on client hydration if not dismissed
  return true;
}

function getUserInitials(name?: string | null, email?: string | null): string {
  const trimmedName = (name ?? '').trim();
  if (trimmedName.length > 0) {
    const parts = trimmedName.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return trimmedName.slice(0, 2).toUpperCase();
  }
  const trimmedEmail = (email ?? '').trim();
  if (trimmedEmail.length > 0) {
    return trimmedEmail[0].toUpperCase();
  }
  return 'ME';
}

function FlatWomanAvatarSvg() {
  return (
    <svg
      viewBox="0 0 44 44"
      className="h-full w-full"
      aria-hidden="true"
    >
      <circle cx="22" cy="22" r="22" fill="#14B8D4" />
      <path
        d="M12.5 19.5c0-6.2 4.3-10.5 9.5-10.5s9.5 4.3 9.5 10.5v7.5c0 1.4-.9 2.5-2 2.5h-15c-1.1 0-2-1.1-2-2.5v-7.5z"
        fill="#0A2540"
      />
      <path
        d="M8.5 42c1.4-6.8 6.4-10.4 13.5-10.4S34.1 35.2 35.5 42H8.5z"
        fill="#0A2540"
      />
      <path d="M19.5 31.6L22 36.5l2.5-4.9h-5z" fill="#FFFFFF" />
      <circle cx="22" cy="20.5" r="7" fill="#F6D5BE" />
      <path
        d="M14.8 19.8c1-4.3 4.2-6.8 8.3-6.8 3.2 0 5.5 1.7 6.3 4.6-1.8-.4-3.7-.3-5.8-1.4-2.1 1.5-5.1 2.2-8.8 3.6z"
        fill="#0A2540"
      />
      <circle cx="19.6" cy="20.7" r="0.9" fill="#0A2540" />
      <circle cx="24.4" cy="20.7" r="0.9" fill="#0A2540" />
      <path
        d="M19.8 23.6c.7.7 1.4 1 2.2 1s1.5-.3 2.2-1"
        fill="none"
        stroke="#0A2540"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function AvatarVisual({
  initials,
  signedIn,
}: {
  initials: string;
  signedIn: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  if (signedIn) {
    return (
      <span className="flex h-full w-full items-center justify-center rounded-full bg-aqua font-heading text-sm font-extrabold text-navy">
        {initials}
      </span>
    );
  }

  const hasCustomAvatar =
    !isPlaceholderAsset(siteConfig.ACCOUNT_AVATAR_URL) && !imgFailed;

  if (hasCustomAvatar) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={siteConfig.ACCOUNT_AVATAR_URL}
        alt=""
        onError={() => setImgFailed(true)}
        className="h-full w-full rounded-full object-cover"
      />
    );
  }

  return <FlatWomanAvatarSvg />;
}

interface HeaderAccountControlProps {
  variant?: 'desktop' | 'mobile' | 'drawer';
  onNavigate?: () => void;
}

export function HeaderAccountControl({
  variant = 'desktop',
  onNavigate,
}: HeaderAccountControlProps) {
  const { user, profile, openAuthDialog, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const bubbleDismissed = useSyncExternalStore(
    subscribeBubbleDismissed,
    getBubbleDismissedSnapshot,
    getBubbleDismissedServerSnapshot
  );

  useEffect(() => {
    if (!menuOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const dismissBubble = () => {
    try {
      window.localStorage.setItem(BUBBLE_DISMISSED_KEY, '1');
      window.dispatchEvent(new Event(BUBBLE_EVENT));
    } catch {
      // Ignore storage errors in private browsing modes
    }
  };

  const fullName =
    profile?.full_name ??
    (typeof user?.user_metadata?.full_name === 'string'
      ? user.user_metadata.full_name
      : null);
  const initials = getUserInitials(fullName, user?.email);

  const handleAvatarClick = () => {
    if (!user) {
      onNavigate?.();
      openAuthDialog({
        view: 'signin',
        triggerEl: triggerRef.current,
      });
      return;
    }
    setMenuOpen((prev) => !prev);
  };

  if (variant === 'drawer') {
    if (!user) {
      return (
        <button
          type="button"
          onClick={() => {
            onNavigate?.();
            openAuthDialog({
              view: 'signin',
              triggerEl: triggerRef.current,
            });
          }}
          className="flex min-h-[52px] w-full items-center gap-3 rounded-md border border-aqua/35 bg-navy-hover px-3.5 py-2 text-left text-base font-bold text-white transition-colors hover:border-aqua focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua"
        >
          <span className="h-9 w-9 shrink-0 overflow-hidden rounded-full ring-2 ring-aqua/60">
            <AvatarVisual initials={initials} signedIn={false} />
          </span>
          <span>Sign in / Create account</span>
        </button>
      );
    }

    return (
      <div className="space-y-2 rounded-lg border border-aqua/30 bg-navy-hover p-3">
        <div className="flex items-center gap-3">
          <span className="h-9 w-9 shrink-0 overflow-hidden rounded-full">
            <AvatarVisual initials={initials} signedIn />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-aqua">
              {authContent.header.menu.signedInPrefix}
            </p>
            <p className="truncate text-sm font-bold text-white">
              {user.email}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-1.5 pt-1">
          <Link
            href="/account"
            onClick={onNavigate}
            className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-navy px-2 text-center text-xs font-bold text-white hover:text-aqua"
          >
            {authContent.header.menu.myRequests}
          </Link>
          <Link
            href="/account#profile"
            onClick={onNavigate}
            className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-navy px-2 text-center text-xs font-bold text-white hover:text-aqua"
          >
            {authContent.header.menu.profile}
          </Link>
          <button
            type="button"
            onClick={() => {
              void signOut();
              onNavigate?.();
            }}
            className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-navy px-2 text-center text-xs font-bold text-white/90 hover:text-aqua"
          >
            {authContent.header.menu.signOut}
          </button>
        </div>
      </div>
    );
  }

  const showBubble = variant === 'desktop' && !user && !bubbleDismissed;

  return (
    <div ref={containerRef} className="relative flex items-center gap-2.5">
      {showBubble && (
        <div className="relative hidden items-center gap-1.5 rounded-md border border-aqua/60 bg-navy px-2.5 py-1.5 text-[13px] font-bold leading-none text-white shadow-sm lg:inline-flex">
          <button
            type="button"
            onClick={() =>
              openAuthDialog({
                view: 'signup',
                triggerEl: triggerRef.current,
              })
            }
            className="whitespace-nowrap hover:text-aqua focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua"
          >
            {authContent.header.signUpBubble}
          </button>
          <button
            type="button"
            onClick={dismissBubble}
            aria-label={authContent.header.dismissBubbleAriaLabel}
            className="inline-flex h-5 w-5 items-center justify-center rounded text-white/75 transition-colors hover:bg-navy-hover hover:text-white"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <span
            aria-hidden="true"
            className="absolute -right-[6px] top-1/2 h-2.5 w-2.5 -translate-y-1/2 rotate-45 border-r border-t border-aqua/60 bg-navy"
          />
        </div>
      )}

      <button
        ref={triggerRef}
        type="button"
        onClick={handleAvatarClick}
        aria-label={authContent.header.avatarAriaLabel}
        aria-expanded={user ? menuOpen : undefined}
        aria-haspopup={user ? 'menu' : 'dialog'}
        className="relative inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center overflow-hidden rounded-full ring-2 ring-aqua/60 transition-transform duration-150 hover:scale-[1.03] hover:ring-aqua focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua"
      >
        <AvatarVisual initials={initials} signedIn={Boolean(user)} />
      </button>

      {user && menuOpen && (
        <div
          role="menu"
          aria-label={authContent.header.avatarAriaLabel}
          className="absolute right-0 top-[calc(100%+10px)] z-50 w-56 rounded-xl border border-[#D6E6F0] bg-white p-2 text-ink shadow-xl"
        >
          <div className="border-b border-[#D6E6F0] px-3 py-2">
            <p className="text-xs font-semibold text-[#3F5B73]">
              {authContent.header.menu.signedInPrefix}
            </p>
            <p className="truncate text-sm font-bold text-navy">{user.email}</p>
          </div>

          <div className="mt-1 space-y-0.5">
            <Link
              href="/account"
              role="menuitem"
              onClick={() => setMenuOpen(false)}
              className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-bold text-navy transition-colors hover:bg-sky focus-visible:outline-2 focus-visible:outline-navy"
            >
              {authContent.header.menu.myRequests}
            </Link>
            <Link
              href="/account#profile"
              role="menuitem"
              onClick={() => setMenuOpen(false)}
              className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-bold text-navy transition-colors hover:bg-sky focus-visible:outline-2 focus-visible:outline-navy"
            >
              {authContent.header.menu.profile}
            </Link>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                void signOut();
              }}
              className="flex min-h-[44px] w-full items-center rounded-lg px-3 text-left text-sm font-bold text-red-700 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-navy"
            >
              {authContent.header.menu.signOut}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
