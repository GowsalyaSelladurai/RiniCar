import { NextRequest, NextResponse } from 'next/server';
import { AdminStatus } from '@prisma/client';
import { prisma } from '@backend/config/prisma';
import {
  ADMIN_CSRF_COOKIE_NAME,
  ADMIN_SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  generateCsrfToken,
  issueSessionToken,
  recordActivity,
  verifyPendingOtpToken,
} from '@backend/services/authService';
import { verifyOtp } from '@backend/services/otpService';
import {
  checkOtpVerifyAllowed,
  recordOtpVerifyAttempt,
} from '@backend/middleware/loginRateLimiter';
import { formatZodIssues, verifyOtpSchema } from '@backend/validators/adminAuth';

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const parsed = verifyOtpSchema.safeParse(body);
  if (!parsed.success) {
    const issues = formatZodIssues(parsed.error);
    return NextResponse.json(
      { error: issues[0]?.message ?? 'Invalid request body', issues },
      { status: 400 }
    );
  }

  const { otpToken, code } = parsed.data;

  const rateCheck = checkOtpVerifyAllowed(otpToken);
  if (!rateCheck.allowed) {
    return NextResponse.json(
      {
        error: 'Too many failed verification attempts. Please request a new code or sign in again.',
        reason: 'too_many_attempts',
        retryAfterSeconds: rateCheck.retryAfterSeconds,
      },
      { status: 429 }
    );
  }

  const pending = verifyPendingOtpToken(otpToken);
  if (!pending) {
    return NextResponse.json(
      {
        error: 'Verification session expired. Please sign in again.',
        reason: 'expired',
      },
      { status: 401 }
    );
  }

  const user = await prisma.adminUser.findUnique({
    where: { id: pending.sub },
  });

  if (!user || user.status !== AdminStatus.ACTIVE || !user.active) {
    return NextResponse.json(
      {
        error: 'Verification session expired. Please sign in again.',
        reason: 'expired',
      },
      { status: 401 }
    );
  }

  const result = await verifyOtp(user.id, code);
  if (result !== 'success') {
    recordOtpVerifyAttempt(otpToken, false);

    if (result === 'too_many_attempts') {
      return NextResponse.json(
        {
          error: 'Too many incorrect attempts. Please resend a new code.',
          reason: 'too_many_attempts',
        },
        { status: 401 }
      );
    }

    if (result === 'expired' || result === 'not_found') {
      return NextResponse.json(
        {
          error: 'Verification code has expired. Please resend a new code.',
          reason: 'expired',
        },
        { status: 401 }
      );
    }

    return NextResponse.json(
      {
        error: 'Wrong verification code. Please check and try again.',
        reason: 'invalid_code',
      },
      { status: 401 }
    );
  }

  recordOtpVerifyAttempt(otpToken, true);

  await prisma.adminUser.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  await recordActivity({
    adminUserId: user.id,
    adminName: user.fullName,
    action: 'LOGIN',
  });

  const sessionToken = issueSessionToken(user);
  const csrfToken = generateCsrfToken();

  const response = NextResponse.json({
    user: {
      id: user.id,
      username: user.username,
      fullName: user.fullName,
      role: user.role,
      email: user.email,
    },
  });

  response.cookies.set(ADMIN_SESSION_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  });

  response.cookies.set(ADMIN_CSRF_COOKIE_NAME, csrfToken, {
    httpOnly: false,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  });

  return response;
}
