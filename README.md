# Bike Maintenance

Personal app to track bikes, wheelsets, and maintenance logs. Sign in with email and password. Records and photos are scoped to your account.

## Tech Stack

| Layer        | Tech |
|-------------|------|
| UI          | React 19, TypeScript, Vite |
| Styling     | Tailwind CSS, Inter (Google Fonts) |
| Routing     | React Router v6 |
| Backend     | Cloudflare Pages Functions, Neon Postgres, Workers KV |
| Charts      | Recharts |
| Icons       | Lucide React |

## Quick Start

Install dependencies with `npm ci`. Set `DATABASE_URL` and `JWT_SECRET` in an
untracked `.dev.vars` file. Run `npm run dev` and `npm run dev:api` in separate
terminals, then open http://localhost:5173.

## Photo storage

Bind a Workers KV namespace as `PHOTOS` in Cloudflare Pages before deploying.
Use a separate database and namespace for each environment. Local Wrangler
stores photos under `.wrangler/state`. A local upload won't be available in
production even if both environments point to the same database.

The authenticated `POST /api/photos` route accepts JPEG, PNG, WebP and GIF
files up to 20 MiB. The database stores a relative photo URL. Reads use the
signed-in user's ID and the random photo ID to find the object in KV.
Replacing a photo leaves the previous object in storage.

## What’s in the app

- **Login** — Email/password auth using an HTTP-only session cookie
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
| `src/lib/` | api.ts, useAuth.ts, storage.ts, types.ts |
| `supabase/migrations/` | Historical schema only |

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
