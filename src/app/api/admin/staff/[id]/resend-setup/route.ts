import { NextRequest, NextResponse } from 'next/server';
import { AdminRole, AdminStatus } from '@prisma/client';
import { prisma } from '@backend/config/prisma';
import {
  requireAdminAuth,
  requireCsrf,
  requireRole,
} from '@backend/middleware/requireAdminAuth';
import { recordActivity, resolveAppBaseUrl } from '@backend/services/authService';
import {
  createSetupToken,
  invalidateActiveTokensFor,
} from '@backend/services/setupTokenService';
import {
  buildStaffSetupWhatsAppMessage,
  whatsappProvider,
} from '@backend/services/whatsappProvider';

function getValidatedSetupBaseUrl(request: NextRequest): string | null {
  try {
    return resolveAppBaseUrl(request.nextUrl.origin);
  } catch (error) {
    console.error(
      '[staff/resend-setup] Invalid APP_BASE_URL configuration:',
      error instanceof Error ? error.message : error
    );
    return null;
  }
}

export async function POST(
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

  if (target.status !== AdminStatus.PENDING) {
    return NextResponse.json(
      { error: 'Setup link can only be resent for pending staff accounts.' },
      { status: 400 }
    );
  }

  let baseUrl: string | null;
  baseUrl = getValidatedSetupBaseUrl(request);
  if (!baseUrl) {
    return NextResponse.json(
      { error: 'Server configuration error: APP_BASE_URL is not configured.' },
      { status: 500 }
    );
  }

  await invalidateActiveTokensFor(target.id);
  const plainToken = await createSetupToken(target.id);
  const setupUrl = `${baseUrl}/admin/setup-password?token=${encodeURIComponent(plainToken)}`;
  const message = buildStaffSetupWhatsAppMessage({
    fullName: target.fullName,
    email: target.email,
    whatsappNumber: target.whatsappNumber,
    setupUrl,
  });

  const sendResult = await whatsappProvider.sendMessage({
    to: target.whatsappNumber,
    templateName: 'admin_password_setup',
    params: {
      fullName: target.fullName,
      email: target.email,
      whatsappNumber: target.whatsappNumber,
      setupUrl,
      message,
    },
  });

  await recordActivity({
    adminUserId: auth.user.sub,
    adminName: auth.user.username,
    action: 'STAFF_SETUP_RESENT',
    targetType: 'AdminUser',
    targetId: target.id,
    details: `Resent setup link to ${target.username} (${target.whatsappNumber})`,
  });

  return NextResponse.json({
    ok: true,
    whatsappSent: sendResult.success,
  });
}
