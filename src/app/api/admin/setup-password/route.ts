import { NextRequest, NextResponse } from 'next/server';
import { hashPassword, recordActivity } from '@backend/services/authService';
import {
  consumeSetupToken,
  validateSetupToken,
} from '@backend/services/setupTokenService';
import {
  checkAndRecordAttempt,
  checkLoginAllowed,
} from '@backend/middleware/loginRateLimiter';
import {
  formatZodIssues,
  setupPasswordSchema,
} from '@backend/validators/adminAuth';

function getRateLimitKey(request: NextRequest, token: string): string {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const ip = forwarded || request.headers.get('x-real-ip') || 'unknown';
  const tokenPrefix = token.slice(0, 8);
  return `setup:${ip}:${tokenPrefix}`;
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const parsed = setupPasswordSchema.safeParse(body);
  if (!parsed.success) {
    const issues = formatZodIssues(parsed.error);
    return NextResponse.json(
      { error: issues[0]?.message ?? 'Invalid request body', issues },
      { status: 400 }
    );
  }

  const { token, newPassword } = parsed.data;

  const rateKey = getRateLimitKey(request, token);
  const rateLimit = checkLoginAllowed(rateKey);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: 'Too many failed attempts. Please try again later.',
        retryAfterSeconds: rateLimit.retryAfterSeconds,
      },
      { status: 429 }
    );
  }

  const validation = await validateSetupToken(token);
  if (!validation.valid) {
    checkAndRecordAttempt(rateKey, false);
    return NextResponse.json({ error: validation.reason }, { status: 400 });
  }

  checkAndRecordAttempt(rateKey, true);

  const newPasswordHash = await hashPassword(newPassword);
  await consumeSetupToken(validation.tokenRow, newPasswordHash);

  await recordActivity({
    adminUserId: validation.adminUser.id,
    adminName: validation.adminUser.fullName,
    action: 'ACCOUNT_ACTIVATED',
    targetType: 'AdminUser',
    targetId: validation.adminUser.id,
    details: `Activated account "${validation.adminUser.username}" via setup link`,
  });

  return NextResponse.json({ ok: true });
}
