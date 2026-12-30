"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { UserRole } from "@shared/enums";
import type { AdminUser } from "@shared/types";
import { getAdminCsrfToken } from "@portals/admin/utils/csrf";

export const SUPER_ADMIN_ONLY_ROUTES = [
  "/admin/staff",
  "/admin/settings",
  "/admin/reports",
  "/admin/activity-log",
];

export function canAccessAdminRoute(role: UserRole, href: string): boolean {
  if (role === UserRole.SUPER_ADMIN) return true;
  return !SUPER_ADMIN_ONLY_ROUTES.some((restricted) =>
    href.startsWith(restricted)
  );
}

export interface AdminSession {
  user: AdminUser;
}

export interface LoginResult {
  ok: boolean;
  otpRequired?: boolean;
  otpToken?: string;
  whatsappNumberHint?: string;
  error?: string;
  retryAfterSeconds?: number;
}

export interface VerifyOtpResult {
  ok: boolean;
  error?: string;
  reason?: "invalid_code" | "expired" | "too_many_attempts";
  retryAfterSeconds?: number;
}

export interface ResendOtpResult {
  ok: boolean;
  error?: string;
}

interface ApiAdminUser {
  id: string;
  username: string;
  fullName: string;
  email: string;
  role: string;
}

interface AdminAuthContextValue {
  isAuthHydrated: boolean;
  session: AdminSession | null;
  isAuthenticated: boolean;
  isSuperAdmin: boolean;
  login: (params: {
    identifier: string;
    password: string;
  }) => Promise<LoginResult>;
  verifyOtp: (params: {
    otpToken: string;
    code: string;
  }) => Promise<VerifyOtpResult>;
  resendOtp: (params: { otpToken: string }) => Promise<ResendOtpResult>;
  logout: () => Promise<void>;
  canAccessRoute: (href: string) => boolean;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

function mapApiRole(role: string): UserRole {
  if (role === "SUPER_ADMIN" || role === UserRole.SUPER_ADMIN) {
    return UserRole.SUPER_ADMIN;
  }
  return UserRole.ADMIN_STAFF;
}

function mapApiUser(apiUser: ApiAdminUser): AdminUser {
  return {
    id: apiUser.id,
    username: apiUser.username,
    fullName: apiUser.fullName,
    email: apiUser.email,
    role: mapApiRole(apiUser.role),
    active: true,
  };
}

export function AdminAuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [session, setSession] = useState<AdminSession | null>(null);
  const [isAuthHydrated, setIsAuthHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function hydrateSession() {
      try {
        const res = await fetch("/api/admin/auth/me", {
          method: "GET",
          credentials: "include",
        });
        if (!res.ok) {
          if (!cancelled) setSession(null);
          return;
        }
        const data = (await res.json()) as { user?: ApiAdminUser };
        if (!cancelled && data.user) {
          setSession({ user: mapApiUser(data.user) });
        } else if (!cancelled) {
          setSession(null);
        }
      } catch {
        if (!cancelled) setSession(null);
      } finally {
        if (!cancelled) setIsAuthHydrated(true);
      }
    }

    void hydrateSession();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(
    async ({
      identifier,
      password,
    }: {
      identifier: string;
      password: string;
    }): Promise<LoginResult> => {
      try {
        const res = await fetch("/api/admin/auth/login", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ identifier, password }),
        });

        const data = (await res.json().catch(() => ({}))) as {
          otpRequired?: boolean;
          otpToken?: string;
          whatsappNumberHint?: string;
          user?: ApiAdminUser;
          error?: string;
          retryAfterSeconds?: number;
        };

        if (res.status === 429) {
          return {
            ok: false,
            error:
              data.error ??
              "Too many failed login attempts. Please try again later.",
            retryAfterSeconds: data.retryAfterSeconds,
          };
        }

        if (!res.ok) {
          return {
            ok: false,
            error: data.error ?? "Invalid username or password",
          };
        }

        if (data.otpRequired && data.otpToken) {
          return {
            ok: true,
            otpRequired: true,
            otpToken: data.otpToken,
            whatsappNumberHint: data.whatsappNumberHint ?? "...",
          };
        }

        if (data.user) {
          setSession({ user: mapApiUser(data.user) });
          return { ok: true };
        }

        return {
          ok: false,
          error: "Unexpected authentication response.",
        };
      } catch {
        return {
          ok: false,
          error: "Unable to connect to the authentication server.",
        };
      }
    },
    []
  );

  const verifyOtp = useCallback(
    async ({
      otpToken,
      code,
    }: {
      otpToken: string;
      code: string;
    }): Promise<VerifyOtpResult> => {
      try {
        const res = await fetch("/api/admin/auth/verify-otp", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ otpToken, code }),
        });

        const data = (await res.json().catch(() => ({}))) as {
          user?: ApiAdminUser;
          error?: string;
          reason?: "invalid_code" | "expired" | "too_many_attempts";
          retryAfterSeconds?: number;
        };

        if (!res.ok || !data.user) {
          return {
            ok: false,
            error: data.error ?? "Verification failed.",
            reason: data.reason,
            retryAfterSeconds: data.retryAfterSeconds,
          };
        }

        setSession({ user: mapApiUser(data.user) });
        return { ok: true };
      } catch {
        return {
          ok: false,
          error: "Unable to connect to the authentication server.",
        };
      }
    },
    []
  );

  const resendOtp = useCallback(
    async ({ otpToken }: { otpToken: string }): Promise<ResendOtpResult> => {
      try {
        const res = await fetch("/api/admin/auth/resend-otp", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ otpToken }),
        });

        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          error?: string;
        };

        if (!res.ok || !data.ok) {
          return {
            ok: false,
            error: data.error ?? "Unable to resend verification code.",
          };
        }

        return { ok: true };
      } catch {
        return {
          ok: false,
          error: "Unable to connect to the authentication server.",
        };
      }
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await fetch("/api/admin/auth/logout", {
        method: "POST",
        credentials: "include",
        headers: {
          "x-csrf-token": getAdminCsrfToken(),
        },
      });
    } catch {
      // Clear local session state even if network call fails
    } finally {
      setSession(null);
    }
  }, []);

  const canAccessRoute = useCallback(
    (href: string) => {
      if (!session) return false;
      return canAccessAdminRoute(session.user.role, href);
    },
    [session]
  );

  return (
    <AdminAuthContext.Provider
      value={{
        isAuthHydrated,
        session,
        isAuthenticated: Boolean(session),
        isSuperAdmin: session?.user.role === UserRole.SUPER_ADMIN,
        login,
        verifyOtp,
        resendOtp,
        logout,
        canAccessRoute,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error("useAdminAuth must be used within an AdminAuthProvider");
  }
  return ctx;
}
