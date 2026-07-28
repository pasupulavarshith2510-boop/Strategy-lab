import type { ReactNode } from "react";
import { BrowserRouter } from "react-router-dom";

import { TooltipProvider } from "@components/ui/tooltip";

type AppProvidersProps = {
  children: ReactNode;
};

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <BrowserRouter>
      <TooltipProvider>{children}</TooltipProvider>
    </BrowserRouter>
  );
}
