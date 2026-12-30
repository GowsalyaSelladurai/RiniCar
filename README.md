# RINI CAR CARE – Multi-Brand Car Service & Workshop Management Platform

Technical handover documentation for the **RINI CAR CARE** frontend web application (`Customer Portal` + `Admin Portal`).

---

## 1. Project Overview

**RINI CAR CARE** is a multi-brand automotive service, car wash, pre-owned vehicle, and spare-parts web platform built with Next.js App Router.

The current implementation is a **complete, interactive frontend-only application** consisting of:

- **Customer Portal**: Zero-login service and wash booking, live status tracking protected by tracking-code + last-4-digit mobile verification, used-car and spare-part catalogs with enquiries, printable invoice viewing, and post-service feedback submission.
- **Admin Portal**: Role-gated workshop operations dashboard (`/admin`), centralized vehicle-wise **All Cars** Job Card & billing management (`/admin/all-cars`), walk-in service/wash registration, service/wash status workflows, pre-existing damage intake inspection, third-party spare order cost tracking, notifications with exact-record resolution, reports with CSV export, and staff/settings management.

> **Current Implementation Scope:** Frontend-only demo powered by React Context (`AppStoreContext`, `AdminAuthContext`) and browser `localStorage` (`rini_car_care_store_v1`). No production backend, database, real WhatsApp API, or payment gateway is connected yet.

---

## 2. Technology Stack

Verified against `package.json`:

| Layer | Technology / Package | Version |
|---|---|---|
| Framework | Next.js (App Router, Turbopack) | `16.5.2` |
| UI Library | React / React DOM | `19.3.1` |
| Language | TypeScript | `^5` |
| Styling | Tailwind CSS / `@tailwindcss/turbopack` | `4.3.3` |
| Animations | Framer Motion | `^15.0.3` |
| Icons | Lucide React | `^1.92.0` |
| State Management | React Context API (`AppStoreContext`, `AdminAuthContext`) | Built-in |
| Persistence (Demo) | Browser `localStorage` + seeded mock data | Built-in |
| Linting | ESLint (`eslint-config-next`) | `^10` / `16.5.2` |
| Version Control | Git & GitHub | — |

---

## 3. Project Architecture

```text
src/
├── app/                      # Next.js routes only: thin pages, layouts, providers.tsx
│   ├── (site)/               # One navbar/footer layout for the website
│   │   ├── (public)/         # /, /used-cars, /spare-parts
│   │   └── (customer)/       # /service-booking, /wash-booking, /track, /feedback
│   └── admin/                # /admin/login and /admin/*
├── portals/
│   ├── public/               # features (home, used-cars, spare-parts), layouts, services
│   ├── customer/             # features (service-booking, car-wash, tracking, feedback)
│   └── admin/                # features, layouts, context, services
├── shared/                   # components, context, services, utils, styles, types, enums, constants, contracts
└── backend/                  # Reserved placeholders for a future backend

public/                       # Static assets (unchanged)
```

---

## 4. Completed Features

### Customer Portal
- **Home Page (`/`)**: 150-frame scroll-linked hero canvas animation, service/wash highlights, why-choose-us section, used-car/spare-part previews, and WhatsApp demo CTA.
- **Car Service Booking (`/service-booking`)**: 200-frame scroll-linked hero, searchable `VehicleSelector` (28 brand entries including `Other`, 179 Indian-market models, automatic/manual fuel mapping), 10-character alphanumeric registration number input, KM run, 6-angle photo upload, multi-select services, mock OTP verification, and `CS-XXXXXXXX` tracking code generation.
- **Car Wash Booking (`/wash-booking`)**: 150-frame scroll-linked hero, interactive 4-package video studio (`Basic Wash`, `Interior Wash`, `Full Wash`, `Foam Wash`), `VehicleSelector`, optional registration number, and `CW-XXXXXXXX` tracking code generation.
- **Vehicle Tracking (`/track`)**: Supports both `CS-` (service) and `CW-` (wash) codes; enforces mandatory verification of **Tracking Code + Last 4 Digits of Registered Mobile** before revealing masked details, timeline, pre-existing damage report, linked spare orders, feedback link, and invoice modal.
- **Used Cars (`/used-cars`, `/used-cars/[slug]`)**: Client-side search, filters, sorting, gallery, and enquiry submission.
- **Spare Parts (`/spare-parts`, `/spare-parts/[slug]`)**: Search, category/condition/make filters, sorting, detail pages, and enquiry submission.
- **Customer Enquiries**: Integrated across used cars, spare parts, and general inquiries with WhatsApp preview.
- **Invoice Viewing**: Printable / PDF-exportable `ServiceInvoiceModal` showing customer-facing totals (hiding internal third-party transport/supplier breakdown).
- **Feedback Flow (`/feedback`)**: Token-based post-delivery rating and comment submission linked to the service record.

