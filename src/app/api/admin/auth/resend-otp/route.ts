import { NextRequest, NextResponse } from 'next/server';
import { AdminStatus } from '@prisma/client';
import { prisma } from '@backend/config/prisma';
import {
  recordActivity,
  verifyPendingOtpToken,
} from '@backend/services/authService';
import {
  generateAndSendOtp,
  invalidatePendingOtpsFor,
} from '@backend/services/otpService';
import { checkAndRecordOtpResend } from '@backend/middleware/loginRateLimiter';
import { formatZodIssues, resendOtpSchema } from '@backend/validators/adminAuth';

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const parsed = resendOtpSchema.safeParse(body);
  if (!parsed.success) {
    const issues = formatZodIssues(parsed.error);
    return NextResponse.json(
      { error: issues[0]?.message ?? 'Invalid request body', issues },
      { status: 400 }
    );
  }

  const { otpToken } = parsed.data;

  const pending = verifyPendingOtpToken(otpToken);
  if (!pending) {
    return NextResponse.json(
      { error: 'Verification session expired. Please sign in again.' },
      { status: 401 }
    );
  }

  const resendCheck = checkAndRecordOtpResend(otpToken);
  if (!resendCheck.allowed) {
    return NextResponse.json(
      { error: 'Maximum resend limit reached. Please sign in again.' },
      { status: 429 }
    );
  }

  const user = await prisma.adminUser.findUnique({
    where: { id: pending.sub },
  });

  if (!user || user.status !== AdminStatus.ACTIVE || !user.active) {
    return NextResponse.json(
      { error: 'Verification session expired. Please sign in again.' },
      { status: 401 }
    );
  }

  await invalidatePendingOtpsFor(user.id);
  const otpSend = await generateAndSendOtp(user);
  if (!otpSend.success) {
    return NextResponse.json(
      { error: 'Unable to send verification code. Please try again.' },
      { status: 500 }
    );
  }

  await recordActivity({
    adminUserId: user.id,
    adminName: user.fullName,
    action: 'LOGIN_OTP_RESENT',
  });

  return NextResponse.json({ ok: true });
}
