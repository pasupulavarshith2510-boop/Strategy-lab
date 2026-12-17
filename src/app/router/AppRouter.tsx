import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import { AppLayout } from "@components/layout/AppLayout";
const AboutPage = lazy(() =>
  import("@features/about/AboutPage").then((m) => ({ default: m.AboutPage })),
);
const AnalyticsPage = lazy(() =>
  import("@features/analytics/AnalyticsPage").then((m) => ({
    default: m.AnalyticsPage,
  })),
);
const ComparisonPage = lazy(() =>
  import("@features/comparison/ComparisonPage").then((m) => ({
    default: m.ComparisonPage,
  })),
);
const DashboardPage = lazy(() =>
  import("@features/dashboard/DashboardPage").then((m) => ({
    default: m.DashboardPage,
  })),
);
const LibraryPage = lazy(() =>
  import("@features/library/LibraryPage").then((m) => ({
    default: m.LibraryPage,
  })),
);
const SettingsPage = lazy(() =>
  import("@features/settings/SettingsPage").then((m) => ({
    default: m.SettingsPage,
  })),
);
const SimulatorPage = lazy(() =>
  import("@features/simulator/SimulatorPage").then((m) => ({
    default: m.SimulatorPage,
  })),
);
const StrategyBuilderPage = lazy(() =>
  import("@features/strategy-builder/StrategyBuilderPage").then((m) => ({
    default: m.StrategyBuilderPage,
  })),
);
import { APP_ROUTES } from "@config/routes";

export function AppRouter() {
  return (
    <Suspense fallback={<p role="status">Loading page…</p>}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route
            path={APP_ROUTES.simulator.slice(1)}
            element={<SimulatorPage />}
          />
          <Route
            path={APP_ROUTES.strategyBuilder.slice(1)}
            element={<StrategyBuilderPage />}
          />
          <Route
            path={APP_ROUTES.analytics.slice(1)}
            element={<AnalyticsPage />}
          />
          <Route
            path={APP_ROUTES.comparison.slice(1)}
            element={<ComparisonPage />}
          />
          <Route path={APP_ROUTES.library.slice(1)} element={<LibraryPage />} />
          <Route
            path={APP_ROUTES.settings.slice(1)}
            element={<SettingsPage />}
          />
          <Route path={APP_ROUTES.about.slice(1)} element={<AboutPage />} />
          <Route
            path="*"
            element={<Navigate to={APP_ROUTES.dashboard} replace />}
          />
        </Route>
      </Routes>
    </Suspense>
  );
}
