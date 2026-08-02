import { Outlet } from "react-router-dom";

import { Sidebar } from "@/components/layout/Sidebar";
import { TopNav } from "@/components/layout/TopNav";
import { cn } from "@/lib/utils";
import { useLayoutStore } from "@/state/layout-store";

export function AppLayout() {
  const { mobileSidebarOpen, setMobileSidebarOpen } = useLayoutStore();

  return (
    <div className="relative min-h-screen bg-zinc-950 text-zinc-100">
      <div className="relative flex min-h-screen">
        <div className="hidden md:flex">
          <Sidebar />
        </div>

        {mobileSidebarOpen ? (
          <button
            type="button"
            aria-label="Close navigation menu"
            className="fixed inset-0 z-30 bg-black/50 md:hidden"
            onClick={() => setMobileSidebarOpen(false)}
          />
        ) : null}

        <div
          className={cn(
            "fixed inset-y-0 left-0 z-40 w-72 transition-transform duration-200 ease-in-out md:hidden",
            mobileSidebarOpen ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <Sidebar onNavigate={() => setMobileSidebarOpen(false)} />
        </div>

        <div className="flex min-h-screen min-w-0 flex-1 flex-col">
          <TopNav />
          <main className="flex-1 p-4 md:p-6">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 shadow-none">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
