import { Navigate, Route, Routes } from 'react-router-dom'

import { AppLayout } from '@/components/layout/AppLayout'
import { AboutPage } from '@/features/about/AboutPage'
import { AnalyticsPage } from '@/features/analytics/AnalyticsPage'
import { ComparisonPage } from '@/features/comparison/ComparisonPage'
import { DashboardPage } from '@/features/dashboard/DashboardPage'
import { LibraryPage } from '@/features/library/LibraryPage'
import { SettingsPage } from '@/features/settings/SettingsPage'
import { SimulatorPage } from '@/features/simulator/SimulatorPage'
import { StrategyBuilderPage } from '@/features/strategy-builder/StrategyBuilderPage'

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="simulator" element={<SimulatorPage />} />
        <Route path="strategy-builder" element={<StrategyBuilderPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="comparison" element={<ComparisonPage />} />
        <Route path="library" element={<LibraryPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