### Admin Portal
- **Dashboard (`/admin`)**: Live KPI summary cards, recent bookings/enquiries tables, activity logs, and clickable Notifications Preview.
- **All Cars Vehicle Management (`/admin/all-cars`)**:
  - Aggregates service and wash records into unique vehicle profiles keyed by normalized registration number (with fallback for unregistered legacy records).
  - Displays vehicle KPIs, registration number, customer name, current Job Card status, completed/total services (`X / Y Completed`), and delivery status.
  - Tabbed Vehicle Profile (`Overview`, `Current Job Card`, `Service History`, `Wash History`, `Billing`).
  - Per-service progress tracking (`Pending`, `In Progress`, `Completed`), work notes, quantity, unit, parts used, cost, and completion timestamps.
  - **Mark All as Completed** (completes only unfinished service items while preserving notes/parts/costs).
  - Automatic transition to **Ready for Delivery** when all requested services are completed (plus Admin Override Reason guard in `ServiceUpdateModal` if overridden early, logged in activity history).
  - **Mark Delivered** action preserving complete visit history, plus **New Job Card (New Visit)** to create separate future-visit Job Cards without overwriting prior visits.
- **Service Management (`/admin/services`)**: Walk-in / Phone Job Card registration (`AdminWalkInBookingModal`), filters, 6-angle vehicle photos, future-only Next Recommended Service Date, non-past Estimated Delivery Date & Time, customer-reported complaints, and status updates.
- **Car Wash Management (`/admin/washes`)**: Walk-in Car Wash registration (`AdminWalkInWashModal`), vehicle & damage editing, status updates, and printable `WashInvoiceModal`.
- **Pre-Existing Damage Inspection (`PreExistingDamageInput` / `PreExistingDamageReport`)**: Admin-only Yes/No toggle, multi-area damage entries with descriptions and compressed photo uploads, displayed in Admin details, verified Customer Tracking, and Invoices.
- **Editable Service & Wash Billing (`EditableBillingSection`)**: Add/edit/remove service items, labour cost, spare parts (quantity & selling rate), discounts, tax %, wash add-ons, confirmation before item removal, auto-calculated totals, invoice history, and Admin-only third-party spare order cost breakdown (`productPrice` + `transportCost`).
- **Notifications (`/admin/notifications`)**: Exact-record **Open** resolution via `NotificationTargetModal` (matching by unique `recordId` / `trackingCode` across service, walk-in service, wash, walk-in wash, enquiry, third-party order, feedback, and billing updates), auto-mark-as-read, and missing-record guard.
- **Reports, Staff & Settings (`/admin/reports`, `/admin/staff`, `/admin/settings`)**: Summary counts, date filtering, CSV export, role-gated staff CRUD (`Super Admin`), and workshop settings.

---

## 5. Current Vehicle Service Workflow

