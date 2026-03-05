# Bike Maintenance

Personal app to track bikes, wheelsets, and maintenance logs. Sign in with Supabase Auth; all data is scoped to your account (Row Level Security).

## Tech Stack

| Layer        | Tech |
|-------------|------|
| UI          | React 19, TypeScript, Vite |
| Styling     | Tailwind CSS, Inter (Google Fonts) |
| Routing     | React Router v6 |
| Backend     | Supabase (Postgres, Auth, RLS) |
| Charts      | Recharts |
| Icons       | Lucide React |

## Quick Start

1. **Install and run**
   ```bash
   npm install
   npm run dev
   ```
   App runs at http://localhost:5173

2. **Supabase**
   - Create a project at [supabase.com](https://supabase.com)
   - Run the migration in `supabase/migrations/001_initial_schema.sql`
   - Add `.env.local` with:
     - `VITE_SUPABASE_URL`
     - `VITE_SUPABASE_ANON_KEY`

## What’s in the app

- **Login** — Email/password auth via Supabase
- **Maintenance** — Logs list and add maintenance (bike, wheelset, date, type, cost, etc.)
- **Bikes** — CRUD for bikes (year, make, model, components, serial, notes, photo)
- **Wheelsets** — CRUD for wheelsets (name, brand, model, rim type, current bike, notes, photo)

Protected routes redirect to `/login` when not authenticated.

## Project layout

| Path | Purpose |
|------|---------|
| `AGENTS.md` / `CLAUDE.md` | Conventions and instructions for AI/editors |
| `src/App.tsx` | Routes and top nav (Maintenance, Bikes, Wheelsets, Sign out) |
| `src/pages/` | LoginPage, MaintenancePage, BikesPage, WheelsetsPage |
| `src/components/` | BikeCard, BikeForm, ConfirmDialog, ProtectedRoute |
| `src/lib/` | supabase.ts, useAuth.ts, storage.ts, types.ts |
| `supabase/migrations/` | DB schema (bikes, wheelsets, maintenance_logs, RLS) |

## Commands

```bash
npm run dev       # Dev server at http://localhost:5173
npm run build     # Type-check + production build
npm run preview   # Preview production build
```

## Adding a page

1. Create `src/pages/YourPage.tsx`
2. In `App.tsx`: add `const YourPage = lazy(() => import('./pages/YourPage'))` and a `<Route path="/your-path" element={<ProtectedRoute><YourPage /></ProtectedRoute>} />`
3. Add a `NavLink` in `AppNav` if you want it in the nav

## Adding a component

1. Create `src/components/YourComponent.tsx` with a `Props` interface
2. Import and use it in a page or another component
