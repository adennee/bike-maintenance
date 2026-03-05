# Project Instructions

## Overview
Personal app for tracking bikes, wheelsets, and maintenance logs. Built with React 19, TypeScript, Vite, Tailwind CSS, and Supabase (auth + Postgres).

## Tech Stack
- **Framework:** React 19 with Vite
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS (Inter font via Google Fonts)
- **Routing:** React Router v6
- **Backend / Auth:** Supabase (Postgres, Row Level Security, Auth)
- **Data Visualization:** Recharts
- **Icons:** Lucide React

## Code Conventions

### General
- Use functional components with hooks (no class components)
- Use `const` arrow functions for component definitions
- Keep components small and focused — one responsibility per component
- Always define explicit types — never use `any`

### TypeScript
- Define `interface` for component props (prefer `interface` over `type` for objects)
- Use `React.FC<Props>` for component type annotations
- Export shared types from a `types.ts` file in the relevant directory (e.g. `src/lib/types.ts`)
- No `@ts-ignore` without a comment explaining why

### Naming
- **Components:** PascalCase (e.g. `BikeCard.tsx`, `BikeForm.tsx`)
- **Utilities/hooks:** camelCase (e.g. `useAuth.ts`, `storage.ts`)
- **Types/interfaces:** PascalCase (e.g. `Bike`, `Wheelset`, `MaintenanceLog`)
- **Files:** Match the default export name

### Styling
- Tailwind utility classes are the default approach
- Font: `font-sans` (Inter) for body and headings
- Colors in `tailwind.config.js` and `src/styles/globals.css`: `background`, `surface`, `border`, `text-primary`, `text-secondary`, `accent`, `danger`, `success`
- Responsive design: mobile-first with `sm:`, `md:`, `lg:` breakpoints

### Data
- Use Supabase client from `src/lib/supabase.ts` for all DB and auth
- Types for bikes, wheelsets, maintenance logs live in `src/lib/types.ts`
- Row Level Security: users only see their own data

### Data Visualization
- Use Recharts for charts and graphs (e.g. maintenance history)
- Include axis labels, legends, and tooltips
- Type data arrays with explicit interfaces

### Routing
- Define routes in `src/App.tsx`
- Use `<Link>` from React Router for internal navigation
- Lazy load page components with `React.lazy()` and `<Suspense>`
- Protected routes wrap pages with `ProtectedRoute` (redirects to `/login` when unauthenticated)

### File Structure
```
src/
├── components/    # Reusable UI (BikeCard, BikeForm, ConfirmDialog, ProtectedRoute)
├── pages/         # Route-level pages (Login, Maintenance, Bikes, Wheelsets)
├── assets/fonts/  # Optional custom font files
├── styles/        # globals.css (Tailwind + CSS variables)
├── lib/           # supabase.ts, useAuth.ts, storage.ts, types.ts
└── App.tsx        # Root, nav, routes
```

## Commands
- `npm run dev` — Start dev server at http://localhost:5173
- `npm run build` — Type-check with tsc, then build for production
- `npm run preview` — Preview the production build locally

## Design Guidelines
- Prioritize clarity and readability for maintenance data
- Use whitespace generously
- Consider accessibility (WCAG 2.1 AA minimum)
- Use color intentionally: red for danger/delete, green for success, blue for accent/links
- Run `npm run build` to catch type errors before committing
