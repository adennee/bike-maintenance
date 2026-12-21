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
| Auth | `src/lib/useAuth.ts` and an HTTP-only JWT session cookie |
| Protected routes | `src/components/ProtectedRoute.tsx` wraps pages that require auth |
| Data types | `src/lib/types.ts` — `Bike`, `Wheelset`, `MaintenanceLog` |
| DB / API | `src/lib/api.ts` calls Cloudflare Pages Functions backed by Neon Postgres |
| Storage | `src/lib/storage.ts` uploads to `/api/photos`. Workers KV stores photos under the signed-in user’s ID. |
| Lazy loading | Page components loaded via `React.lazy()` in `App.tsx`; `<Suspense>` with a simple spinner fallback |

## Data model (Neon)

- **bikes** — user_id, year, make, model, components, serial_number, photo_url, notes
- **wheelsets** — user_id, name, brand, model, rim_type, current_bike_id, notes, photo_url
- **maintenance_logs** — user_id, date, description, maintenance_type, bike_id, wheelset_id (optional), performed_by, cost, materials_used, next_service_date, next_service_notes, photo_url

The API scopes queries by the user ID from the verified session token.
