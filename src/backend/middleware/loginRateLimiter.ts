const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes
const MAX_FAILED_ATTEMPTS = 5;

interface AttemptRecord {
  count: number;
  firstAttemptAt: number;
  lockedUntil?: number;
}

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds?: number;
}

/**
 * Note: This rate limiter is per-instance / in-memory.
 * If the application ever scales to multiple instances, move this state to Redis or a shared store.
 */
const attemptStore = new Map<string, AttemptRecord>();

function normalizeKey(identifier: string): string {
  return identifier.trim().toLowerCase();
}

function getActiveLockoutSeconds(key: string, now: number): number | null {
  const record = attemptStore.get(key);
  if (!record) {
    return null;
  }

  if (record.lockedUntil !== undefined) {
    if (now < record.lockedUntil) {
      return Math.max(1, Math.ceil((record.lockedUntil - now) / 1000));
    }
    // Lockout period has elapsed
    attemptStore.delete(key);
    return null;
  }

  if (now - record.firstAttemptAt > WINDOW_MS) {
    // Failure window has expired
    attemptStore.delete(key);
    return null;
  }

  return null;
}

/**
 * Read-only check to see whether an identifier is currently locked out.
 */
export function checkLoginAllowed(identifier: string): RateLimitResult {
  const key = normalizeKey(identifier);
  if (!key) {
    return { allowed: true };
  }

  const retryAfterSeconds = getActiveLockoutSeconds(key, Date.now());
  if (retryAfterSeconds !== null) {
    return { allowed: false, retryAfterSeconds };
  }

  return { allowed: true };
}

/**
 * Records a login attempt outcome for an identifier.
 * - On success: clears the failure counter for that identifier.
 * - On failure: increments the counter (5 failures in 15 min locks for 15 min).
 */
export function checkAndRecordAttempt(identifier: string, success: boolean): RateLimitResult {
  const key = normalizeKey(identifier);
  if (!key) {
    return { allowed: true };
  }

  if (success) {
    attemptStore.delete(key);
    return { allowed: true };
  }

  const now = Date.now();
  const activeLockout = getActiveLockoutSeconds(key, now);
  if (activeLockout !== null) {
    return { allowed: false, retryAfterSeconds: activeLockout };
  }

  const existing = attemptStore.get(key);
  const nextCount = existing ? existing.count + 1 : 1;
  const firstAttemptAt = existing ? existing.firstAttemptAt : now;

  if (nextCount >= MAX_FAILED_ATTEMPTS) {
    attemptStore.set(key, {
      count: nextCount,
      firstAttemptAt,
      lockedUntil: now + LOCKOUT_MS,
    });
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil(LOCKOUT_MS / 1000),
    };
  }

  attemptStore.set(key, {
    count: nextCount,
    firstAttemptAt,
  });

  return { allowed: true };
}

// --- OTP verification & resend rate limiters (separate in-memory stores) ---

const VERIFY_WINDOW_MS = 5 * 60 * 1000; // 5 minutes
const VERIFY_LOCKOUT_MS = 5 * 60 * 1000; // 5 minutes
const MAX_VERIFY_ATTEMPTS = 5;

const RESEND_WINDOW_MS = 5 * 60 * 1000; // 5 minutes (matches pending OTP token lifetime)
const MAX_RESENDS_PER_TOKEN = 3;

interface VerifyRecord {
  count: number;
  firstAttemptAt: number;
  lockedUntil?: number;
}

interface ResendRecord {
  count: number;
  firstResendAt: number;
}

const verifyStore = new Map<string, VerifyRecord>();
const resendStore = new Map<string, ResendRecord>();

export function checkOtpVerifyAllowed(otpToken: string): {
  allowed: boolean;
  retryAfterSeconds?: number;
} {
  const record = verifyStore.get(otpToken);
  if (!record) return { allowed: true };

  const now = Date.now();
  if (record.lockedUntil !== undefined) {
    if (now < record.lockedUntil) {
      return {
        allowed: false,
        retryAfterSeconds: Math.max(1, Math.ceil((record.lockedUntil - now) / 1000)),
      };
    }
    verifyStore.delete(otpToken);
    return { allowed: true };
  }

  if (now - record.firstAttemptAt > VERIFY_WINDOW_MS) {
    verifyStore.delete(otpToken);
  }

  return { allowed: true };
}

export function recordOtpVerifyAttempt(
  otpToken: string,
  success: boolean
): { allowed: boolean; retryAfterSeconds?: number } {
  if (success) {
    verifyStore.delete(otpToken);
    return { allowed: true };
  }

  const check = checkOtpVerifyAllowed(otpToken);
  if (!check.allowed) return check;

  const now = Date.now();
  const existing = verifyStore.get(otpToken);
  const nextCount = existing ? existing.count + 1 : 1;
  const firstAttemptAt = existing ? existing.firstAttemptAt : now;

  if (nextCount >= MAX_VERIFY_ATTEMPTS) {
    verifyStore.set(otpToken, {
      count: nextCount,
      firstAttemptAt,
      lockedUntil: now + VERIFY_LOCKOUT_MS,
    });
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil(VERIFY_LOCKOUT_MS / 1000),
    };
  }

  verifyStore.set(otpToken, { count: nextCount, firstAttemptAt });
  return { allowed: true };
}

export function checkAndRecordOtpResend(otpToken: string): { allowed: boolean } {
  const now = Date.now();
  const existing = resendStore.get(otpToken);

  if (existing && now - existing.firstResendAt > RESEND_WINDOW_MS) {
    resendStore.delete(otpToken);
  }

  const current = resendStore.get(otpToken);
  const nextCount = current ? current.count + 1 : 1;
  if (nextCount > MAX_RESENDS_PER_TOKEN) {
    return { allowed: false };
  }

  resendStore.set(otpToken, {
    count: nextCount,
    firstResendAt: current ? current.firstResendAt : now,
  });

  return { allowed: true };
}
