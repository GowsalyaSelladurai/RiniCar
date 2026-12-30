import { NextRequest, NextResponse } from 'next/server';
import { AdminStatus, OtpPurpose } from '@prisma/client';
import { prisma } from '@backend/config/prisma';
import {
  hashPassword,
  recordActivity,
  verifyPasswordResetToken,
} from '@backend/services/authService';
import { invalidatePendingOtpsFor } from '@backend/services/otpService';
import {
  formatZodIssues,
  resetPasswordSchema,
} from '@backend/validators/adminAuth';

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const parsed = resetPasswordSchema.safeParse(body);
  if (!parsed.success) {
    const issues = formatZodIssues(parsed.error);
    return NextResponse.json(
      { error: issues[0]?.message ?? 'Invalid request body', issues },
      { status: 400 }
    );
  }

  const { verifiedResetToken, newPassword } = parsed.data;

  const verified = verifyPasswordResetToken(verifiedResetToken, 'verified');
  if (!verified || verified.sub === 'unregistered') {
    return NextResponse.json(
      { error: 'Reset verification expired. Please start again.' },
      { status: 401 }
    );
  }

  const user = await prisma.adminUser.findUnique({
    where: { id: verified.sub },
  });

  if (!user || user.status !== AdminStatus.ACTIVE || !user.active) {
    return NextResponse.json(
      { error: 'Account is not active.' },
      { status: 401 }
    );
  }

  const newPasswordHash = await hashPassword(newPassword);

  await prisma.adminUser.update({
    where: { id: user.id },
    data: {
      passwordHash: newPasswordHash,
      tokenVersion: { increment: 1 },
    },
  });

  await invalidatePendingOtpsFor(user.id, OtpPurpose.PASSWORD_RESET);

  await recordActivity({
    adminUserId: user.id,
    adminName: user.fullName,
    action: 'PASSWORD_RESET_COMPLETED',
  });

  return NextResponse.json({ ok: true });
}
