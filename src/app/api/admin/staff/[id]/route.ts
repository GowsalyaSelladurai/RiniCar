import { NextRequest, NextResponse } from 'next/server';
import { AdminRole, AdminStatus } from '@prisma/client';
import { prisma } from '@backend/config/prisma';
import {
  requireAdminAuth,
  requireCsrf,
  requireRole,
} from '@backend/middleware/requireAdminAuth';
import { recordActivity } from '@backend/services/authService';
import { invalidateActiveTokensFor } from '@backend/services/setupTokenService';
import { formatZodIssues, updateStaffSchema } from '@backend/validators/adminAuth';
import { normalizeIndianMobile } from '@shared/utils/formatters';

const SAFE_STAFF_SELECT = {
  id: true,
  username: true,
  email: true,
  whatsappNumber: true,
  fullName: true,
  role: true,
  status: true,
  active: true,
  lastLoginAt: true,
  createdAt: true,
  updatedAt: true,
} as const;

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminAuth(request);
  if (auth.error) return auth.error;

  const roleError = requireRole(auth.user, [AdminRole.SUPER_ADMIN]);
  if (roleError) return roleError;

  const csrfError = requireCsrf(request);
  if (csrfError) return csrfError;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const parsed = updateStaffSchema.safeParse(body);
  if (!parsed.success) {
    const issues = formatZodIssues(parsed.error);
    return NextResponse.json(
      { error: issues[0]?.message ?? 'Invalid request body', issues },
      { status: 400 }
    );
  }

  const { id } = await context.params;
  const target = await prisma.adminUser.findUnique({ where: { id } });

  if (!target || target.role !== AdminRole.ADMIN_STAFF) {
    return NextResponse.json({ error: 'Staff member not found' }, { status: 404 });
  }

  const updates: {
    fullName?: string;
    email?: string;
    whatsappNumber?: string;
    active?: boolean;
    status?: AdminStatus;
  } = {};

  if (parsed.data.fullName !== undefined) {
    updates.fullName = parsed.data.fullName;
  }

  if (parsed.data.email !== undefined && parsed.data.email !== target.email) {
    const dup = await prisma.adminUser.findUnique({
      where: { email: parsed.data.email },
      select: { id: true },
    });
    if (dup && dup.id !== id) {
      return NextResponse.json(
        { error: 'A user with this email already exists.' },
        { status: 409 }
      );
    }
    updates.email = parsed.data.email;
  }

  if (parsed.data.whatsappNumber !== undefined) {
    const normalizedWhatsapp = normalizeIndianMobile(parsed.data.whatsappNumber);
    if (normalizedWhatsapp !== target.whatsappNumber) {
      const dup = await prisma.adminUser.findUnique({
        where: { whatsappNumber: normalizedWhatsapp },
        select: { id: true },
      });
      if (dup && dup.id !== id) {
        return NextResponse.json(
          { error: 'A user with this WhatsApp number already exists.' },
          { status: 409 }
        );
      }
      updates.whatsappNumber = normalizedWhatsapp;
    }
  }

  if (parsed.data.active !== undefined) {
    if (!parsed.data.active && target.id === auth.user.sub) {
      return NextResponse.json(
        { error: 'You cannot deactivate your own account.' },
        { status: 400 }
      );
    }
    updates.active = parsed.data.active;
    if (!parsed.data.active) {
      updates.status = AdminStatus.DEACTIVATED;
    } else if (target.status === AdminStatus.DEACTIVATED) {
      updates.status = target.passwordHash ? AdminStatus.ACTIVE : AdminStatus.PENDING;
    }
  }

  const updated = await prisma.adminUser.update({
    where: { id },
    data: updates,
    select: SAFE_STAFF_SELECT,
  });

  await recordActivity({
    adminUserId: auth.user.sub,
    adminName: auth.user.username,
    action: 'STAFF_UPDATED',
    targetType: 'AdminUser',
    targetId: updated.id,
    details: `Updated ${updated.username}`,
  });

  return NextResponse.json({ staff: updated });
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminAuth(request);
  if (auth.error) return auth.error;

  const roleError = requireRole(auth.user, [AdminRole.SUPER_ADMIN]);
  if (roleError) return roleError;

  const csrfError = requireCsrf(request);
  if (csrfError) return csrfError;

  const { id } = await context.params;
  const target = await prisma.adminUser.findUnique({ where: { id } });

  if (!target || target.role !== AdminRole.ADMIN_STAFF) {
    return NextResponse.json({ error: 'Staff member not found' }, { status: 404 });
  }

  if (target.id === auth.user.sub) {
    return NextResponse.json(
      { error: 'You cannot delete your own account.' },
      { status: 400 }
    );
  }

  const hardDelete = request.nextUrl.searchParams.get('hard') === 'true';

  if (hardDelete) {
    await prisma.$transaction(async (tx) => {
      await tx.adminLoginOtp.deleteMany({ where: { adminUserId: id } });
      await tx.passwordSetupToken.deleteMany({ where: { adminUserId: id } });
      await tx.activityLog.updateMany({
        where: { adminUserId: id },
        data: { adminUserId: null },
      });
      await tx.adminUser.delete({ where: { id } });
    });

    await recordActivity({
      adminUserId: auth.user.sub,
      adminName: auth.user.username,
      action: 'STAFF_DELETED',
      targetType: 'AdminUser',
      targetId: id,
      details: `Permanently deleted ${target.username}`,
    });

    return NextResponse.json({ ok: true, deleted: true });
  }

  await prisma.adminUser.update({
    where: { id },
    data: {
      active: false,
      status: AdminStatus.DEACTIVATED,
    },
  });
  await invalidateActiveTokensFor(id);

  await recordActivity({
    adminUserId: auth.user.sub,
    adminName: auth.user.username,
    action: 'STAFF_DEACTIVATED',
    targetType: 'AdminUser',
    targetId: id,
    details: `Deactivated ${target.username}`,
  });

  return NextResponse.json({ ok: true, deactivated: true });
}
