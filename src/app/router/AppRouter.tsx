import { Navigate, Route, Routes } from "react-router-dom";

import { AppLayout } from "@components/layout/AppLayout";
import { AboutPage } from "@features/about/AboutPage";
import { AnalyticsPage } from "@features/analytics/AnalyticsPage";
import { ComparisonPage } from "@features/comparison/ComparisonPage";
import { DashboardPage } from "@features/dashboard/DashboardPage";
import { LibraryPage } from "@features/library/LibraryPage";
import { SettingsPage } from "@features/settings/SettingsPage";
import { SimulatorPage } from "@features/simulator/SimulatorPage";
import { StrategyBuilderPage } from "@features/strategy-builder/StrategyBuilderPage";
import { APP_ROUTES } from "@config/routes";

export function AppRouter() {
  return (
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
        <Route path={APP_ROUTES.settings.slice(1)} element={<SettingsPage />} />
        <Route path={APP_ROUTES.about.slice(1)} element={<AboutPage />} />
        <Route
          path="*"
          element={<Navigate to={APP_ROUTES.dashboard} replace />}
        />
      </Route>
    </Routes>
  );
}