1. **Customer Arrives / Books**: Customer submits `/service-booking` or Admin registers a walk-in/phone customer via **New Walk-In / Phone Job Card**.
2. **Job Card Created**: A unique `CS-XXXXXXXX` Job Card is created and linked to the vehicle's normalized registration number in `All Cars`, initializing individual `serviceItems` (`Pending`).
3. **Intake Condition Recorded**: Admin records 6-angle photos and **Previous Damage** (`Yes` with area/description/photos or `No – No previous damage recorded.`).
4. **Individual Service Progress Updates**: Admin opens `All Cars → Current Job Card` and updates each service item independently (`Pending` → `In Progress` → `Completed`) with work notes, quantity, unit, parts used, and cost.
5. **All Services Completed → Ready for Delivery**: When all service items are `Completed` (or via **Mark All as Completed**), the Job Card automatically transitions to `Ready for Delivery` and generates a WhatsApp notification preview containing completed services, registration number, and next recommended service date.
6. **Vehicle Delivered**: Admin marks the Job Card `Delivered`, retaining all service items, billing, and invoice history.
7. **Future Visits**: Returning vehicles receive a **new** `CS-XXXXXXXX` Job Card linked to the same vehicle profile in `All Cars`, preserving all historical Job Cards untouched.

---

## 6. Current Storage & Integration Status

- **Frontend-Only Demo**: All interactions run client-side.
- **LocalStorage Persistence**: State is persisted under `rini_car_care_store_v1` in `localStorage` (`AppStoreContext.tsx`), seeded from `initialStoreData.ts`.
- **Mock Authentication**: `AdminAuthContext.tsx` uses client-side demo session storage (`rini_admin_mock_session_v1`) with demo roles (`Super Admin`, `Admin/Staff`).
- **No Production Integrations**:
  - No backend REST/GraphQL server or database is connected.
  - No real WhatsApp Business API integration (all WhatsApp messages are rendered as in-app `WhatsAppPreviewModal` previews).
  - No real payment gateway, SMS/OTP provider, or supplier API integration.
  - Invoice PDF export currently uses browser print (`window.print()`).

---

## 7. Backend Development – Pending Work

- [ ] Design backend architecture (REST/modular services inside `src/backend/` or dedicated API service) and environment configuration.
- [ ] Implement real authentication (JWT / HTTP-only session cookies, password hashing) and role-based access control (`Super Admin`, `Admin/Staff`).
- [ ] Customer management APIs (deduplicated customer records by phone number, masked vs. unmasked role projections).
- [ ] Vehicle management APIs (unique vehicle registry keyed by normalized registration number).
- [ ] Service booking & Walk-in registration APIs (`CS-` code generation, duplicate-submission guard).
- [ ] Job Card APIs (multi-visit Job Cards per vehicle, status transitions, Ready-for-Delivery validation & audit-logged override).
- [ ] Individual service progress APIs (`Pending` / `In Progress` / `Completed`, work notes, qty/unit, parts used, timestamps).
- [ ] Vehicle damage report & 6-angle inspection photo upload APIs (object storage such as S3/GCS/Cloudinary instead of base64 in `localStorage`).
- [ ] Service history APIs (paginated visit history per vehicle).
- [ ] Wash booking, walk-in wash & wash progress APIs (`CW-` codes).
- [ ] Editable billing APIs (service items, parts selling rates, labour, discounts, tax, wash items, invoice history snapshots).
- [ ] Server-side PDF invoice generation & archival storage.
- [ ] Third-party spare order & supplier APIs (strict server-side stripping of `productPrice` and `transportCost` from customer responses).
- [ ] Customer feedback APIs (signed 2-day post-delivery feedback tokens).
- [ ] Notification APIs (persistent read/unread state, exact `recordId` + `recordType` references).
- [ ] WhatsApp Business API (Meta Cloud API / Twilio / Gupshup) webhook & template dispatch.
- [ ] Audit logging (`activity_logs`) for all admin mutations and status overrides.
- [ ] Server-side schema validation (Zod/Joi), rate limiting, CORS, and standardized error responses.
- [ ] OpenAPI / Swagger API documentation.

---

## 8. Database Development – Pending Work (Proposed Schema)

> **Note:** The following is a **proposed relational database schema** (e.g., PostgreSQL) for the backend/database team. No database is currently implemented.

### Core Tables & Relationships

