import { NextRequest, NextResponse } from 'next/server';
import {
  ADMIN_CSRF_COOKIE_NAME,
  ADMIN_SESSION_COOKIE_NAME,
  recordActivity,
  verifySessionToken,
} from '@backend/services/authService';
import { requireAdminAuth, requireCsrf } from '@backend/middleware/requireAdminAuth';

export async function POST(request: NextRequest) {
  const auth = await requireAdminAuth(request);
  if (auth.error) return auth.error;

  const csrfError = requireCsrf(request);
  if (csrfError) return csrfError;

  const token = request.cookies.get(ADMIN_SESSION_COOKIE_NAME)?.value;
  const payload = verifySessionToken(token);

  if (payload) {
    await recordActivity({
      adminUserId: payload.sub,
      adminName: payload.username,
      action: 'LOGOUT',
    });
  }

  const response = NextResponse.json({ ok: true });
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
