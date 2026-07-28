import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App } from "@app/App";
import { DEFAULT_THEME_MODE, THEME_CLASS_NAME } from "@constants/theme";
import "@/styles/globals.css";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Root element not found");
}

if (DEFAULT_THEME_MODE === "dark") {
  document.documentElement.classList.add(THEME_CLASS_NAME);
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
