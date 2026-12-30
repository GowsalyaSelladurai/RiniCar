/**
 * Future Backend API Client Placeholder
 *
 * IMPORTANT: Current development scope is FRONTEND ONLY.
 * Do NOT implement real fetch/axios network requests here yet.
 * All current UI interactions must use `src/shared/services/mock/`.
 */

export interface ApiClientConfig {
  baseUrl: string;
  timeoutMs: number;
}

export const API_ENDPOINTS = {
  SERVICE_BOOKINGS: "/api/services",
  WASH_BOOKINGS: "/api/washes",
  TRACKING: "/api/tracking",
  USED_CARS: "/api/cars",
  SPARE_PARTS: "/api/parts",
  ENQUIRIES: "/api/enquiries",
  ADMIN_AUTH: "/api/admin/auth",
  ADMIN_NOTIFICATIONS: "/api/admin/notifications",
  ADMIN_REPORTS: "/api/admin/reports",
  ADMIN_STAFF: "/api/admin/staff",
} as const;
