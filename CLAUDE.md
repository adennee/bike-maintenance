# Project Instructions for Claude

## Overview
Personal app for tracking bikes, wheelsets, and maintenance logs. Built with React 19, TypeScript, Vite, Tailwind CSS, and Supabase (auth + Postgres). Follow these instructions when working in this codebase.

## Tech Stack
- **Framework:** React 19 with Vite
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS (Inter font via Google Fonts)
- **Routing:** React Router v6
- **Backend / Auth:** Supabase (Postgres, Row Level Security, Auth)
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
- Use Supabase client from `src/lib/supabase.ts` for all DB and auth
- Types for bikes, wheelsets, maintenance logs in `src/lib/types.ts`
- Row Level Security: users only access their own data

### Routing
- Define routes in `src/App.tsx`
- Use `<Link>` from React Router for navigation (never `<a>` for internal links)
- Use lazy loading with `React.lazy()` for page-level components
- Protected routes use `ProtectedRoute` (redirects to `/login` when unauthenticated)

### File Structure
```
src/
├── components/    # Reusable UI (BikeCard, BikeForm, ConfirmDialog, ProtectedRoute)
├── pages/         # Route-level pages (Login, Maintenance, Bikes, Wheelsets)
├── assets/        # Static assets
│   └── fonts/     # Optional custom font files
├── styles/        # Global styles and CSS variables
├── lib/           # supabase.ts, useAuth.ts, storage.ts, types.ts
└── App.tsx        # Root component with routing and nav
```

## Commands

### Development
- `npm run dev` — Start the dev server (http://localhost:5173)
- `npm run build` — Type-check with tsc, then build for production
- `npm run preview` — Preview the production build locally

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
- Never hardcode sensitive data (API keys, credentials); use `.env.local` and Supabase env vars
- Keep bundle size in mind — lazy load page components
- Test on multiple screen sizes
- Run `npm run build` to catch type errors before committing
