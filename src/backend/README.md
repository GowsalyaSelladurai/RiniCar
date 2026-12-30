# Backend Workspace (`src/backend/`)

> **IMPORTANT:** Except for `modules/auth/` (which is currently in active Phase 1 backend implementation), all other modules in this directory remain **FRONTEND ONLY** structural placeholders for future phases. Do not implement APIs, database connections, or server actions for the remaining modules (`customers/`, `services/`, `washes/`, `tracking/`, `cars/`, `spare-parts/`, `enquiries/`, `notifications/`, `reports/`) yet.

## Layer Responsibilities

- `modules/`: Domain-isolated backend modules:
  - `auth/` — Admin/Staff & Customer OTP authentication (**Phase 1 in progress**: Prisma PostgreSQL schema for `AdminUser`, `PasswordSetupToken`, `ActivityLog`, and `seed:super-admin` script; login API, middleware, and UI wiring are planned for later phases)
  - `customers/` — Customer profiles and masked lookup *(FRONTEND ONLY — do not implement yet)*
  - `services/` — Car service booking & status workflow *(FRONTEND ONLY — do not implement yet)*
  - `washes/` — Car wash booking & status workflow *(FRONTEND ONLY — do not implement yet)*
  - `tracking/` — Tracking code generation (`CS-`, `CW-`) and rate-limited lookup *(FRONTEND ONLY — do not implement yet)*
  - `cars/` — Second-hand car inventory & image management *(FRONTEND ONLY — do not implement yet)*
  - `spare-parts/` — Spare parts inventory & stock alerts *(FRONTEND ONLY — do not implement yet)*
  - `enquiries/` — Customer enquiries for cars, parts, and general queries *(FRONTEND ONLY — do not implement yet)*
  - `notifications/` — In-portal admin notifications & WhatsApp Business API logs *(FRONTEND ONLY — do not implement yet)*
  - `reports/` — Daily/monthly aggregations & Excel/PDF exports *(FRONTEND ONLY — do not implement yet)*
- `controllers/`: HTTP request parsing, validation invocation, and response formatting.
- `services/`: Core business rules, status transitions, and WhatsApp template triggers.
- `repositories/`: Database access layer and query encapsulation.
- `middleware/`: Auth guards, role-based access (`Super Admin` vs `Admin/Staff`), rate limiting, and audit logging.
- `validators/`: Request schema validation (matching `@shared/contracts/requests`).
- `config/`: Environment configuration, database, and WhatsApp provider settings.
