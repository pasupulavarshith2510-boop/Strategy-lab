import path from "path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
      "@app": path.resolve(import.meta.dirname, "./src/app"),
      "@components": path.resolve(import.meta.dirname, "./src/components"),
      "@features": path.resolve(import.meta.dirname, "./src/features"),
      "@shared": path.resolve(import.meta.dirname, "./src/shared"),
      "@domain": path.resolve(import.meta.dirname, "./src/domain"),
      "@simulation": path.resolve(import.meta.dirname, "./src/simulation"),
      "@config": path.resolve(import.meta.dirname, "./src/config"),
      "@constants": path.resolve(import.meta.dirname, "./src/constants"),
    },
  },
});
