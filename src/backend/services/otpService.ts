import crypto from 'node:crypto';
import { OtpPurpose, type AdminUser } from '@prisma/client';
import { prisma } from '@backend/config/prisma';
import { whatsappProvider } from '@backend/services/whatsappProvider';

const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
const MAX_OTP_ATTEMPTS = 5;

export type VerifyOtpResult =
  | 'success'
  | 'invalid_code'
  | 'expired'
  | 'too_many_attempts'
  | 'not_found';

function hashOtpCode(code: string): string {
  return crypto.createHash('sha256').update(code).digest('hex');
}

/**
 * Generates a random 6-digit numeric OTP, stores its SHA-256 hash with a
 * 5-minute expiry for the given purpose, and sends it via WhatsApp.
 */
export async function generateAndSendOtp(
  adminUser: Pick<AdminUser, 'id' | 'fullName' | 'whatsappNumber'>,
  purpose: OtpPurpose = OtpPurpose.LOGIN
): Promise<{ success: boolean; error?: string }> {
  const code = crypto.randomInt(0, 1_000_000).toString().padStart(6, '0');
  const codeHash = hashOtpCode(code);
  const expiresAt = new Date(Date.now() + OTP_TTL_MS);

  await prisma.adminLoginOtp.create({
    data: {
      adminUserId: adminUser.id,
      purpose,
      codeHash,
      expiresAt,
    },
  });

  const templateName =
    purpose === OtpPurpose.PASSWORD_RESET
      ? 'admin_password_reset_otp'
      : 'admin_login_otp';

  const result = await whatsappProvider.sendMessage({
    to: adminUser.whatsappNumber,
    templateName,
    params: {
      fullName: adminUser.fullName,
      code,
    },
  });

  return {
    success: result.success,
    error: result.error,
  };
}

/**
 * Verifies a submitted 6-digit OTP against the most recent unused AdminLoginOtp
 * for the user and matching purpose, incrementing attempts regardless of outcome.
 */
export async function verifyOtp(
  adminUserId: string,
  submittedCode: string,
  purpose: OtpPurpose = OtpPurpose.LOGIN
): Promise<VerifyOtpResult> {
  const row = await prisma.adminLoginOtp.findFirst({
    where: {
      adminUserId,
      purpose,
      usedAt: null,
    },
    orderBy: { createdAt: 'desc' },
  });

  if (!row) {
    return 'not_found';
  }

  const updated = await prisma.adminLoginOtp.update({
    where: { id: row.id },
    data: { attempts: { increment: 1 } },
  });

  if (updated.attempts > MAX_OTP_ATTEMPTS) {
    return 'too_many_attempts';
  }

  if (row.expiresAt <= new Date()) {
    return 'expired';
  }

  const submittedHash = hashOtpCode(submittedCode.trim());
  const expectedBuf = Buffer.from(row.codeHash, 'hex');
  const submittedBuf = Buffer.from(submittedHash, 'hex');

  if (
    expectedBuf.length !== submittedBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, submittedBuf)
  ) {
    return 'invalid_code';
  }

  await prisma.adminLoginOtp.update({
    where: { id: row.id },
    data: { usedAt: new Date() },
  });

  return 'success';
}

/**
 * Marks any unused OTPs for an AdminUser and purpose as used.
 */
export async function invalidatePendingOtpsFor(
  adminUserId: string,
  purpose: OtpPurpose = OtpPurpose.LOGIN
): Promise<void> {
  await prisma.adminLoginOtp.updateMany({
    where: {
      adminUserId,
      purpose,
      usedAt: null,
    },
    data: {
      usedAt: new Date(),
    },
  });
}
