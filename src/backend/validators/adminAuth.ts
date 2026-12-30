import { z } from 'zod';
import { normalizeIndianMobile } from '@shared/utils/formatters';

export const loginSchema = z.object({
  identifier: z.string().trim().min(1, 'Email or WhatsApp number is required.'),
  password: z.string().min(1, 'Password is required.'),
});

export const verifyOtpSchema = z.object({
  otpToken: z.string().trim().min(1, 'Verification token is required.'),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Verification code must be a 6-digit number.'),
});

export const resendOtpSchema = z.object({
  otpToken: z.string().trim().min(1, 'Verification token is required.'),
});

export const strongPasswordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters.')
  .regex(/[A-Z]/, 'Password must include at least one uppercase letter (A-Z).')
  .regex(/[a-z]/, 'Password must include at least one lowercase letter (a-z).')
  .regex(/[0-9]/, 'Password must include at least one number (0-9).')
  .regex(/[^A-Za-z0-9]/, 'Password must include at least one special character.');

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required.'),
  newPassword: strongPasswordSchema,
});

export const setupPasswordSchema = z.object({
  token: z.string().trim().min(1, 'Setup token is required.'),
  newPassword: strongPasswordSchema,
});

export function formatZodIssues(error: z.ZodError): Array<{
  field: string;
  message: string;
}> {
  return error.issues.map((issue) => ({
    field: issue.path.join('.') || 'body',
    message: issue.message,
  }));
}

const whatsappNumberSchema = z
  .string()
  .trim()
  .refine((val) => {
    const normalized = normalizeIndianMobile(val);
    return normalized.length >= 8 && normalized.length <= 15;
  }, 'Enter a valid WhatsApp number (at least 8 digits).');

export const createStaffSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters.')
    .max(60, 'Full name must be at most 60 characters.'),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Enter a valid email address.'),
  whatsappNumber: whatsappNumberSchema,
});

export const updateStaffSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters.')
    .max(60, 'Full name must be at most 60 characters.')
    .optional(),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Enter a valid email address.')
    .optional(),
  whatsappNumber: whatsappNumberSchema.optional(),
  active: z.boolean().optional(),
});

export const forgotPasswordSchema = z.object({
  whatsappNumber: whatsappNumberSchema,
});

export const forgotPasswordVerifyOtpSchema = z.object({
  resetToken: z.string().trim().min(1, 'Reset token is required.'),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Verification code must be a 6-digit number.'),
});

export const resetPasswordSchema = z.object({
  verifiedResetToken: z
    .string()
    .trim()
    .min(1, 'Verified reset token is required.'),
  newPassword: strongPasswordSchema,
});
