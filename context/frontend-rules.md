# Frontend Rules & Conventions

## Core Principles
1. **Server Components by Default**: All components inside the `app/` directory are Server Components unless browser interactivity (`useState`, `useEffect`, event handlers) explicitly mandates `'use client'`.
2. **Strict Component Isolation**: UI primitives sit strictly in `components/ui/`, layout wrappers in `components/layout/`, and feature sections in modular subfolders.
3. **Zero UI Duplication**: Common elements (cards, badges, buttons, headers) must be abstracted into reusable components.
4. **Mobile-First Responsiveness**: All layouts must be designed for mobile screens (360px+) first, expanding gracefully to tablet and desktop breakpoints (`md:`, `lg:`, `xl:`).
5. **TypeScript Strictness**: No implicit `any`, no unused imports, clean interface definitions for all props.
6. **Accessible & Keyboard Friendly**: Maintain proper ARIA roles, high color contrast ratios (WCAG AA compliant), and clear focus rings on interactive elements.
