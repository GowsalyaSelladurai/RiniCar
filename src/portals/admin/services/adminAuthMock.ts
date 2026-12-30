import { UserRole } from "@shared/enums";
import type { AdminUser } from "@shared/types";

/**
 * FRONTEND-ONLY DEMO AUTHENTICATION
 *
 * IMPORTANT: This module provides mock credentials and role checks for
 * frontend demonstration only. It does NOT provide real security.
 */

export interface DemoAdminCredential {
  id: string;
  username: string;
  password: string;
  fullName: string;
  email: string;
  role: UserRole;
  description: string;
}

export const DEMO_ADMIN_CREDENTIALS: DemoAdminCredential[] = [
  {
    id: "staff-1",
    username: "superadmin",
    password: "RiniSuper@2026",
    fullName: "Rini Super Admin",
    email: "admin@rinicarcare.in",
    role: UserRole.SUPER_ADMIN,
    description: "Full access including Staff & Settings",
  },
  {
    id: "staff-2",
    username: "advisor1",
    password: "RiniStaff@2026",
    fullName: "Vikram Service Advisor",
    email: "advisor@rinicarcare.in",
    role: UserRole.ADMIN_STAFF,
    description: "Service, Wash, Inventory & Enquiries access",
  },
];

export const SUPER_ADMIN_ONLY_ROUTES = ["/admin/staff", "/admin/settings"];

export function canAccessAdminRoute(role: UserRole, href: string): boolean {
  if (role === UserRole.SUPER_ADMIN) return true;
  return !SUPER_ADMIN_ONLY_ROUTES.some((restricted) =>
    href.startsWith(restricted)
  );
}

export function authenticateDemoAdmin(
  username: string,
  password: string
): AdminUser | null {
  const normalizedUser = username.trim().toLowerCase();
  const match = DEMO_ADMIN_CREDENTIALS.find(
    (cred) =>
      cred.username.toLowerCase() === normalizedUser &&
      cred.password === password
  );
  if (!match) return null;

  return {
    id: match.id,
    username: match.username,
    fullName: match.fullName,
    email: match.email,
    role: match.role,
    active: true,
    lastLoginAt: new Date().toISOString(),
  };
}
