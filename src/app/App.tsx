import { AppProviders } from "@app/providers";
import { AppRoutes } from "@/routes";
import { ErrorBoundary } from "@components/feedback/ErrorBoundary";

export function App() {
  return (
    <ErrorBoundary>
      <AppProviders>
        <AppRoutes />
      </AppProviders>
    </ErrorBoundary>
  );
}
