# System Architecture: RBMS

/*qYf1Uqrr1VfiMhpe*/

## Framework & Frontend Stack
- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript (Strict Mode)
- **UI Library**: React 19
- **Styling**: Tailwind CSS v4
- **Component Primitives**: shadcn/ui & `@radix-ui/react-slot`
- **Icons**: Lucide React (`lucide-react`)
- **Animations**: Motion (`motion/react`)

## Future Backend & Database Stack (Planned)
- **API Engine**: Next.js Route Handlers & Server Actions
- **Database**: Supabase PostgreSQL
- **Authentication**: Supabase Auth
- **File Storage**: Supabase Storage
- **ORM / Client**: `@supabase/supabase-js` & Prisma / Drizzle ORM

## Client State & Offline Engine (Planned)
- **Local Persistence**: IndexedDB (via Dexie.js or idb)
- **State Management**: Zustand
- **Server Data Cache**: TanStack Query (`@tanstack/react-query`)
- **Forms & Validation**: React Hook Form (`react-hook-form`) + Zod (`zod`)
- **Charts & Visual Data**: Recharts (`recharts`)

## Deployment Strategy
- Primary hosting on Cloud Run / Vercel with optimized static generation and dynamic route handling on Node 20 runtime.
