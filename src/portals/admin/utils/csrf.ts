const ADMIN_CSRF_COOKIE_NAME = "rini_admin_csrf";

/**
 * Reads the non-httpOnly `rini_admin_csrf` cookie from `document.cookie`
 * so state-changing admin fetch calls can send it in `x-csrf-token`.
 */
export function getAdminCsrfToken(): string {
  if (typeof document === "undefined") return "";
  const prefix = `${ADMIN_CSRF_COOKIE_NAME}=`;
  const parts = document.cookie.split(";");
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      try {
        return decodeURIComponent(trimmed.slice(prefix.length));
      } catch {
        return trimmed.slice(prefix.length);
      }
    }
  }
  return "";
}
