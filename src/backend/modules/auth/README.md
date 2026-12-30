# Auth Module (`src/backend/modules/auth/`)

Backend authentication for Admin/Staff (replacing the temporary frontend-only mock in later phases).

## Implemented So Far (Phase 1)

- **Prisma + PostgreSQL Schema** ([`prisma/schema.prisma`](../../../../prisma/schema.prisma)):
  - `AdminUser` (`SUPER_ADMIN` | `ADMIN_STAFF`, `PENDING` | `ACTIVE` | `DEACTIVATED`)
  - `PasswordSetupToken` (hashed setup tokens with expiry and usage tracking)
  - `ActivityLog` (audit trail linked to `AdminUser`)
  - **Invariant:** Only one `AdminUser` with role `SUPER_ADMIN` may exist; enforced in application logic.
- **Super Admin Seed Script** ([`prisma/seed-super-admin.ts`](../../../../prisma/seed-super-admin.ts)):
  - Run via `npm run seed:super-admin`
  - Reads `SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_WHATSAPP`, and `SUPER_ADMIN_PASSWORD` from environment variables.
  - Creates the `SUPER_ADMIN` user if none exists, or rotates its credentials (`email`, `whatsappNumber`, `passwordHash`) if one already exists.
- **Dependencies & Env**:
  - `prisma`, `@prisma/client`, `bcrypt`, `jsonwebtoken` installed.
  - Required env vars documented in `.env.example`.

## Planned (Later Phases)

- Login / logout API routes and JWT session handling
- Auth middleware and role-based access guards (`SUPER_ADMIN` vs `ADMIN_STAFF`)
- Password setup token flow and UI wiring