| Table | Purpose | Key Columns & Constraints |
|---|---|---|
| `roles` | Staff RBAC roles | `id` (PK), `name` (UNIQUE: `SUPER_ADMIN`, `ADMIN_STAFF`) |
| `staff` | Admin/workshop staff accounts | `id` (PK), `role_id` (FK → `roles.id`), `username` (UNIQUE), `email` (UNIQUE), `password_hash`, `full_name`, `is_active`, `last_login_at` |
| `customers` | Customer master records | `id` (PK), `full_name`, `whatsapp_number` (UNIQUE, indexed), `created_at` |
| `vehicles` | Unique vehicle registry | `id` (PK), `customer_id` (FK → `customers.id`), `registration_number` (UNIQUE nullable/partial index), `brand`, `model`, `fuel_type`, `latest_km_run`, `created_at` |
| `service_requests` | Initial customer/walk-in service requests | `id` (PK), `tracking_code` (UNIQUE `CS-...`), `vehicle_id` (FK → `vehicles.id`), `customer_id` (FK → `customers.id`), `created_by_role`, `reported_complaints`, `notes`, `whatsapp_consent`, `created_at` |
| `service_job_cards` | Per-visit workshop Job Cards | `id` (PK), `service_request_id` (UNIQUE FK → `service_requests.id`), `vehicle_id` (FK → `vehicles.id`, indexed), `status`, `delivery_status`, `estimated_delivery_at`, `next_recommended_service_date`, `completed_at`, `delivered_at`, `override_reason`, `updated_at` |
| `service_items` | Individual service tasks on a Job Card | `id` (PK), `job_card_id` (FK → `service_job_cards.id`, indexed), `name`, `status` (`Pending`/`In Progress`/`Completed`), `work_notes`, `quantity`, `unit`, `cost`, `completed_at` |
| `service_item_parts` | Parts consumed per service item | `id` (PK), `service_item_id` (FK → `service_items.id`), `part_name`, `quantity`, `cost` |
| `vehicle_damage_reports` | Pre-existing damage entries per visit | `id` (PK), `vehicle_id` (FK → `vehicles.id`), `job_card_id` (nullable FK), `wash_request_id` (nullable FK), `area`, `description`, `created_at` |
| `damage_photos` | Photos attached to damage entries | `id` (PK), `damage_report_id` (FK → `vehicle_damage_reports.id`), `storage_url`, `created_at` |
| `vehicle_photos` | 6-angle intake inspection photos | `id` (PK), `job_card_id` (FK → `service_job_cards.id`), `angle` (`front`/`back`/`top`/`bottom`/`rightSide`/`leftSide`), `storage_url` |
| `wash_requests` | Customer & walk-in car wash bookings | `id` (PK), `tracking_code` (UNIQUE `CW-...`), `vehicle_id` (FK → `vehicles.id`), `customer_id` (FK → `customers.id`), `wash_package`, `status`, `notes`, `admin_remarks`, `created_at`, `updated_at` |
| `wash_items` | Editable wash service line items | `id` (PK), `wash_request_id` (FK → `wash_requests.id`), `name`, `rate` |
| `invoices` | Finalized/editable service or wash bills | `id` (PK), `job_card_id` (nullable FK), `wash_request_id` (nullable FK), `labour_cost`, `discount`, `tax_percent`, `subtotal`, `grand_total`, `updated_at` |
| `invoice_items` | Itemized invoice services/parts | `id` (PK), `invoice_id` (FK → `invoices.id`), `item_type` (`SERVICE`/`PART`/`WASH`), `name`, `quantity`, `unit_rate`, `line_total` |
| `invoice_history` | Immutable audit snapshots of saved invoices | `id` (PK), `invoice_id` (FK → `invoices.id`), `grand_total`, `summary`, `snapshot_json`, `saved_at` |
| `spare_parts` | Used/refurbished spare parts catalog | `id` (PK), `sku` (UNIQUE), `slug` (UNIQUE), `name`, `category`, `compatible_make`, `compatible_model`, `condition`, `price`, `quantity`, `availability` |
| `suppliers` | Third-party spare part suppliers | `id` (PK), `name`, `contact_phone`, `notes` |
| `third_party_orders` | Admin-only supplier spare orders | `id` (PK), `order_code` (UNIQUE `TP-...`), `supplier_id` (FK → `suppliers.id`), `job_card_id` (nullable FK), `part_name`, `product_price`, `transport_cost`, `total_price`, `status` |
| `payments` | Payment records (future gateway) | `id` (PK), `invoice_id` (FK → `invoices.id`), `amount`, `method`, `status`, `provider_ref`, `paid_at` |
| `feedback` | Post-delivery customer ratings | `id` (PK), `job_card_id` (UNIQUE FK → `service_job_cards.id`), `token` (UNIQUE), `rating`, `comment`, `eligible_at`, `submitted_at` |
| `notifications` | Admin notifications with exact record link | `id` (PK), `type`, `record_type`, `record_id`, `tracking_code`, `is_read`, `created_at` (indexed on `(is_read, created_at DESC)`) |
| `activity_logs` | Immutable audit trail | `id` (PK), `actor_staff_id` (nullable FK → `staff.id`), `actor_name`, `action`, `module`, `target_id`, `details`, `created_at` |
| `workshop_settings` | Singleton workshop configuration | `id` (PK), `workshop_name`, `tagline`, `phone`, `whatsapp`, `email`, `address`, `operating_hours`, `currency`, `timezone` |

