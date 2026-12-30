# Backend Workspace (`src/backend/`) — Future Phase

> **IMPORTANT:** Current project scope is **FRONTEND ONLY**. This directory is a structural placeholder for the future backend team. Do not implement APIs, database connections, authentication, or server actions here yet.

## Layer Responsibilities

- `modules/`: Domain-isolated backend modules:
  - `auth/` — Admin/Staff & Customer OTP authentication
  - `customers/` — Customer profiles and masked lookup
  - `services/` — Car service booking & status workflow
  - `washes/` — Car wash booking & status workflow
  - `tracking/` — Tracking code generation (`CS-`, `CW-`) and rate-limited lookup
  - `cars/` — Second-hand car inventory & image management
  - `spare-parts/` — Spare parts inventory & stock alerts
  - `enquiries/` — Customer enquiries for cars, parts, and general queries
  - `notifications/` — In-portal admin notifications & WhatsApp Business API logs
  - `reports/` — Daily/monthly aggregations & Excel/PDF exports
- `controllers/`: HTTP request parsing, validation invocation, and response formatting.
- `services/`: Core business rules, status transitions, and WhatsApp template triggers.
- `repositories/`: Database access layer and query encapsulation.
- `middleware/`: Auth guards, role-based access (`Super Admin` vs `Admin/Staff`), rate limiting, and audit logging.
- `validators/`: Request schema validation (matching `@shared/contracts/requests`).
- `config/`: Environment configuration, database, and WhatsApp provider settings.
