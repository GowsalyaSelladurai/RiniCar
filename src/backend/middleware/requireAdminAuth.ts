import { NextRequest, NextResponse } from 'next/server';
import { AdminRole, AdminStatus } from '@prisma/client';
import { prisma } from '@backend/config/prisma';
import {
  ADMIN_CSRF_COOKIE_NAME,
  ADMIN_CSRF_HEADER_NAME,
  ADMIN_SESSION_COOKIE_NAME,
  type AdminSessionPayload,
  validateCsrfToken,
  verifySessionToken,
} from '@backend/services/authService';

export type RequireAdminAuthResult =
  | { user: AdminSessionPayload; error?: never }
  | { user?: never; error: NextResponse };

/**
 * Reads and verifies the admin session cookie from a Next.js route request,
 * and confirms the user is still active with a matching tokenVersion in the DB.
 */
export async function requireAdminAuth(
  request: NextRequest
): Promise<RequireAdminAuthResult> {
  const token = request.cookies.get(ADMIN_SESSION_COOKIE_NAME)?.value;
  const user = verifySessionToken(token);

  if (!user) {
    return {
      error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    };
  }

  const dbUser = await prisma.adminUser.findUnique({
    where: { id: user.sub },
    select: { status: true, active: true, tokenVersion: true },
  });

  if (
    !dbUser ||
    dbUser.status !== AdminStatus.ACTIVE ||
    !dbUser.active ||
    dbUser.tokenVersion !== user.tokenVersion
  ) {
    return {
      error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    };
  }

  return { user };
}

/**
 * Checks whether the authenticated admin user holds one of the allowed roles.
 * Returns a 403 NextResponse if not permitted, or null if authorized.
 */
export function requireRole(
  user: AdminSessionPayload,
  allowedRoles: AdminRole[]
): NextResponse | null {
  if (!allowedRoles.includes(user.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  return null;
}

/**
 * Validates the double-submit CSRF cookie against the `x-csrf-token` header.
 * Returns a 403 NextResponse if missing or mismatched, or null if valid.
 */
export function requireCsrf(request: NextRequest): NextResponse | null {
  const cookieToken = request.cookies.get(ADMIN_CSRF_COOKIE_NAME)?.value;
  const headerToken = request.headers.get(ADMIN_CSRF_HEADER_NAME);

  if (!validateCsrfToken(cookieToken, headerToken)) {
    return NextResponse.json(
      { error: 'Invalid or missing CSRF token' },
      { status: 403 }
    );
  }

  return null;
}
