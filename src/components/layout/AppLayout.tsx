import { useLayoutEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useLab } from "@/state/lab";
import { Sidebar } from "./Sidebar";
import { TopNav } from "./TopNav";

export function AppLayout() {
  const { preferences, ready, error, dismiss } = useLab();
  const { pathname } = useLocation();
  const main = useRef<HTMLElement>(null);
  const previous = useRef(pathname);

  useLayoutEffect(() => {
    const { theme, reduced } = preferences;
    const root = document.documentElement;
    const light = window.matchMedia("(prefers-color-scheme: light)");
    const apply = () => {
      const isLight =
        theme === "light" || (theme === "system" && light.matches);
      root.classList.toggle("dark", !isLight);
      root.classList.toggle("light", isLight);
      root.classList.toggle("reduce-motion", reduced);
    };
    apply();
    light.addEventListener("change", apply);
    return () => light.removeEventListener("change", apply);
  }, [preferences.theme, preferences.reduced]);

  useLayoutEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <div className="app-shell">
      <a href="#content" className="skip-link">
        Skip to content
      </a>
      <Sidebar />
      <div className="workspace">
        <TopNav />
        <main ref={main} id="content" tabIndex={-1}>
          {error && (
            <div className="storage-alert error" role="alert">
              {error}
              <button type="button" onClick={dismiss}>
                Dismiss
              </button>
            </div>
          )}
          {ready ? <Outlet /> : <p role="status">Loading workspace…</p>}
        </main>
      </div>
    </div>
  );
}
