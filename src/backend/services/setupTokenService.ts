import crypto from 'node:crypto';
import { AdminStatus, type AdminUser, type PasswordSetupToken } from '@prisma/client';
import { prisma } from '@backend/config/prisma';

const SETUP_TOKEN_TTL_MS = 48 * 60 * 60 * 1000; // 48 hours

export type ValidateSetupTokenResult =
  | { valid: true; tokenRow: PasswordSetupToken; adminUser: AdminUser }
  | { valid: false; reason: string };

function hashSetupToken(plainToken: string): string {
  return crypto.createHash('sha256').update(plainToken).digest('hex');
}

/**
 * Generates a cryptographically random setup token (32 bytes, base64url),
 * stores its SHA-256 hash with a 48-hour expiry, and returns the plain token.
 */
export async function createSetupToken(adminUserId: string): Promise<string> {
  const plainToken = crypto.randomBytes(32).toString('base64url');
  const tokenHash = hashSetupToken(plainToken);
  const expiresAt = new Date(Date.now() + SETUP_TOKEN_TTL_MS);

  await prisma.passwordSetupToken.create({
    data: {
      adminUserId,
      tokenHash,
      expiresAt,
    },
  });

  return plainToken;
}

/**
 * Validates a plain setup token by hashing it and checking existence,
 * single-use status, and expiration.
 */
export async function validateSetupToken(
  plainToken: string
): Promise<ValidateSetupTokenResult> {
  const trimmed = plainToken.trim();
  if (!trimmed) {
    return { valid: false, reason: 'Setup token is required.' };
  }

  const tokenHash = hashSetupToken(trimmed);
  const row = await prisma.passwordSetupToken.findUnique({
    where: { tokenHash },
    include: { adminUser: true },
  });

  if (!row) {
    return { valid: false, reason: 'Invalid setup link.' };
  }

  if (row.usedAt !== null) {
    return { valid: false, reason: 'This setup link has already been used.' };
  }

  if (row.expiresAt <= new Date()) {
    return {
      valid: false,
      reason: 'This setup link has expired. Please request a new link from your Super Admin.',
    };
  }

  return {
    valid: true,
    tokenRow: row,
    adminUser: row.adminUser,
  };
}

/**
 * Marks the setup token as used and activates the associated AdminUser
 * with their new password hash in a single database transaction.
 */
export async function consumeSetupToken(
  tokenRow: Pick<PasswordSetupToken, 'id' | 'adminUserId'>,
  newPasswordHash: string
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    await tx.passwordSetupToken.update({
      where: { id: tokenRow.id },
      data: { usedAt: new Date() },
    });

    await tx.adminUser.update({
      where: { id: tokenRow.adminUserId },
      data: {
        passwordHash: newPasswordHash,
        status: AdminStatus.ACTIVE,
        active: true,
      },
    });
  });
}

/**
 * Marks any unused setup tokens for an AdminUser as used so resending
 * invalidates all previously issued links.
 */
export async function invalidateActiveTokensFor(adminUserId: string): Promise<void> {
  await prisma.passwordSetupToken.updateMany({
    where: {
      adminUserId,
      usedAt: null,
    },
    data: {
      usedAt: new Date(),
    },
  });
}
