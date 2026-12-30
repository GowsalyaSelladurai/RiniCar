import { NextRequest, NextResponse } from 'next/server';
import {
  issuePendingOtpToken,
  recordActivity,
  verifyCredentials,
} from '@backend/services/authService';
import {
  generateAndSendOtp,
  invalidatePendingOtpsFor,
} from '@backend/services/otpService';
import {
  checkAndRecordAttempt,
  checkLoginAllowed,
} from '@backend/middleware/loginRateLimiter';
import { formatZodIssues, loginSchema } from '@backend/validators/adminAuth';
import { normalizeIndianMobile } from '@shared/utils/formatters';

function getRateLimitKey(identifier: string): string {
  const trimmed = identifier.trim();
  if (trimmed.includes('@')) {
    return trimmed.toLowerCase();
  }
  return normalizeIndianMobile(trimmed) || trimmed.toLowerCase();
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    const issues = formatZodIssues(parsed.error);
    return NextResponse.json(
      { error: issues[0]?.message ?? 'Invalid request body', issues },
      { status: 400 }
    );
  }

  const { identifier, password } = parsed.data;

  const rateLimitKey = getRateLimitKey(identifier);
  const rateLimit = checkLoginAllowed(rateLimitKey);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: 'Too many failed login attempts. Please try again later.',
        retryAfterSeconds: rateLimit.retryAfterSeconds,
      },
      { status: 429 }
    );
  }

  const user = await verifyCredentials(identifier, password);
  if (!user) {
    checkAndRecordAttempt(rateLimitKey, false);
    await recordActivity({
      adminName: identifier,
      action: 'LOGIN_FAILED',
      details: `Failed login attempt for identifier "${identifier}"`,
    });
    return NextResponse.json(
      { error: 'Invalid credentials' },
      { status: 401 }
    );
  }

  checkAndRecordAttempt(rateLimitKey, true);

  await invalidatePendingOtpsFor(user.id);
  const otpSend = await generateAndSendOtp(user);
  if (!otpSend.success) {
    return NextResponse.json(
      { error: 'Unable to send verification code. Please try again.' },
      { status: 500 }
    );
  }

  const otpToken = issuePendingOtpToken(user.id);
  const digits = user.whatsappNumber.replace(/\D/g, '');
  const whatsappNumberHint = digits.length >= 2 ? `...${digits.slice(-2)}` : '...';

  await recordActivity({
    adminUserId: user.id,
    adminName: user.fullName,
    action: 'LOGIN_OTP_SENT',
  });

  return NextResponse.json({
    otpRequired: true,
    otpToken,
    whatsappNumberHint,
  });
}
