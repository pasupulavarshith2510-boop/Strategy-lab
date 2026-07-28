import { APP_CONFIG } from "./app";

export const APP_ROUTES = {
  dashboard: APP_CONFIG.defaultRoute,
  simulator: "/simulator",
  strategyBuilder: "/strategy-builder",
  analytics: "/analytics",
  comparison: "/comparison",
  library: "/library",
  settings: "/settings",
  about: "/about",
} as const;
