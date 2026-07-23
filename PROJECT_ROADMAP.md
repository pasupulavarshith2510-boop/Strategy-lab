# Strategy Lab — Project Roadmap

## Phase 1 — Foundation ✅

**Status:** Complete

- React 19 + TypeScript + Vite project scaffold
- Tailwind CSS v4 and shadcn/ui configuration
- React Router with 8 placeholder pages
- Zustand layout store (collapsible sidebar)
- Dark theme with glassmorphism layout shell
- Folder structure and path aliases
- Production build verified

---

## Phase 2 — UI

- Expand shadcn/ui component library (forms, dialogs, tables, tabs)
- Design page shells for each feature route
- Shared loading, empty, and error states
- Responsive data table and filter patterns
- Chart container components (Recharts wrappers)
- Framer Motion page transitions (subtle, optional)
- Theme toggle (light/dark)

---

## Phase 3 — Simulation Engine

- Core simulation data models and types
- Deterministic backtesting engine
- Trade execution model
- Portfolio state management
- Simulation run orchestration
- Results serialization

---

## Phase 4 — Worker Threads

- Web Worker architecture for off-main-thread computation
- Worker pool management
- Message protocol between main thread and workers
- Progress reporting and cancellation
- Batch simulation support

---

## Phase 5 — Strategy Builder

- React Flow node graph editor
- Strategy node types (entry, exit, filter, indicator)
- Visual connection validation
- Strategy JSON schema and serialization
- Import/export strategy definitions

---

## Phase 6 — Analytics

- Performance metrics (Sharpe, drawdown, win rate, etc.)
- Equity curve and drawdown charts (Recharts)
- Trade log and trade analysis views
- Period comparison and benchmarking
- Export reports (CSV, PDF)

---

## Phase 7 — Monte Carlo

- Monte Carlo simulation engine
- Confidence interval visualization
- Parameter sensitivity analysis
- Distribution charts
- Risk-of-ruin calculations

---

## Phase 8 — Plugins

- Plugin architecture and registry
- Custom indicator plugin API
- Custom strategy node plugin API
- Plugin discovery and loading
- Sandboxed plugin execution

---

## Phase 9 — Optimization

- Parameter grid search
- Genetic algorithm optimization
- Walk-forward analysis
- Overfitting detection heuristics
- Optimization result ranking

---

## Phase 10 — Testing

- Unit tests for simulation engine
- Integration tests for worker communication
- Component tests for UI
- End-to-end tests for critical user flows
- Performance benchmarks and regression tests
