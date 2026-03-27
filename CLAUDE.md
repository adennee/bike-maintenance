# Project Instructions for Claude

## Overview
Personal app for tracking bikes, wheelsets, and maintenance logs. Built with React 19, TypeScript, Vite, and Tailwind CSS. Hosted on Cloudflare Pages with a Neon (serverless Postgres) database. Follow these instructions when working in this codebase.

## Tech Stack
- **Framework:** React 19 with Vite
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS (Inter font via Google Fonts)
- **Routing:** React Router v6
- **Hosting:** Cloudflare Pages (static frontend + serverless API functions)
- **API:** Cloudflare Pages Functions with Hono (`functions/api/[[path]].ts`)
- **Database:** Neon (serverless Postgres) via `@neondatabase/serverless`
- **Auth:** Custom JWT auth (PBKDF2 password hashing, `jose` for tokens, HTTP-only cookies)
- **Icons:** Lucide React

## Code Conventions

### General
- Use functional components with hooks (no class components)
- Use `const` arrow functions for component definitions
- Keep components small and focused — one responsibility per component
- Colocate related files (component + its types/tests) when possible
- Always define explicit types — never use `any`

### TypeScript
- Define `interface` for component props (prefer `interface` over `type` for objects)
- Use `React.FC<Props>` for component type annotations
- Export shared types from a `types.ts` file in the relevant directory (e.g. `src/lib/types.ts`)
- Use `type` for unions, intersections, and utility types
- Enable strict mode — no `@ts-ignore` or `@ts-expect-error` without a comment explaining why

### Naming
- **Components:** PascalCase (e.g. `BikeCard.tsx`, `BikeForm.tsx`)
- **Utilities/hooks:** camelCase (e.g. `useAuth.ts`, `storage.ts`)
- **Types/interfaces:** PascalCase (e.g. `Bike`, `Wheelset`, `MaintenanceLog`)
- **CSS classes:** Use Tailwind utility classes; avoid custom CSS unless necessary
- **Files:** Match the default export name (e.g. `BikesPage.tsx` exports `BikesPage`)

### Styling
- Tailwind utility classes are the default approach
- Font: `font-sans` (Inter) for headings and body
- Use CSS variables in `src/styles/globals.css` for colors; extend in `tailwind.config.js`
- Responsive design: mobile-first with `sm:`, `md:`, `lg:` breakpoints

### Data
- All data access goes through the API layer — never call Neon directly from the frontend
- Use `src/lib/api.ts` for all fetch calls to `/api/*` endpoints
- Types for bikes, wheelsets, maintenance logs in `src/lib/types.ts`
- User isolation is enforced server-side: every query filters by `user_id` from the JWT

### Routing
- Define routes in `src/App.tsx`
- Use `<Link>` from React Router for navigation (never `<a>` for internal links)
- Use lazy loading with `React.lazy()` for page-level components
- Protected routes use `ProtectedRoute` (redirects to `/login` when unauthenticated)

### File Structure
```
functions/
└── api/
    └── [[path]].ts  # All /api/* routes (Hono app: auth, bikes, wheelsets, maintenance)
src/
├── components/      # Reusable UI (BikeCard, BikeForm, ConfirmDialog, ProtectedRoute)
├── pages/           # Route-level pages (Login, Maintenance, Bikes, Wheelsets)
├── assets/          # Static assets
│   └── fonts/       # Optional custom font files
├── styles/          # Global styles and CSS variables
├── lib/             # api.ts, useAuth.ts, AuthContext.tsx, storage.ts, types.ts
└── App.tsx          # Root component with routing and nav
```

## Commands

### Development
- `npm run dev` — Start Vite dev server (http://localhost:5173, frontend only)
- `npm run dev:api` — Start Wrangler with Pages Functions + proxy to Vite (http://localhost:8788, full stack)
- `npm run build` — Type-check with tsc, then build for production
- `npm run preview` — Preview the production build locally

### Environment variables
- Local: `.dev.vars` (read by Wrangler, never committed)
  - `DATABASE_URL` — Neon connection string
  - `JWT_SECRET` — secret for signing JWTs
- Production: set in Cloudflare Pages dashboard → Settings → Environment variables

### Common Tasks
- **New page:** Create a `.tsx` file in `src/pages/`, add route in `App.tsx`, wrap with `ProtectedRoute` if authenticated
- **New component:** Create a `.tsx` file in `src/components/`
- **Charts:** Use Recharts; see existing usage in `src/components/` or pages
- **Shared types:** Create or update `src/lib/types.ts` (or a `types.ts` in the relevant directory)

## Design Guidelines
- Prioritize clarity and readability for maintenance data
- Use whitespace generously
- Consider accessibility (WCAG 2.1 AA minimum)
- Use color intentionally: red for danger, green for success, blue for accent/links

## Important Notes
- Never hardcode sensitive data; use `.dev.vars` locally and Cloudflare Pages env vars in production
- Keep bundle size in mind — lazy load page components
- Test on multiple screen sizes
- Run `npm run build` to catch type errors before committing
- `NUMERIC` columns from Neon return as strings — use `Number(value)` before arithmetic or `.toFixed()`
