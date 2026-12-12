'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import type {
  AuthChangeEvent,
  SupabaseClient,
  User,
} from '@supabase/supabase-js';

export type AuthDialogView = 'signin' | 'signup' | 'forgot' | 'check_email';

export interface CustomerProfile {
  user_id: string;
  full_name: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  postal_code: string | null;
  country: string | null;
}

export interface ProfileUpsertInput {
  full_name: string;
  phone: string;
  address: string;
  city: string;
  postal_code: string;
  country: string;
}

export interface AuthActionResult {
  ok: boolean;
  error?: string;
  code?: 'invalid_credentials' | 'email_not_confirmed' | 'user_exists' | 'not_configured' | 'generic';
}

export interface OpenAuthDialogOptions {
  view?: AuthDialogView;
  email?: string;
  notice?: string;
  triggerEl?: HTMLElement | null;
}

interface AuthContextValue {
  user: User | null;
  profile: CustomerProfile | null;
  loading: boolean;
  authEvent: AuthChangeEvent | null;
  dialogOpen: boolean;
  dialogView: AuthDialogView;
  dialogInitialEmail: string;
  dialogNotice: string | null;
  openAuthDialog: (options?: OpenAuthDialogOptions) => void;
  closeAuthDialog: () => void;
  setDialogView: (view: AuthDialogView) => void;
  ensureBrowserClient: () => Promise<SupabaseClient | null>;
  signIn: (email: string, password: string) => Promise<AuthActionResult>;
  signUp: (
    fullName: string,
    email: string,
    password: string
  ) => Promise<AuthActionResult>;
  resendConfirmation: (email: string) => Promise<AuthActionResult>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<AuthActionResult>;
  updatePassword: (newPassword: string) => Promise<AuthActionResult>;
  refreshProfile: () => Promise<void>;
  saveProfile: (input: ProfileUpsertInput) => Promise<AuthActionResult>;
}

const AuthDialog = dynamic(() => import('@/components/auth/AuthDialog'), {
  ssr: false,
});

const AuthContext = createContext<AuthContextValue | null>(null);

function hasAuthCookie(): boolean {
  if (typeof document === 'undefined') return false;
  return document.cookie.includes('-auth-token');
}

