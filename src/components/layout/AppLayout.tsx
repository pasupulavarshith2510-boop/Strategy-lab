import { Outlet } from "react-router-dom";

import { Sidebar } from "@/components/layout/Sidebar";
import { TopNav } from "@/components/layout/TopNav";
import { cn } from "@/lib/utils";
import { useLayoutStore } from "@/state/layout-store";

export function AppLayout() {
  const { mobileSidebarOpen, setMobileSidebarOpen } = useLayoutStore();

  return (
    <div className="relative min-h-screen bg-background">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top_left,oklch(0.35_0.12_252_/_0.25),transparent_45%),radial-gradient(circle_at_bottom_right,oklch(0.3_0.1_280_/_0.2),transparent_40%)]"
      />

      <div className="relative flex min-h-screen">
        <div className="hidden md:flex">
          <Sidebar />
        </div>

        {mobileSidebarOpen ? (
          <button
            type="button"
            aria-label="Close navigation menu"
            className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm md:hidden"
            onClick={() => setMobileSidebarOpen(false)}
          />
        ) : null}

        <div
          className={cn(
            "fixed inset-y-0 left-0 z-40 w-64 transition-transform duration-200 ease-in-out md:hidden",
            mobileSidebarOpen ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <Sidebar onNavigate={() => setMobileSidebarOpen(false)} />
        </div>

        <div className="flex min-h-screen min-w-0 flex-1 flex-col">
          <TopNav />
          <main className="flex-1 p-4 md:p-6">
            <div className="rounded-2xl border border-white/10 bg-card/40 p-6 shadow-xl backdrop-blur-md">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
