# Aurelia Bistro OS — Restaurant Management & Digital Food Ordering (Milestone 1)

Frontend foundation for a four-panel Restaurant Management and Digital Food Ordering Software built with **React**, **TypeScript**, **Tailwind CSS**, **React Router**, and **Lucide React**.

## Panels & Routes

- **System Portal (`/`)**: Workspace hub to launch each panel and test external table links (`/customer/welcome?table=T-04`).
- **Customer Panel (`/customer`)**: Mobile-optimized dining interface (`Welcome`, `Language Selection`, `Table Selection`, `Food Menu`, `Cart`, `Order Confirmation`, `Bill`).
- **Admin Panel (`/admin`)**: Sidebar-driven operational portal (`Dashboard`, `Food Management`, `Category Management`, `Price Management`, `Menu Scheduling`, `Table Monitoring`, `Reports`).
- **Counter Panel (`/counter`)**: POS & cashier workspace (`Table Overview`, `Table Status`, `Billing`, `Payment Management`, `Order History`).
- **Kitchen Panel (`/kitchen`)**: Kitchen Display System (`Live Orders`, `Preparing Orders`, `Ready Orders`, `Completed Orders`).

## Project Structure

```text
src/
├── admin/         # Admin-specific feature widgets
├── assets/        # Brand vector marks & static assets
├── components/    # Reusable UI primitives (ui/) and domain helpers (common/)
├── config/        # Centralized restaurant settings, taxes, and menu schedules
├── counter/       # Counter/POS-specific components
├── customer/      # Customer session context & mobile UI components
├── dashboards/    # Modular overview dashboard compositions
├── data/          # Separated mock datasets (menu, tables, orders, reports, languages)
├── kitchen/       # Kitchen Display System ticket cards
├── layouts/       # Separate panel layouts (Customer, Admin, Counter, Kitchen)
├── pages/         # Route-level module pages organized per panel
├── routes/        # Route constants, navigation config, and AppRoutes
├── services/      # Supabase-ready repository contract placeholder
├── types/         # Strongly typed domain contracts
└── utils/         # Formatting, schedule evaluation, status mapping, and mock data adapters
```

## Architectural Notes (Milestone 1)

- **Frontend Only**: Uses mock data in `src/data/` with no live database or backend connections yet.
- **Supabase-Ready**: Entities include relational IDs and timestamps, with environment placeholders in `.env.example` and a repository contract in `src/services/supabaseClientPlaceholder.ts`.
- **Centralized Configuration**: Restaurant metadata, taxes, currency, prep timers, and meal schedules live in `src/config/restaurantConfig.ts` (never hardcoded in UI components).
- **External Table QR Support**: No QR code generator is included; the Customer Panel accepts externally generated table links via `?table=T-04`.

## Scripts

```bash
npm install
npm run dev
npm run lint
npm run build
```