function mapSupabaseAuthError(message: string): {
  message: string;
  code: AuthActionResult['code'];
} {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return {
      message: 'Email or password is incorrect.',
      code: 'invalid_credentials',
    };
  }
  if (lower.includes('email not confirmed')) {
    return {
      message: 'Please confirm your email first.',
      code: 'email_not_confirmed',
    };
  }
  if (
    lower.includes('user already registered') ||
    lower.includes('already been registered')
  ) {
    return {
      message: 'An account with this email already exists. Try signing in.',
      code: 'user_exists',
    };
  }
  if (lower.includes('password should be at least')) {
    return {
      message: 'Password must be at least 8 characters.',
      code: 'generic',
    };
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return {
      message: 'Too many attempts. Please wait a moment and try again.',
      code: 'generic',
    };
  }
  return {
    message: 'Something went wrong. Please check your details and try again.',
    code: 'generic',
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAccountRoute = pathname?.startsWith('/account') ?? false;

  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(isAccountRoute);
  const [authEvent, setAuthEvent] = useState<AuthChangeEvent | null>(null);

  const [dialogMounted, setDialogMounted] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogView, setDialogView] = useState<AuthDialogView>('signin');
  const [dialogInitialEmail, setDialogInitialEmail] = useState('');
  const [dialogNotice, setDialogNotice] = useState<string | null>(null);

  const triggerRef = useRef<HTMLElement | null>(null);
  const clientPromiseRef = useRef<Promise<SupabaseClient | null> | null>(null);
  const subscriptionRef = useRef<{ unsubscribe: () => void } | null>(null);

  const loadCustomerProfile = useCallback(
    async (client: SupabaseClient, userId: string) => {
      try {
        const { data } = await client
          .from('customer_profiles')
          .select(
            'user_id, full_name, phone, address, city, postal_code, country'
          )
          .eq('user_id', userId)
          .maybeSingle();
        if (data) {
          setProfile(data as CustomerProfile);
        } else {
          setProfile(null);
        }
      } catch {
        // Keep profile null if table/session isn't available yet
      }
    },
    []
  );

  const ensureBrowserClient = useCallback(async (): Promise<SupabaseClient | null> => {
    if (!clientPromiseRef.current) {
      clientPromiseRef.current = import('@/lib/supabase/browser')
        .then((mod) => {
          const client = mod.getSupabaseBrowserClient();
          if (client && !subscriptionRef.current) {
            const { data } = client.auth.onAuthStateChange(
              (event, session) => {
                setAuthEvent(event);
                const nextUser = session?.user ?? null;
                setUser(nextUser);
                setLoading(false);
                if (nextUser) {
                  void loadCustomerProfile(client, nextUser.id);
                } else {
                  setProfile(null);
                }
              }
            );
            subscriptionRef.current = data.subscription;
          }
          return client;
        })
        .catch(() => null);
    }
    return clientPromiseRef.current;
  }, [loadCustomerProfile]);

  useEffect(() => {
    let cancelled = false;
    const cookiePresent = hasAuthCookie();

    // Never load the Supabase browser client on public pages when signed out
    if (!cookiePresent && !isAccountRoute) {
      return;
    }

    const restore = async () => {
      if (!cancelled && isAccountRoute) {
        setLoading(true);
      }
      const client = await ensureBrowserClient();
      if (cancelled) return;

      if (!client) {
        setUser(null);
        setProfile(null);
        setLoading(false);
        return;
      }

      try {
        const { data } = await client.auth.getUser();
        if (cancelled) return;
        const currentUser = data.user ?? null;
        setUser(currentUser);
        if (currentUser) {
          await loadCustomerProfile(client, currentUser.id);
        } else {
          setProfile(null);
        }
      } catch {
        if (!cancelled) {
          setUser(null);
          setProfile(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    if (isAccountRoute) {
      void restore();
      return () => {
        cancelled = true;
      };
    }

    // On public pages when an auth cookie exists, restore after page idle
    let idleId: number | null = null;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      idleId = window.requestIdleCallback(() => {
        void restore();
      });
    } else {
      timeoutId = setTimeout(() => {
        void restore();
      }, 150);
    }

    return () => {
      cancelled = true;
      if (
        idleId !== null &&
        typeof window !== 'undefined' &&
        'cancelIdleCallback' in window
      ) {
        window.cancelIdleCallback(idleId);
      }
      if (timeoutId !== null) {
        clearTimeout(timeoutId);
      }
    };
  }, [isAccountRoute, ensureBrowserClient, loadCustomerProfile]);

  useEffect(() => {
    return () => {
      subscriptionRef.current?.unsubscribe();
      subscriptionRef.current = null;
    };
  }, []);

  const openAuthDialog = useCallback((options?: OpenAuthDialogOptions) => {
    if (options?.triggerEl) {
      triggerRef.current = options.triggerEl;
    } else if (
      typeof document !== 'undefined' &&
      document.activeElement instanceof HTMLElement
    ) {
      triggerRef.current = document.activeElement;
    }

    setDialogView(options?.view ?? 'signin');
    setDialogInitialEmail(options?.email ?? '');
    setDialogNotice(options?.notice ?? null);
    setDialogMounted(true);
    setDialogOpen(true);
  }, []);

  const closeAuthDialog = useCallback(() => {
    setDialogOpen(false);
    setDialogNotice(null);
    const trigger = triggerRef.current;
    triggerRef.current = null;
    if (trigger && typeof trigger.focus === 'function') {
      requestAnimationFrame(() => {
        trigger.focus();
      });
    }
  }, []);

  const signIn = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      const client = await ensureBrowserClient();
      if (!client) {
        return {
          ok: false,
          code: 'not_configured',
          error: "Online accounts aren't set up yet.",
        };
      }

      const { data, error } = await client.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        const mapped = mapSupabaseAuthError(error.message);
        return { ok: false, code: mapped.code, error: mapped.message };
      }

      const nextUser = data.user ?? null;
      setUser(nextUser);
      if (nextUser) {
        await loadCustomerProfile(client, nextUser.id);
      }
      return { ok: true };
    },
    [ensureBrowserClient, loadCustomerProfile]
  );

  const signUp = useCallback(
    async (
      fullName: string,
      email: string,
      password: string
    ): Promise<AuthActionResult> => {
      const client = await ensureBrowserClient();
      if (!client) {
        return {
          ok: false,
          code: 'not_configured',
          error: "Online accounts aren't set up yet.",
        };
      }

      const redirectUrl = `${window.location.origin}/auth/callback`;
      const { data, error } = await client.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            full_name: fullName.trim(),
          },
        },
      });

      if (error) {
        const mapped = mapSupabaseAuthError(error.message);
        return { ok: false, code: mapped.code, error: mapped.message };
      }

      // Supabase returns empty identities when email already exists and confirmation is enabled
      if (
        data.user &&
        Array.isArray(data.user.identities) &&
        data.user.identities.length === 0
      ) {
        return {
          ok: false,
          code: 'user_exists',
          error: 'An account with this email already exists. Try signing in.',
        };
      }

      return { ok: true };
    },
    [ensureBrowserClient]
  );

  const resendConfirmation = useCallback(
    async (email: string): Promise<AuthActionResult> => {
      const client = await ensureBrowserClient();
      if (!client) {
        return {
          ok: false,
          code: 'not_configured',
          error: "Online accounts aren't set up yet.",
        };
      }

      const { error } = await client.auth.resend({
        type: 'signup',
        email: email.trim(),
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) {
        const mapped = mapSupabaseAuthError(error.message);
        return { ok: false, code: mapped.code, error: mapped.message };
      }

      return { ok: true };
    },
    [ensureBrowserClient]
  );

  const signOut = useCallback(async () => {
    const client = await ensureBrowserClient();
    if (client) {
      await client.auth.signOut();
    }
    setUser(null);
    setProfile(null);
  }, [ensureBrowserClient]);

  const resetPassword = useCallback(
    async (email: string): Promise<AuthActionResult> => {
      const client = await ensureBrowserClient();
      if (!client) {
        return {
          ok: false,
          code: 'not_configured',
          error: "Online accounts aren't set up yet.",
        };
      }

      const { error } = await client.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/account/update-password`,
      });

      if (error) {
        const mapped = mapSupabaseAuthError(error.message);
        return { ok: false, code: mapped.code, error: mapped.message };
      }

      return { ok: true };
    },
    [ensureBrowserClient]
  );

  const updatePassword = useCallback(
    async (newPassword: string): Promise<AuthActionResult> => {
      const client = await ensureBrowserClient();
      if (!client) {
        return {
          ok: false,
          code: 'not_configured',
          error: "Online accounts aren't set up yet.",
        };
      }

      const { error } = await client.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        const mapped = mapSupabaseAuthError(error.message);
        return { ok: false, code: mapped.code, error: mapped.message };
      }

      return { ok: true };
    },
    [ensureBrowserClient]
  );

  const refreshProfile = useCallback(async () => {
    if (!user) return;
    const client = await ensureBrowserClient();
    if (!client) return;
    await loadCustomerProfile(client, user.id);
  }, [user, ensureBrowserClient, loadCustomerProfile]);

  const saveProfile = useCallback(
    async (input: ProfileUpsertInput): Promise<AuthActionResult> => {
      const client = await ensureBrowserClient();
      if (!client || !user) {
        return {
          ok: false,
          code: 'generic',
          error: 'Please sign in before saving your profile.',
        };
      }

      const payload: CustomerProfile = {
        user_id: user.id,
        full_name: input.full_name.trim() || null,
        phone: input.phone.trim() || null,
        address: input.address.trim() || null,
        city: input.city.trim() || null,
        postal_code: input.postal_code.trim() || null,
        country: input.country.trim() || null,
      };

      const { error } = await client
        .from('customer_profiles')
        .upsert(payload, { onConflict: 'user_id' });

      if (error) {
        return {
          ok: false,
          code: 'generic',
          error: 'Could not save your profile right now. Please try again.',
        };
      }

      setProfile(payload);
      return { ok: true };
    },
    [ensureBrowserClient, user]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      loading,
      authEvent,
      dialogOpen,
      dialogView,
      dialogInitialEmail,
      dialogNotice,
      openAuthDialog,
      closeAuthDialog,
      setDialogView,
      ensureBrowserClient,
      signIn,
      signUp,
      resendConfirmation,
      signOut,
      resetPassword,
      updatePassword,
      refreshProfile,
      saveProfile,
    }),
    [
      user,
      profile,
      loading,
      authEvent,
      dialogOpen,
      dialogView,
      dialogInitialEmail,
      dialogNotice,
      openAuthDialog,
      closeAuthDialog,
      ensureBrowserClient,
      signIn,
      signUp,
      resendConfirmation,
      signOut,
      resetPassword,
      updatePassword,
      refreshProfile,
      saveProfile,
    ]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
      {dialogMounted && <AuthDialog />}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
