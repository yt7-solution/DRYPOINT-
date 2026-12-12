'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Eye, EyeOff, MailCheck, X } from 'lucide-react';
import {
  useAuth,
  type AuthActionResult,
  type AuthDialogView,
} from '@/components/auth/AuthProvider';
import { authContent } from '@/content/auth';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface AuthDialogPanelProps {
  initialEmail: string;
  dialogView: AuthDialogView;
  dialogNotice: string | null;
  closeAuthDialog: () => void;
  setDialogView: (view: AuthDialogView) => void;
  signIn: (email: string, password: string) => Promise<AuthActionResult>;
  signUp: (
    fullName: string,
    email: string,
    password: string
  ) => Promise<AuthActionResult>;
  resendConfirmation: (email: string) => Promise<AuthActionResult>;
  resetPassword: (email: string) => Promise<AuthActionResult>;
}

function AuthDialogPanel({
  initialEmail,
  dialogView,
  dialogNotice,
  closeAuthDialog,
  setDialogView,
  signIn,
  signUp,
  resendConfirmation,
  resetPassword,
}: AuthDialogPanelProps) {
  const baseId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const fullNameRef = useRef<HTMLInputElement>(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendMessage, setResendMessage] = useState<string | null>(null);
  const [forgotSent, setForgotSent] = useState(false);
  const [errorCode, setErrorCode] = useState<AuthActionResult['code'] | null>(
    null
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    fullName?: string;
    email?: string;
    password?: string;
  }>({});

  // Focus management, Escape close, and Tab focus trap
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = requestAnimationFrame(() => {
      if (dialogView === 'signup' && fullNameRef.current) {
        fullNameRef.current.focus();
      } else if (emailRef.current) {
        emailRef.current.focus();
      } else {
        const first =
          dialogRef.current?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
        first?.focus();
      }
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeAuthDialog();
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        ).filter((el) => el.offsetParent !== null);

        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey) {
          if (
            document.activeElement === first ||
            !dialogRef.current.contains(document.activeElement)
          ) {
            event.preventDefault();
            last.focus();
          }
        } else if (
          document.activeElement === last ||
          !dialogRef.current.contains(document.activeElement)
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      cancelAnimationFrame(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [dialogView, closeAuthDialog]);

  const switchView = (nextView: AuthDialogView) => {
    setErrorMessage(null);
    setErrorCode(null);
    setFieldErrors({});
    setResendMessage(null);
    setForgotSent(false);
    setDialogView(nextView);
  };

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: typeof fieldErrors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = 'Enter a valid email address.';
    }
    if (password.length === 0) {
      errs.password = 'Enter your password.';
    }
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);
    setErrorCode(null);
    setResendMessage(null);

    const res = await signIn(email, password);
    setSubmitting(false);

    if (!res.ok) {
      setErrorCode(res.code ?? 'generic');
      setErrorMessage(res.error ?? 'Unable to sign in.');
      return;
    }

    setPassword('');
    closeAuthDialog();
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: typeof fieldErrors = {};
    if (fullName.trim().length < 2) {
      errs.fullName = 'Enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = 'Enter a valid email address.';
    }
    if (password.length < 8) {
      errs.password = 'Password must be at least 8 characters.';
    }
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);
    setErrorCode(null);

    const res = await signUp(fullName, email, password);
    setSubmitting(false);

    if (!res.ok) {
      setErrorCode(res.code ?? 'generic');
      setErrorMessage(res.error ?? 'Unable to create your account.');
      return;
    }

    setPassword('');
    setDialogView('check_email');
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFieldErrors({ email: 'Enter a valid email address.' });
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);
    const res = await resetPassword(email);
    setSubmitting(false);

    if (!res.ok) {
      setErrorMessage(res.error ?? 'Could not send reset email.');
      return;
    }

    setForgotSent(true);
  };

  const handleResend = async () => {
    if (!email.trim()) return;
    setResending(true);
    setResendMessage(null);
    setErrorMessage(null);

    const res = await resendConfirmation(email);
    setResending(false);

    if (!res.ok) {
      setErrorMessage(res.error ?? 'Could not resend confirmation email.');
      return;
    }

    setResendMessage(
      dialogView === 'check_email'
        ? authContent.dialog.checkEmail.resentConfirmation
        : authContent.dialog.signIn.resendSuccess
    );
  };

  const headingText =
    dialogView === 'signin'
      ? authContent.dialog.signIn.title
      : dialogView === 'signup'
        ? authContent.dialog.signUp.title
        : dialogView === 'forgot'
          ? authContent.dialog.forgot.title
          : authContent.dialog.checkEmail.title;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center sm:p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        className="fixed inset-0 bg-ink/70"
        onClick={closeAuthDialog}
        aria-hidden="true"
      />

      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${baseId}-title`}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 12 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex h-full w-full flex-col overflow-y-auto bg-white p-6 text-ink shadow-2xl sm:h-auto sm:max-h-[90svh] sm:max-w-md sm:rounded-[20px] sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <h2
            id={`${baseId}-title`}
            className="font-heading text-2xl font-extrabold leading-tight text-navy"
          >
            {headingText}
          </h2>
          <button
            type="button"
            onClick={closeAuthDialog}
            aria-label={authContent.dialog.closeAriaLabel}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-[#D6E6F0] text-navy transition-colors hover:bg-sky focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {(dialogView === 'signin' || dialogView === 'signup') && (
          <div
            role="tablist"
            aria-label="Account mode"
            className="mt-5 grid grid-cols-2 gap-2 rounded-lg bg-sky p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={dialogView === 'signin'}
              onClick={() => switchView('signin')}
              className={`min-h-[44px] rounded-md px-3 text-base font-bold transition-colors ${
                dialogView === 'signin'
                  ? 'bg-navy text-white'
                  : 'text-navy hover:bg-white/70'
              }`}
            >
              {authContent.dialog.tabs.signIn}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={dialogView === 'signup'}
              onClick={() => switchView('signup')}
              className={`min-h-[44px] rounded-md px-3 text-base font-bold transition-colors ${
                dialogView === 'signup'
                  ? 'bg-navy text-white'
                  : 'text-navy hover:bg-white/70'
              }`}
            >
              {authContent.dialog.tabs.createAccount}
            </button>
          </div>
        )}

        {dialogNotice && (
          <div
            role="status"
            className="mt-4 rounded-lg border border-aqua/40 bg-sky/70 px-4 py-3 text-sm font-semibold text-navy"
          >
            {dialogNotice}
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="mt-4 space-y-2 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm font-semibold text-red-900"
          >
            <p>{errorMessage}</p>
            {errorCode === 'email_not_confirmed' && (
              <button
                type="button"
                disabled={resending}
                onClick={handleResend}
                className="inline-flex min-h-[44px] items-center rounded-md border border-navy bg-white px-3 text-sm font-bold text-navy hover:bg-sky disabled:opacity-60"
              >
                {resending
                  ? authContent.dialog.signIn.resendingButton
                  : authContent.dialog.signIn.resendButton}
              </button>
            )}
          </div>
        )}

        {resendMessage && (
          <p
            role="status"
            className="mt-4 rounded-lg border border-aqua/40 bg-sky/60 px-4 py-3 text-sm font-semibold text-navy"
          >
            {resendMessage}
          </p>
        )}

        {dialogView === 'signin' && (
          <form onSubmit={handleSignInSubmit} noValidate className="mt-5 space-y-4">
            <p className="text-sm text-[#3F5B73]">
              {authContent.dialog.signIn.subtitle}
            </p>

            <div>
              <label
                htmlFor={`${baseId}-signin-email`}
                className="block text-base font-bold text-navy"
              >
                {authContent.dialog.signIn.emailLabel}
              </label>
              <input
                id={`${baseId}-signin-email`}
                ref={emailRef}
                type="email"
                autoComplete="email"
                placeholder={authContent.dialog.signIn.emailPlaceholder}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setFieldErrors((p) => ({ ...p, email: undefined }));
                }}
                className="mt-1.5 block min-h-[52px] w-full rounded-lg border border-navy/25 bg-white px-4 text-base text-ink focus:border-aqua focus:outline-none"
              />
              {fieldErrors.email && (
                <p className="mt-1 text-sm font-semibold text-red-700">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={`${baseId}-signin-password`}
                  className="block text-base font-bold text-navy"
                >
                  {authContent.dialog.signIn.passwordLabel}
                </label>
                <button
                  type="button"
                  onClick={() => switchView('forgot')}
                  className="inline-flex min-h-[44px] items-center text-sm font-bold text-[#0C7489] underline underline-offset-4 hover:text-navy"
                >
                  {authContent.dialog.signIn.forgotLink}
                </button>
              </div>
              <div className="relative mt-1">
                <input
                  id={`${baseId}-signin-password`}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder={authContent.dialog.signIn.passwordPlaceholder}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setFieldErrors((p) => ({ ...p, password: undefined }));
                  }}
                  className="block min-h-[52px] w-full rounded-lg border border-navy/25 bg-white px-4 pr-12 text-base text-ink focus:border-aqua focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword
                      ? authContent.dialog.signIn.hidePasswordAria
                      : authContent.dialog.signIn.showPasswordAria
                  }
                  className="absolute right-1 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-md text-navy/70 hover:text-navy"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <Eye className="h-5 w-5" aria-hidden="true" />
                  )}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="mt-1 text-sm font-semibold text-red-700">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex min-h-[52px] w-full items-center justify-center rounded-md bg-aqua px-6 text-base font-bold text-navy transition-colors hover:bg-aqua-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? authContent.dialog.signIn.submitting
                : authContent.dialog.signIn.submit}
            </button>
          </form>
        )}

        {dialogView === 'signup' && (
          <form onSubmit={handleSignUpSubmit} noValidate className="mt-5 space-y-4">
            <p className="text-sm text-[#3F5B73]">
              {authContent.dialog.signUp.subtitle}
            </p>

            <div>
              <label
                htmlFor={`${baseId}-signup-name`}
                className="block text-base font-bold text-navy"
              >
                {authContent.dialog.signUp.fullNameLabel}
              </label>
              <input
                id={`${baseId}-signup-name`}
                ref={fullNameRef}
                type="text"
                autoComplete="name"
                placeholder={authContent.dialog.signUp.fullNamePlaceholder}
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  setFieldErrors((p) => ({ ...p, fullName: undefined }));
                }}
                className="mt-1.5 block min-h-[52px] w-full rounded-lg border border-navy/25 bg-white px-4 text-base text-ink focus:border-aqua focus:outline-none"
              />
              {fieldErrors.fullName && (
                <p className="mt-1 text-sm font-semibold text-red-700">
                  {fieldErrors.fullName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor={`${baseId}-signup-email`}
                className="block text-base font-bold text-navy"
              >
                {authContent.dialog.signUp.emailLabel}
              </label>
              <input
                id={`${baseId}-signup-email`}
                type="email"
                autoComplete="email"
                placeholder={authContent.dialog.signUp.emailPlaceholder}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setFieldErrors((p) => ({ ...p, email: undefined }));
                }}
                className="mt-1.5 block min-h-[52px] w-full rounded-lg border border-navy/25 bg-white px-4 text-base text-ink focus:border-aqua focus:outline-none"
              />
              {fieldErrors.email && (
                <p className="mt-1 text-sm font-semibold text-red-700">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor={`${baseId}-signup-password`}
                className="block text-base font-bold text-navy"
              >
                {authContent.dialog.signUp.passwordLabel}
              </label>
              <div className="relative mt-1.5">
                <input
                  id={`${baseId}-signup-password`}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder={authContent.dialog.signUp.passwordPlaceholder}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setFieldErrors((p) => ({ ...p, password: undefined }));
                  }}
                  className="block min-h-[52px] w-full rounded-lg border border-navy/25 bg-white px-4 pr-12 text-base text-ink focus:border-aqua focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword
                      ? authContent.dialog.signIn.hidePasswordAria
                      : authContent.dialog.signIn.showPasswordAria
                  }
                  className="absolute right-1 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-md text-navy/70 hover:text-navy"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <Eye className="h-5 w-5" aria-hidden="true" />
                  )}
                </button>
              </div>
              <p className="mt-1 text-xs font-medium text-[#3F5B73]">
                {authContent.dialog.signUp.passwordHint}
              </p>
              {fieldErrors.password && (
                <p className="mt-1 text-sm font-semibold text-red-700">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <p className="text-xs leading-relaxed text-[#3F5B73]">
              {authContent.dialog.signUp.consentPrefix}{' '}
              <Link
                href="/terms"
                onClick={closeAuthDialog}
                className="font-bold text-navy underline underline-offset-2"
              >
                {authContent.dialog.signUp.termsLabel}
              </Link>{' '}
              {authContent.dialog.signUp.consentJoiner}{' '}
              <Link
                href="/privacy"
                onClick={closeAuthDialog}
                className="font-bold text-navy underline underline-offset-2"
              >
                {authContent.dialog.signUp.privacyLabel}
              </Link>
              {authContent.dialog.signUp.consentSuffix}
            </p>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[52px] w-full items-center justify-center rounded-md bg-aqua px-6 text-base font-bold text-navy transition-colors hover:bg-aqua-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? authContent.dialog.signUp.submitting
                : authContent.dialog.signUp.submit}
            </button>
          </form>
        )}

        {dialogView === 'forgot' && (
          <form onSubmit={handleForgotSubmit} noValidate className="mt-5 space-y-4">
            <p className="text-sm text-[#3F5B73]">
              {authContent.dialog.forgot.subtitle}
            </p>

            {forgotSent ? (
              <div
                role="status"
                className="rounded-lg border border-aqua/40 bg-sky/60 p-4 text-sm font-semibold text-navy"
              >
                {authContent.dialog.forgot.sentMessage}
              </div>
            ) : (
              <>
                <div>
                  <label
                    htmlFor={`${baseId}-forgot-email`}
                    className="block text-base font-bold text-navy"
                  >
                    {authContent.dialog.forgot.emailLabel}
                  </label>
                  <input
                    id={`${baseId}-forgot-email`}
                    ref={emailRef}
                    type="email"
                    autoComplete="email"
                    placeholder={authContent.dialog.forgot.emailPlaceholder}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setFieldErrors((p) => ({ ...p, email: undefined }));
                    }}
                    className="mt-1.5 block min-h-[52px] w-full rounded-lg border border-navy/25 bg-white px-4 text-base text-ink focus:border-aqua focus:outline-none"
                  />
                  {fieldErrors.email && (
                    <p className="mt-1 text-sm font-semibold text-red-700">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[52px] w-full items-center justify-center rounded-md bg-aqua px-6 text-base font-bold text-navy transition-colors hover:bg-aqua-hover disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting
                    ? authContent.dialog.forgot.submitting
                    : authContent.dialog.forgot.submit}
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => switchView('signin')}
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md border border-navy/20 px-4 text-sm font-bold text-navy hover:bg-sky"
            >
              {authContent.dialog.forgot.backToSignIn}
            </button>
          </form>
        )}

        {dialogView === 'check_email' && (
          <div role="status" className="mt-5 space-y-5">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-aqua/20 text-navy">
              <MailCheck className="h-6 w-6" aria-hidden="true" />
            </div>

            <p className="text-base leading-relaxed text-[#3F5B73]">
              {authContent.dialog.checkEmail.bodyPrefix}{' '}
              <span className="font-bold text-navy">{email}</span>.{' '}
              {authContent.dialog.checkEmail.bodySuffix}
            </p>

            <div className="space-y-3">
              <button
                type="button"
                disabled={resending}
                onClick={handleResend}
                className="inline-flex min-h-[52px] w-full items-center justify-center rounded-md bg-aqua px-6 text-base font-bold text-navy transition-colors hover:bg-aqua-hover disabled:opacity-60"
              >
                {resending
                  ? authContent.dialog.checkEmail.resendingButton
                  : authContent.dialog.checkEmail.resendButton}
              </button>

              <button
                type="button"
                onClick={() => switchView('signin')}
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md border border-navy/20 px-4 text-sm font-bold text-navy hover:bg-sky"
              >
                {authContent.dialog.checkEmail.backToSignIn}
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}

export default function AuthDialog() {
  const {
    dialogOpen,
    dialogView,
    dialogInitialEmail,
    dialogNotice,
    closeAuthDialog,
    setDialogView,
    signIn,
    signUp,
    resendConfirmation,
    resetPassword,
  } = useAuth();

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {dialogOpen && (
          <AuthDialogPanel
            key={dialogInitialEmail || 'default'}
            initialEmail={dialogInitialEmail}
            dialogView={dialogView}
            dialogNotice={dialogNotice}
            closeAuthDialog={closeAuthDialog}
            setDialogView={setDialogView}
            signIn={signIn}
            signUp={signUp}
            resendConfirmation={resendConfirmation}
            resetPassword={resetPassword}
          />
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
