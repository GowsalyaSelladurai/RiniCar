import crypto from 'node:crypto';
import argon2 from 'argon2';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { AdminRole, AdminStatus, type AdminUser } from '@prisma/client';
import { prisma } from '@backend/config/prisma';
import { normalizeIndianMobile } from '@shared/utils/formatters';

export const ADMIN_SESSION_COOKIE_NAME = 'rini_admin_session';
export const ADMIN_CSRF_COOKIE_NAME = 'rini_admin_csrf';
export const ADMIN_CSRF_HEADER_NAME = 'x-csrf-token';
export const SESSION_MAX_AGE_SECONDS = 8 * 60 * 60; // 8 hours
export const PENDING_OTP_MAX_AGE_SECONDS = 5 * 60; // 5 minutes

export type SafeAdminUser = Omit<AdminUser, 'passwordHash'>;

export interface AdminSessionPayload {
  sub: string;
  role: AdminRole;
  username: string;
  tokenVersion: number;
}

export interface RecordActivityInput {
  adminUserId?: string | null;
  adminName: string;
  action: string;
  targetType?: string | null;
  targetId?: string | null;
  details?: string | null;
}

function getJwtSecret(): string | null {
  const secret = process.env.JWT_SECRET?.trim();
  return secret && secret.length > 0 ? secret : null;
}

/**
 * Resolves and validates the server-side base URL for staff password setup links.
 * - Uses `APP_BASE_URL` (must be http:// or https://).
 * - In production, `APP_BASE_URL` is mandatory (never falls back to request headers).
 * - In development, falls back to the request origin (or http://localhost:3000).
 */
export function resolveAppBaseUrl(requestOrigin?: string): string {
  const configured = process.env.APP_BASE_URL?.trim();

  if (configured) {
    let parsed: URL;
    try {
      parsed = new URL(configured);
    } catch {
      throw new Error('APP_BASE_URL must be a valid http:// or https:// URL.');
    }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      throw new Error('APP_BASE_URL must use http:// or https:// protocol.');
    }
    return configured.replace(/\/+$/, '');
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('APP_BASE_URL is required in production.');
  }

  const devFallback = requestOrigin?.trim() || 'http://localhost:3000';
  const parsedFallback = new URL(devFallback);
  if (parsedFallback.protocol !== 'http:' && parsedFallback.protocol !== 'https:') {
    return 'http://localhost:3000';
  }
  return devFallback.replace(/\/+$/, '');
}

function stripPasswordHash(user: AdminUser): SafeAdminUser {
  const { passwordHash: _passwordHash, ...safeUser } = user;
  void _passwordHash;
  return safeUser;
}

/**
 * Hashes a password using argon2id.
 */
export async function hashPassword(password: string): Promise<string> {
  return argon2.hash(password, { type: argon2.argon2id });
}

/**
 * Verifies a password against an argon2 or legacy bcrypt hash.
 * Indicates `needsMigration: true` when a legacy bcrypt hash verifies successfully.
 */
export async function verifyPasswordHash(
  storedHash: string,
  password: string
): Promise<{ valid: boolean; needsMigration: boolean }> {
  if (storedHash.startsWith('$argon2')) {
    const valid = await argon2.verify(storedHash, password);
    return { valid, needsMigration: false };
  }

  if (
    storedHash.startsWith('$2a$') ||
    storedHash.startsWith('$2b$') ||
    storedHash.startsWith('$2y$')
  ) {
    const valid = await bcrypt.compare(password, storedHash);
    return { valid, needsMigration: valid };
  }

  return { valid: false, needsMigration: false };
}

/**
 * Looks up an active AdminUser by normalized WhatsApp number.
 */
export async function findActiveAdminByWhatsapp(
  rawWhatsapp: string
): Promise<AdminUser | null> {
  const trimmed = rawWhatsapp.trim();
  const normalizedPhone = normalizeIndianMobile(trimmed);
  if (!normalizedPhone) {
    return null;
  }

  const candidates = Array.from(
    new Set([
      normalizedPhone,
      `+91${normalizedPhone}`,
      `91${normalizedPhone}`,
      trimmed,
    ])
  );

  const user = await prisma.adminUser.findFirst({
    where: {
      whatsappNumber: { in: candidates },
    },
  });

  if (!user || user.status !== AdminStatus.ACTIVE || !user.active) {
    return null;
  }

  return user;
}

/**
 * Looks up an AdminUser by email (when identifier contains "@") or normalized
 * WhatsApp number, verifies they are active and ACTIVE status, and compares
 * the plaintext password against their stored hash (transparently migrating
 * legacy bcrypt hashes to argon2id on success).
 */
export async function verifyCredentials(
  identifier: string,
  password: string
): Promise<SafeAdminUser | null> {
  const trimmed = identifier.trim();
  if (!trimmed || !password) {
    return null;
  }

  let user: AdminUser | null = null;

  if (trimmed.includes('@')) {
    user = await prisma.adminUser.findFirst({
      where: {
        email: {
          equals: trimmed.toLowerCase(),
          mode: 'insensitive',
        },
      },
    });
  } else {
    const normalizedPhone = normalizeIndianMobile(trimmed);
    if (!normalizedPhone) {
      return null;
    }

    const candidates = Array.from(
      new Set([
        normalizedPhone,
        `+91${normalizedPhone}`,
        `91${normalizedPhone}`,
        trimmed,
      ])
    );

    user = await prisma.adminUser.findFirst({
      where: {
        whatsappNumber: { in: candidates },
      },
    });
  }

  if (!user || user.status !== AdminStatus.ACTIVE || !user.active || !user.passwordHash) {
    return null;
  }

  const { valid, needsMigration } = await verifyPasswordHash(user.passwordHash, password);
  if (!valid) {
    return null;
  }

  if (needsMigration) {
    const migratedHash = await hashPassword(password);
    await prisma.adminUser.update({
      where: { id: user.id },
      data: { passwordHash: migratedHash },
    });
  }

  return stripPasswordHash(user);
}