---

## 9. Frontend-to-Backend Integration Plan

1. **Authentication Integration**: Replace `adminAuthMock.ts` inside `AdminAuthContext.tsx` with `POST /api/auth/login`, `POST /api/auth/logout`, and `GET /api/auth/me` using HTTP-only cookies.
2. **API Service Layer**: Implement concrete HTTP clients in `src/shared/services/api/` matching the contracts in `src/shared/contracts/`, then swap `AppStoreContext.tsx` mutations from `localStorage` to async API calls + optimistic/refetched state.
3. **Data Migration**: Seed the database with initial catalog items (`used_cars`, `spare_parts`, `workshop_settings`) and remove runtime reliance on `initialStoreData.ts`.
4. **Image Upload Integration**: Replace client-side canvas base64 strings in `JobCardPhotosInput` and `PreExistingDamageInput` with multipart/presigned URL uploads to object storage.
5. **Notification Integration**: Replace `NotificationTargetModal` LocalStorage lookups with `GET /api/notifications` + `PATCH /api/notifications/:id/read` and direct entity fetch by `recordType` + `recordId`.
6. **Invoice Integration**: Persist editable bills via `PUT /api/invoices/:id` and stream server-generated PDFs instead of `window.print()`.
7. **Async UI States**: Add loading spinners, retryable error banners, and toast error handling around every form submission and admin mutation.

---

## 10. Local Setup Instructions

- **Node.js Requirement**: Node.js `>= 20` (required by Next.js `16.5.2` and `@types/node` `^20`).
- **Install dependencies**:
  ```bash
  npm install
  ```
- **Start local development server**:
  ```bash
  npm run dev
  ```
  Open `http://localhost:3000` in your browser.
- **Run TypeScript typecheck**:
  ```bash
  npx tsc --noEmit
  ```
- **Run ESLint**:
  ```bash
  npm run lint
  ```
- **Run production build**:
  ```bash
  npm run build
  ```

---

## 11. Handover Checklist

### Completed (Frontend)
- Customer Portal UI, animations, responsive layouts, booking, tracking verification, catalogs, enquiries, invoice modal, and feedback flow.
- Admin Portal UI, All Cars vehicle registry, per-service Job Card progress, Mark All Completed, Ready for Delivery / Delivered flow, Previous Damage intake, Vehicle Brand/Model/Fuel selector, editable Service & Wash billing, exact Notification Open navigation, Reports CSV export, and Staff/Settings views.

### Pending (Backend, Database & External Integrations)
- Backend API server & RBAC authentication.
- Relational database implementation & migrations.
- Object storage for inspection & damage photos.
- WhatsApp Business API & SMS/OTP integration.
- Payment gateway & server-side PDF generation.

### Production Deployment Requirements
- Configure production environment variables (API base URL, auth secrets, storage bucket keys, WhatsApp API tokens) — **never commit `.env` files**.
- Deploy Next.js frontend (Vercel / Netlify / Node server) connected to the production backend API.
