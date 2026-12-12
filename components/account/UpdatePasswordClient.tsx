'use client';

import { useEffect, useId, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/components/auth/AuthProvider';
import { authContent } from '@/content/auth';

export function UpdatePasswordClient() {
  const baseId = useId();
  const {
    user,
    authEvent,
    ensureBrowserClient,
    updatePassword,
    openAuthDialog,
  } = useAuth();

  const [timedOut, setTimedOut] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [updated, setUpdated] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const hasSession = Boolean(user) || authEvent === 'PASSWORD_RECOVERY';

  useEffect(() => {
    void ensureBrowserClient();
  }, [ensureBrowserClient]);

  useEffect(() => {
    if (hasSession) return;
    const timer = setTimeout(() => {
      setTimedOut(true);
    }, 4000);
    return () => clearTimeout(timer);
  }, [hasSession]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (newPassword.length < 8) {
      setErrorMsg('Password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    const res = await updatePassword(newPassword);
    setSubmitting(false);

    if (!res.ok) {
      setErrorMsg(res.error ?? 'Unable to update your password.');
      return;
    }

    setNewPassword('');
    setConfirmPassword('');
    setUpdated(true);
  };

  const { updatePasswordPage } = authContent;

  return (
    <div className="mx-auto max-w-xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
      <div className="rounded-[20px] border border-[#D6E6F0] bg-white p-8 shadow-sm sm:p-10">
        <h1 className="font-heading text-3xl font-extrabold text-navy">
          {updatePasswordPage.heading}
        </h1>

        {!hasSession && !timedOut && (
          <div role="status" className="mt-6 space-y-4">
            <p className="text-base font-medium text-[#3F5B73]">
              {updatePasswordPage.checkingMessage}
            </p>
            <div className="h-14 animate-pulse rounded-lg bg-sky" />
          </div>
        )}

        {!hasSession && timedOut && (
          <div className="mt-6 space-y-5">
            <div
              role="alert"
              className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-base font-semibold text-red-900"
            >
              {updatePasswordPage.expiredMessage}
            </div>
            <button
              type="button"
              onClick={(e) =>
                openAuthDialog({
                  view: 'forgot',
                  triggerEl: e.currentTarget,
                })
              }
              className="inline-flex min-h-[52px] items-center justify-center rounded-md bg-aqua px-6 text-base font-bold text-navy transition-colors hover:bg-aqua-hover"
            >
              {updatePasswordPage.requestNewLinkButton}
            </button>
          </div>
        )}

        {hasSession && updated && (
          <div role="status" className="mt-6 space-y-5">
            <div className="flex items-center gap-2.5 rounded-lg border border-aqua/50 bg-sky/70 px-4 py-3 text-base font-bold text-navy">
              <CheckCircle2
                className="h-5 w-5 shrink-0 text-[#0C7489]"
                aria-hidden="true"
              />
              <span>{updatePasswordPage.successMessage}</span>
            </div>
            <Link
              href="/account"
              className="inline-flex min-h-[52px] items-center justify-center rounded-md bg-aqua px-6 text-base font-bold text-navy transition-colors hover:bg-aqua-hover"
            >
              {updatePasswordPage.goToAccountLabel}
            </Link>
          </div>
        )}

        {hasSession && !updated && (
          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            {errorMsg && (
              <div
                role="alert"
                className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-base font-semibold text-red-900"
              >
                {errorMsg}
              </div>
            )}

            <div>
              <label
                htmlFor={`${baseId}-new-password`}
                className="block text-base font-bold text-navy"
              >
                {updatePasswordPage.newPasswordLabel}
              </label>
              <div className="relative mt-1.5">
                <input
                  id={`${baseId}-new-password`}
                  type={showPass ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="block min-h-[52px] w-full rounded-lg border border-navy/25 bg-white px-4 pr-12 text-base text-ink focus:border-aqua focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((p) => !p)}
                  aria-label={
                    showPass
                      ? authContent.dialog.signIn.hidePasswordAria
                      : authContent.dialog.signIn.showPasswordAria
                  }
                  className="absolute right-1 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-md text-navy/70 hover:text-navy"
                >
                  {showPass ? (
                    <EyeOff className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <Eye className="h-5 w-5" aria-hidden="true" />
                  )}
                </button>
              </div>
              <p className="mt-1 text-xs font-medium text-[#3F5B73]">
                {updatePasswordPage.newPasswordHint}
              </p>
            </div>

            <div>
              <label
                htmlFor={`${baseId}-confirm-password`}
                className="block text-base font-bold text-navy"
              >
                {updatePasswordPage.confirmPasswordLabel}
              </label>
              <input
                id={`${baseId}-confirm-password`}
                type={showPass ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="mt-1.5 block min-h-[52px] w-full rounded-lg border border-navy/25 bg-white px-4 text-base text-ink focus:border-aqua focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[52px] w-full items-center justify-center rounded-md bg-aqua px-6 text-base font-bold text-navy transition-colors hover:bg-aqua-hover disabled:opacity-60"
            >
              {submitting
                ? updatePasswordPage.submittingButton
                : updatePasswordPage.submitButton}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
