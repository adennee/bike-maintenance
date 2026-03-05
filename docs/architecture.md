# Architecture

## Routing

```
/ login          → LoginPage (public)
/                → MaintenancePage (protected)
/ bikes          → BikesPage (protected)
/ wheelsets      → WheelsetsPage (protected)
```

- Unauthenticated users hitting a protected route are redirected to `/login`.
- Nav is hidden on `/login`; all other routes show the top nav (Maintenance, Bikes, Wheelsets, Sign out).

## Pattern reference

| Concern | Where / how |
|--------|--------------|
| Auth | `src/lib/useAuth.ts` (session, signIn, signOut); `src/lib/supabase.ts` client |
| Protected routes | `src/components/ProtectedRoute.tsx` wraps pages that require auth |
| Data types | `src/lib/types.ts` — `Bike`, `Wheelset`, `MaintenanceLog` |
| DB / API | Supabase client from `src/lib/supabase.ts`; tables: `bikes`, `wheelsets`, `maintenance_logs` (RLS per user) |
| Storage | `src/lib/storage.ts` (e.g. photo uploads) |
| Lazy loading | Page components loaded via `React.lazy()` in `App.tsx`; `<Suspense>` with a simple spinner fallback |

## Data model (Supabase)

- **bikes** — user_id, year, make, model, components, serial_number, photo_url, notes
- **wheelsets** — user_id, name, brand, model, rim_type, current_bike_id, notes, photo_url
- **maintenance_logs** — user_id, date, description, maintenance_type, bike_id, wheelset_id (optional), performed_by, cost, materials_used, next_service_date, next_service_notes, photo_url

All tables use RLS so users only see and modify their own rows.
