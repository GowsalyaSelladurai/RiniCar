import { NextRequest, NextResponse } from 'next/server';
import { AdminStatus } from '@prisma/client';
import { prisma } from '@backend/config/prisma';
import {
  ADMIN_CSRF_COOKIE_NAME,
  ADMIN_SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  generateCsrfToken,
} from '@backend/services/authService';
import { requireAdminAuth } from '@backend/middleware/requireAdminAuth';

export async function GET(request: NextRequest) {
  const auth = await requireAdminAuth(request);
  if (auth.error) {
    return auth.error;
  }

  const user = await prisma.adminUser.findUnique({
    where: { id: auth.user.sub },
  });

  if (!user || user.status !== AdminStatus.ACTIVE || !user.active) {
    const response = NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    response.cookies.set(ADMIN_SESSION_COOKIE_NAME, '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 0,
    });
    response.cookies.set(ADMIN_CSRF_COOKIE_NAME, '', {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 0,
    });
    return response;
  }

  const response = NextResponse.json({
    user: {
      id: user.id,
      username: user.username,
      fullName: user.fullName,
      role: user.role,
      email: user.email,
    },
  });

  if (!request.cookies.get(ADMIN_CSRF_COOKIE_NAME)?.value) {
    response.cookies.set(ADMIN_CSRF_COOKIE_NAME, generateCsrfToken(), {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: SESSION_MAX_AGE_SECONDS,
    });
  }

  return response;
}
