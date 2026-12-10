# OpticFlow

A professional React boilerplate built with modern tooling.

## Stack

| Tool | Purpose |
|---|---|
| [Vite](https://vitejs.dev) | Build tool & dev server |
| [React 19](https://react.dev) | UI library |
| [TypeScript](https://www.typescriptlang.org) | Type safety |
| [Tailwind CSS v4](https://tailwindcss.com) | Styling |
| [React Router v7](https://reactrouter.com) | Routing |
| [TanStack Query v5](https://tanstack.com/query) | Server state |
| [Zustand v5](https://zustand-demo.pmnd.rs) | Client state |

## Getting Started

```bash
npm install
npm run dev
```

## Project Structure

```
src/
├── components/        # Reusable UI components
│   └── ui/            # Base design system components
├── hooks/             # Custom React hooks
├── layouts/           # Page layout wrappers
├── lib/               # Utility functions
├── pages/             # Route-level page components
├── services/          # API layer
├── store/             # Zustand stores
└── types/             # Shared TypeScript types
```

## Scripts

```bash
npm run dev        # Start dev server
npm run build      # Build for production
npm run preview    # Preview production build
npm run lint       # Run ESLint
```
