import { NextRequest, NextResponse } from 'next/server';
import { AdminStatus } from '@prisma/client';
import { prisma } from '@backend/config/prisma';
import {
  hashPassword,
  recordActivity,
  verifyPasswordHash,
} from '@backend/services/authService';
import { requireAdminAuth, requireCsrf } from '@backend/middleware/requireAdminAuth';
import {
  changePasswordSchema,
  formatZodIssues,
} from '@backend/validators/adminAuth';

export async function POST(request: NextRequest) {
  const auth = await requireAdminAuth(request);
  if (auth.error) return auth.error;

  const csrfError = requireCsrf(request);
  if (csrfError) return csrfError;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const parsed = changePasswordSchema.safeParse(body);
  if (!parsed.success) {
    const issues = formatZodIssues(parsed.error);
    return NextResponse.json(
      { error: issues[0]?.message ?? 'Invalid request body', issues },
      { status: 400 }
    );
  }

  const { currentPassword, newPassword } = parsed.data;

  const user = await prisma.adminUser.findUnique({
    where: { id: auth.user.sub },
  });

  if (!user || user.status !== AdminStatus.ACTIVE || !user.active || !user.passwordHash) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { valid: isCurrentValid } = await verifyPasswordHash(
    user.passwordHash,
    currentPassword
  );
  if (!isCurrentValid) {
    return NextResponse.json(
      { error: 'Current password is incorrect' },
      { status: 400 }
    );
  }

  const newPasswordHash = await hashPassword(newPassword);
  await prisma.adminUser.update({
    where: { id: user.id },
    data: { passwordHash: newPasswordHash },
  });

  await recordActivity({
    adminUserId: user.id,
    adminName: user.fullName,
    action: 'PASSWORD_CHANGED',
  });

  return NextResponse.json({ ok: true });
}
