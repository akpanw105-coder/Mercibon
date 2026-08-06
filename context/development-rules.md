# Development Rules & Coding Standards

## Project Directory Organization
```
├── app/                  # Next.js App Router routes & pages
├── components/           # UI and layout component tree
│   ├── ui/               # shadcn / Radix primitive components
│   └── layout/           # Shared application shells & navigation
├── lib/                  # Utilities, helpers, and calculation functions
├── hooks/                # Custom React hooks
├── types/                # TypeScript interface and type declarations
├── context/              # System documentation & state contexts
└── public/               # Static assets & images
```

## Naming Conventions
- **Components**: PascalCase (e.g., `ProductCard.tsx`, `SaleReceiptModal.tsx`)
- **Utility & Hooks**: camelCase (e.g., `useOfflineSync.ts`, `formatCurrency.ts`)
- **Documentation & Asset Files**: kebab-case (e.g., `business-rules.md`, `logo-mark.png`)
- **TypeScript Types/Interfaces**: PascalCase prefixed appropriately (e.g., `Product`, `CustomerCreditRecord`)

## Import Order Rules
1. External React / Next.js modules (`react`, `next/link`, etc.)
2. Icons & Third-party UI primitives (`lucide-react`, `@radix-ui/...`)
3. Internal component imports (`@/components/...`)
4. Utilities, hooks, types (`@/lib/utils`, `@/hooks/...`, `@/types/...`)

## Data & Backend Separation
- All frontend UI code must consume data through clean custom hook abstractions or service layers.
- In mock data phases, data services return typed mock fixtures without altering component contracts.
