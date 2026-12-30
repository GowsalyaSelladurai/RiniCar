import { NextRequest, NextResponse } from 'next/server';
import { AdminStatus, OtpPurpose } from '@prisma/client';
import { prisma } from '@backend/config/prisma';
import {
  issuePasswordResetToken,
  verifyPasswordResetToken,
} from '@backend/services/authService';
import { verifyOtp } from '@backend/services/otpService';
import {
  checkOtpVerifyAllowed,
  recordOtpVerifyAttempt,
} from '@backend/middleware/loginRateLimiter';
import {
  forgotPasswordVerifyOtpSchema,
  formatZodIssues,
} from '@backend/validators/adminAuth';

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const parsed = forgotPasswordVerifyOtpSchema.safeParse(body);
  if (!parsed.success) {
    const issues = formatZodIssues(parsed.error);
    return NextResponse.json(
      { error: issues[0]?.message ?? 'Invalid request body', issues },
      { status: 400 }
    );
  }

  const { resetToken, code } = parsed.data;

  const rateCheck = checkOtpVerifyAllowed(resetToken);
  if (!rateCheck.allowed) {
    return NextResponse.json(
      {
        error: 'Too many failed verification attempts. Please request a new code.',
        reason: 'too_many_attempts',
        retryAfterSeconds: rateCheck.retryAfterSeconds,
      },
      { status: 429 }
    );
  }

  const pending = verifyPasswordResetToken(resetToken, 'pending');
  if (!pending) {
    return NextResponse.json(
      {
        error: 'Reset session expired. Please start again.',
        reason: 'expired',
      },
      { status: 401 }
    );
  }

  if (pending.sub === 'unregistered') {
    recordOtpVerifyAttempt(resetToken, false);
    return NextResponse.json(
      {
        error: 'Wrong verification code. Please check and try again.',
        reason: 'invalid_code',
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
        error: 'Reset session expired. Please start again.',
        reason: 'expired',
      },
      { status: 401 }
    );
  }

  const result = await verifyOtp(user.id, code, OtpPurpose.PASSWORD_RESET);
  if (result !== 'success') {
    recordOtpVerifyAttempt(resetToken, false);

    if (result === 'too_many_attempts') {
      return NextResponse.json(
        {
          error: 'Too many incorrect attempts. Please request a new code.',
          reason: 'too_many_attempts',
        },
        { status: 401 }
      );
    }

    if (result === 'expired' || result === 'not_found') {
      return NextResponse.json(
        {
          error: 'Verification code has expired. Please request a new code.',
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

  recordOtpVerifyAttempt(resetToken, true);

  const verifiedResetToken = issuePasswordResetToken(user.id, 'verified');

  return NextResponse.json({
    ok: true,
    verifiedResetToken,
  });
}
