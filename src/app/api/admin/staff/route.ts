import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { AdminRole, AdminStatus } from '@prisma/client';
import { prisma } from '@backend/config/prisma';
import {
  requireAdminAuth,
  requireCsrf,
  requireRole,
} from '@backend/middleware/requireAdminAuth';
import { recordActivity, resolveAppBaseUrl } from '@backend/services/authService';
import { createSetupToken } from '@backend/services/setupTokenService';
import {
  buildStaffSetupWhatsAppMessage,
  whatsappProvider,
} from '@backend/services/whatsappProvider';
import { createStaffSchema, formatZodIssues } from '@backend/validators/adminAuth';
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

function getValidatedSetupBaseUrl(request: NextRequest): string | null {
  try {
    return resolveAppBaseUrl(request.nextUrl.origin);
  } catch (error) {
    console.error(
      '[staff/route] Invalid APP_BASE_URL configuration:',
      error instanceof Error ? error.message : error
    );
    return null;
  }
}

async function generateInternalUsername(email: string, fullName: string): Promise<string> {
  const rawBase = (email.split('@')[0] || fullName)
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 20);
  const base = rawBase.length >= 3 ? rawBase : `staff${rawBase}`;

  const existing = await prisma.adminUser.findUnique({
    where: { username: base },
    select: { id: true },
  });
  if (!existing) return base;

  return `${base.slice(0, 20)}_${crypto.randomBytes(3).toString('hex')}`;
}

export async function GET(request: NextRequest) {
  const auth = await requireAdminAuth(request);
  if (auth.error) return auth.error;

  const roleError = requireRole(auth.user, [AdminRole.SUPER_ADMIN]);
  if (roleError) return roleError;

  const staff = await prisma.adminUser.findMany({
    where: { role: AdminRole.ADMIN_STAFF },
    orderBy: { createdAt: 'desc' },
    select: SAFE_STAFF_SELECT,
  });

  return NextResponse.json({ staff });
}

export async function POST(request: NextRequest) {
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

  const parsed = createStaffSchema.safeParse(body);
  if (!parsed.success) {
    const issues = formatZodIssues(parsed.error);
    return NextResponse.json(
      { error: issues[0]?.message ?? 'Invalid request body', issues },
      { status: 400 }
    );
  }

  const { fullName, email } = parsed.data;
  const whatsappNumber = normalizeIndianMobile(parsed.data.whatsappNumber);

  const existing = await prisma.adminUser.findFirst({
    where: {
      OR: [{ email }, { whatsappNumber }],
    },
    select: { email: true, whatsappNumber: true },
  });

  if (existing) {
    if (existing.email === email) {
      return NextResponse.json(
        { error: 'A user with this email already exists.' },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: 'A user with this WhatsApp number already exists.' },
      { status: 409 }
    );
  }

  const baseUrl = getValidatedSetupBaseUrl(request);
  if (!baseUrl) {
    return NextResponse.json(
      { error: 'Server configuration error: APP_BASE_URL is not configured.' },
      { status: 500 }
    );
  }

  const internalUsername = await generateInternalUsername(email, fullName);

  const created = await prisma.adminUser.create({
    data: {
      fullName,
      username: internalUsername,
      email,
      whatsappNumber,
      role: AdminRole.ADMIN_STAFF,
      status: AdminStatus.PENDING,
      active: true,
      passwordHash: null,
      createdById: auth.user.sub,
    },
    select: SAFE_STAFF_SELECT,
  });

  const plainToken = await createSetupToken(created.id);
  const setupUrl = `${baseUrl}/admin/setup-password?token=${encodeURIComponent(plainToken)}`;
  const message = buildStaffSetupWhatsAppMessage({
    fullName: created.fullName,
    email: created.email,
    whatsappNumber: created.whatsappNumber,
    setupUrl,
  });

  const sendResult = await whatsappProvider.sendMessage({
    to: created.whatsappNumber,
    templateName: 'admin_password_setup',
    params: {
      fullName: created.fullName,
      email: created.email,
      whatsappNumber: created.whatsappNumber,
      setupUrl,
      message,
    },
  });

  await recordActivity({
    adminUserId: auth.user.sub,
    adminName: auth.user.username,
    action: 'STAFF_INVITED',
    targetType: 'AdminUser',
    targetId: created.id,
    details: `Invited ${created.fullName} (${created.email} / ${created.whatsappNumber})`,
  });

  return NextResponse.json(
    {
      staff: created,
      whatsappSent: sendResult.success,
    },
    { status: 201 }
  );
}
