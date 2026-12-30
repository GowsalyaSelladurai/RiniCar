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
import {
  authenticateDemoAdmin,
  canAccessAdminRoute,
} from "@portals/admin/services/adminAuthMock";

const SESSION_STORAGE_KEY = "rini_admin_mock_session_v1";
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000; // 8 hours demo session

export interface AdminSession {
  user: AdminUser;
  rememberMe: boolean;
  expiresAt: string;
}

interface AdminAuthContextValue {
  isAuthHydrated: boolean;
  session: AdminSession | null;
  isAuthenticated: boolean;
  isSuperAdmin: boolean;
  login: (params: {
    username: string;
    password: string;
    rememberMe?: boolean;
  }) => { ok: boolean; error?: string };
  logout: () => void;
  canAccessRoute: (href: string) => boolean;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

function readStoredSession(): AdminSession | null {
  if (typeof window === "undefined") return null;
  const sources = [window.localStorage, window.sessionStorage];

  for (const storage of sources) {
    try {
      const raw = storage.getItem(SESSION_STORAGE_KEY);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as Partial<AdminSession>;
      if (
        !parsed ||
        !parsed.user ||
        typeof parsed.user.username !== "string" ||
        typeof parsed.expiresAt !== "string"
      ) {
        storage.removeItem(SESSION_STORAGE_KEY);
        continue;
      }

      const expMs = new Date(parsed.expiresAt).getTime();
      if (Number.isNaN(expMs) || expMs <= Date.now()) {
        storage.removeItem(SESSION_STORAGE_KEY);
        continue;
      }

      return parsed as AdminSession;
    } catch {
      // Ignore malformed storage
    }
  }
  return null;
}

function clearStoredSession(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
    window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function AdminAuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [session, setSession] = useState<AdminSession | null>(null);
  const [isAuthHydrated, setIsAuthHydrated] = useState(false);

  useEffect(() => {
    const existing = readStoredSession();
    const frame = requestAnimationFrame(() => {
      setSession(existing);
      setIsAuthHydrated(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const login = useCallback(
    ({
      username,
      password,
      rememberMe = false,
    }: {
      username: string;
      password: string;
      rememberMe?: boolean;
    }) => {
      const user = authenticateDemoAdmin(username, password);
      if (!user) {
        return {
          ok: false,
          error: "Invalid username or password. Use the demo credentials below.",
        };
      }

      const nextSession: AdminSession = {
        user,
        rememberMe,
        expiresAt: new Date(Date.now() + SESSION_DURATION_MS).toISOString(),
      };

      clearStoredSession();
      try {
        const targetStorage = rememberMe
          ? window.localStorage
          : window.sessionStorage;
        targetStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nextSession));
      } catch {
        // Ignore storage errors
      }

      setSession(nextSession);
      return { ok: true };
    },
    []
  );

  const logout = useCallback(() => {
    clearStoredSession();
    setSession(null);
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