/**
 * Signs an 8-hour JWT session token for an authenticated AdminUser.
 */
export function issueSessionToken(
  user: Pick<AdminUser, 'id' | 'role' | 'username' | 'tokenVersion'>
): string {
  const secret = getJwtSecret();
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is not configured.');
  }

  const payload: AdminSessionPayload = {
    sub: user.id,
    role: user.role,
    username: user.username,
    tokenVersion: user.tokenVersion,
  };

  return jwt.sign(payload, secret, { expiresIn: SESSION_MAX_AGE_SECONDS });
}

/**
 * Verifies and decodes a session JWT. Returns null if missing, invalid, or expired.
 */
export function verifySessionToken(token: string | undefined | null): AdminSessionPayload | null {
  if (!token) {
    return null;
  }

  const secret = getJwtSecret();
  if (!secret) {
    return null;
  }

  try {
    const decoded = jwt.verify(token, secret);
    if (
      typeof decoded !== 'object' ||
      decoded === null ||
      'purpose' in decoded ||
      typeof decoded.sub !== 'string' ||
      typeof decoded.username !== 'string' ||
      (decoded.role !== AdminRole.SUPER_ADMIN && decoded.role !== AdminRole.ADMIN_STAFF)
    ) {
      return null;
    }

    return {
      sub: decoded.sub,
      role: decoded.role,
      username: decoded.username,
      tokenVersion: typeof decoded.tokenVersion === 'number' ? decoded.tokenVersion : 0,
    };
  } catch {
    return null;
  }
}

/**
 * Signs a short-lived (5-minute) pending-OTP JWT.
 * This is NOT a session token and is rejected by verifySessionToken / requireAdminAuth.
 */
export function issuePendingOtpToken(adminUserId: string): string {
  const secret = getJwtSecret();
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is not configured.');
  }

  return jwt.sign(
    { sub: adminUserId, purpose: 'otp_pending' },
    secret,
    { expiresIn: PENDING_OTP_MAX_AGE_SECONDS }
  );
}

/**
 * Verifies a pending-OTP JWT and ensures purpose === 'otp_pending'.
 */
export function verifyPendingOtpToken(
  token: string | undefined | null
): { sub: string } | null {
  if (!token) {
    return null;
  }

  const secret = getJwtSecret();
  if (!secret) {
    return null;
  }

  try {
    const decoded = jwt.verify(token, secret);
    if (
      typeof decoded !== 'object' ||
      decoded === null ||
      typeof decoded.sub !== 'string' ||
      decoded.purpose !== 'otp_pending'
    ) {
      return null;
    }
    return { sub: decoded.sub };
  } catch {
    return null;
  }
}

/**
 * Signs a short-lived (5-minute) password-reset JWT for either the
 * pending-OTP stage or the verified-OTP stage.
 */
export function issuePasswordResetToken(
  adminUserId: string,
  stage: 'pending' | 'verified'
): string {
  const secret = getJwtSecret();
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is not configured.');
  }

  const purpose =
    stage === 'pending' ? 'password_reset_pending' : 'password_reset_verified';

  return jwt.sign({ sub: adminUserId, purpose }, secret, {
    expiresIn: PENDING_OTP_MAX_AGE_SECONDS,
  });
}

/**
 * Verifies a password-reset JWT and ensures its purpose matches the expected stage.
 */
export function verifyPasswordResetToken(
  token: string | undefined | null,
  stage: 'pending' | 'verified'
): { sub: string } | null {
  if (!token) {
    return null;
  }

  const secret = getJwtSecret();
  if (!secret) {
    return null;
  }

  const expectedPurpose =
    stage === 'pending' ? 'password_reset_pending' : 'password_reset_verified';

  try {
    const decoded = jwt.verify(token, secret);
    if (
      typeof decoded !== 'object' ||
      decoded === null ||
      typeof decoded.sub !== 'string' ||
      decoded.purpose !== expectedPurpose
    ) {
      return null;
    }
    return { sub: decoded.sub };
  } catch {
    return null;
  }
}

/**
 * Generates a cryptographically random double-submit CSRF token (32 bytes, base64url).
 */
export function generateCsrfToken(): string {
  return crypto.randomBytes(32).toString('base64url');
}

/**
 * Constant-time comparison between the CSRF cookie and request header.
 */
export function validateCsrfToken(
  cookieValue: string | undefined | null,
  headerValue: string | undefined | null
): boolean {
  if (!cookieValue || !headerValue) {
    return false;
  }

  const cookieBuf = Buffer.from(cookieValue, 'utf8');
  const headerBuf = Buffer.from(headerValue, 'utf8');

  if (cookieBuf.length !== headerBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(cookieBuf, headerBuf);
}

/**
 * Writes an ActivityLog entry. Failures are logged but never thrown so audit
 * logging cannot break the calling request.
 */
export async function recordActivity(input: RecordActivityInput): Promise<void> {
  try {
    await prisma.activityLog.create({
      data: {
        adminUserId: input.adminUserId ?? null,
        adminName: input.adminName,
        action: input.action,
        targetType: input.targetType ?? null,
        targetId: input.targetId ?? null,
        details: input.details ?? null,
      },
    });
  } catch (error) {
    console.error(
      '[recordActivity] Failed to write ActivityLog:',
      error instanceof Error ? error.message : error
    );
  }
}
