import { NextRequest, NextResponse } from 'next/server';
import { OtpPurpose } from '@prisma/client';
import {
  findActiveAdminByWhatsapp,
  issuePasswordResetToken,
  recordActivity,
} from '@backend/services/authService';
import {
  generateAndSendOtp,
  invalidatePendingOtpsFor,
} from '@backend/services/otpService';
import {
  checkAndRecordAttempt,
  checkLoginAllowed,
} from '@backend/middleware/loginRateLimiter';
import {
  forgotPasswordSchema,
  formatZodIssues,
} from '@backend/validators/adminAuth';
import { normalizeIndianMobile } from '@shared/utils/formatters';

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    const issues = formatZodIssues(parsed.error);
    return NextResponse.json(
      { error: issues[0]?.message ?? 'Invalid request body', issues },
      { status: 400 }
    );
  }

  const { whatsappNumber } = parsed.data;
  const normalizedPhone = normalizeIndianMobile(whatsappNumber);
  const rateLimitKey = `forgot:${normalizedPhone}`;

  const rateLimit = checkLoginAllowed(rateLimitKey);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: 'Too many password reset requests. Please try again later.',
        retryAfterSeconds: rateLimit.retryAfterSeconds,
      },
      { status: 429 }
    );
  }

  checkAndRecordAttempt(rateLimitKey, false);

  const digits = normalizedPhone.replace(/\D/g, '');
  const whatsappNumberHint = digits.length >= 2 ? `...${digits.slice(-2)}` : '...';

  const user = await findActiveAdminByWhatsapp(whatsappNumber);
  if (!user) {
    // Prevent account enumeration by returning the same shape as an active user.
    const dummyToken = issuePasswordResetToken('unregistered', 'pending');
    return NextResponse.json({
      otpRequired: true,
      resetToken: dummyToken,
      whatsappNumberHint,
    });
  }

  await invalidatePendingOtpsFor(user.id, OtpPurpose.PASSWORD_RESET);
  const otpSend = await generateAndSendOtp(user, OtpPurpose.PASSWORD_RESET);
  if (!otpSend.success) {
    return NextResponse.json(
      { error: 'Unable to send verification code. Please try again.' },
      { status: 500 }
    );
  }

  const resetToken = issuePasswordResetToken(user.id, 'pending');

  await recordActivity({
    adminUserId: user.id,
    adminName: user.fullName,
    action: 'PASSWORD_RESET_OTP_SENT',
  });

  return NextResponse.json({
    otpRequired: true,
    resetToken,
    whatsappNumberHint,
  });
}
