import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseAuthServerClient } from '@/lib/supabase/auth-server';

function getSafeNextPath(rawNext: string | null): string {
  if (!rawNext) return '/account';
  const trimmed = rawNext.trim();
  if (
    !trimmed.startsWith('/') ||
    trimmed.startsWith('//') ||
    trimmed.startsWith('/\\')
  ) {
    return '/account';
  }
  return trimmed;
}

function isValidHostHeader(value: string | null | undefined): value is string {
  if (!value) return false;
  return /^[a-zA-Z0-9.-]+(:\d{1,5})?$/.test(value);
}

function buildRedirectUrl(req: NextRequest, relativeTarget: string): URL {
  const forwardedHost = req.headers
    .get('x-forwarded-host')
    ?.split(',')[0]
    ?.trim();
  const forwardedProto = req.headers
    .get('x-forwarded-proto')
    ?.split(',')[0]
    ?.trim();
  const hostHeader = req.headers.get('host')?.trim();

  if (isValidHostHeader(forwardedHost)) {
    const proto = forwardedProto === 'http' ? 'http' : 'https';
    return new URL(relativeTarget, `${proto}://${forwardedHost}`);
  }

  if (isValidHostHeader(hostHeader)) {
    const isLocal =
      hostHeader.startsWith('localhost') || hostHeader.startsWith('127.0.0.1');
    const proto = isLocal ? 'http' : forwardedProto === 'http' ? 'http' : 'https';
    return new URL(relativeTarget, `${proto}://${hostHeader}`);
  }

  const parsed = new URL(relativeTarget, 'http://local.invalid');
  const nextUrl = req.nextUrl.clone();
  nextUrl.pathname = parsed.pathname;
  nextUrl.search = parsed.search;
  return nextUrl;
}

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const code = searchParams.get('code');
  const safeNext = getSafeNextPath(searchParams.get('next'));

  if (!code) {
    return NextResponse.redirect(
      buildRedirectUrl(req, '/account?notice=confirmed')
    );
  }

  try {
    const authClient = await createSupabaseAuthServerClient();
    if (!authClient) {
      return NextResponse.redirect(
        buildRedirectUrl(req, '/account?notice=confirmed')
      );
    }

    const { error } = await authClient.auth.exchangeCodeForSession(code);
    if (error) {
      return NextResponse.redirect(
        buildRedirectUrl(req, '/account?notice=confirmed')
      );
    }

    return NextResponse.redirect(buildRedirectUrl(req, safeNext));
  } catch {
    return NextResponse.redirect(
      buildRedirectUrl(req, '/account?notice=confirmed')
    );
  }
}
