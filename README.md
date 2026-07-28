# Strategy Lab

Production-ready foundation for a quantitative strategy research and simulation platform.

## Project Architecture

Strategy Lab is a React 19 single-page application built with Vite and TypeScript. The codebase follows a feature-based architecture with shared layout, routing, and UI primitives kept separate from domain features.

```
strategy-lab/
├── src/
│   ├── app/              # Application shell and providers
│   ├── assets/           # Static assets (images, icons)
│   ├── components/       # Shared UI and layout components
│   │   ├── common/       # Reusable non-feature components
│   │   ├── charts/       # Chart wrappers (Recharts)
│   │   ├── layout/       # App shell (sidebar, top nav)
│   │   └── ui/           # shadcn/ui primitives
│   ├── features/         # Feature modules (pages + future logic)
│   ├── hooks/            # Shared React hooks
│   ├── lib/              # Constants, utilities, config
│   ├── routes/           # Route definitions
│   ├── services/         # API and external integrations
│   ├── state/            # Zustand stores
│   ├── styles/           # Global styles and Tailwind theme
│   ├── types/            # Shared TypeScript types
│   ├── utils/            # Pure helper functions
│   ├── workers/          # Web Worker scripts
│   └── main.tsx          # Application entry point
├── public/               # Public static files
└── package.json
```

## Folder Explanation

| Folder               | Purpose                                                            |
| -------------------- | ------------------------------------------------------------------ |
| `app/`               | Root application component, router providers, and global wrappers  |
| `assets/`            | Static files imported by components                                |
| `components/common/` | Generic reusable components not tied to a feature                  |
| `components/charts/` | Chart abstractions built on Recharts                               |
| `components/layout/` | Sidebar, top navigation, and app layout shell                      |
| `components/ui/`     | shadcn/ui-style primitives (Button, Separator, etc.)               |
| `features/*/`        | Self-contained feature modules; each page is a minimal shell today |
| `hooks/`             | Shared custom React hooks                                          |
| `lib/`               | App-wide constants and the `cn()` utility                          |
| `routes/`            | React Router route configuration                                   |
| `services/`          | Future API clients and data services                               |
| `state/`             | Zustand stores (layout sidebar state)                              |
| `styles/`            | Tailwind CSS v4 globals and design tokens                          |
| `types/`             | Shared TypeScript interfaces and types                             |
| `utils/`             | Pure utility functions                                             |
| `workers/`           | Web Worker entry points for heavy computation                      |

## Installed Libraries

| Library                      | Version | Purpose                                             |
| ---------------------------- | ------- | --------------------------------------------------- |
| React                        | 19.x    | UI framework                                        |
| TypeScript                   | 6.x     | Type safety                                         |
| Vite                         | 8.x     | Build tool and dev server                           |
| Tailwind CSS                 | 4.x     | Utility-first styling                               |
| shadcn/ui                    | —       | Component system (configured via `components.json`) |
| React Router                 | 7.x     | Client-side routing                                 |
| Zustand                      | 5.x     | Lightweight state management                        |
| Framer Motion                | 12.x    | Animation library (available for Phase 2+)          |
| React Flow (`@xyflow/react`) | 12.x    | Node-based graph editor (Strategy Builder)          |
| Recharts                     | 3.x     | Charting library (Analytics)                        |
| Lucide React                 | —       | Icon set                                            |
| clsx                         | —       | Conditional class names                             |
| tailwind-merge               | —       | Tailwind class conflict resolution                  |
| class-variance-authority     | —       | Component variant definitions                       |

## Development

```bash
npm install
npm run dev      # Start dev server at http://localhost:5173
npm run build    # Type-check and production build
npm run preview  # Preview production build
```

## Current Pages

- Dashboard (`/`)
- Simulator (`/simulator`)
- Strategy Builder (`/strategy-builder`)
- Analytics (`/analytics`)
- Comparison (`/comparison`)
- Strategy Library (`/library`)
- Settings (`/settings`)
- About (`/about`)

Each page renders only an `<h1>` heading. No business logic is implemented.

## Layout

- Dark theme (enabled by default)
- Collapsible left sidebar with glassmorphism styling
- Top navigation with current page title
- Responsive mobile drawer navigation
- Simple CSS transitions only (no Framer Motion animations yet)

## Next Milestone

**Phase 2 — UI**: Build out design system components, page shells, data tables, form patterns, and chart placeholders using the installed libraries. See `PROJECT_ROADMAP.md` for the full plan.
