# RINI CAR CARE – Project Structure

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

## Path aliases

`@/*` → `src/*`, `@portals/*` → `src/portals/*`, `@shared/*` → `src/shared/*`, `@backend/*` → `src/backend/*`

## Where new code goes

- Used by one portal only: put it in that portal.
- Used by two or more portals: put it in `src/shared/`.
- `src/app/` holds routing only and imports views from the portals.
- Portals should not import from each other. The website layout in `src/portals/public/layouts/` serves both public and customer routes.
