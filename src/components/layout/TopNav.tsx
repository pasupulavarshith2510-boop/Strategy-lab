import { useEffect } from "react";
import { Menu } from "lucide-react";
import { useLocation } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { APP_NAME, NAV_ITEMS } from "@/lib/constants";
import { useLayoutStore } from "@/state/layout-store";

export function TopNav() {
  const location = useLocation();
  const { setMobileSidebarOpen } = useLayoutStore();

  const currentPage =
    NAV_ITEMS.find((item) =>
      item.href === "/"
        ? location.pathname === "/"
        : location.pathname.startsWith(item.href),
    )?.title ?? APP_NAME;

  useEffect(() => {
    document.title = `${currentPage} | ${APP_NAME}`;
  }, [currentPage]);

  return (
    <header className="sticky top-0 z-20 border-b border-zinc-800 bg-zinc-950/95 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden text-zinc-300 hover:bg-zinc-900"
            onClick={() => setMobileSidebarOpen(true)}
            aria-label="Open navigation menu"
          >
            <Menu className="size-5" />
          </Button>
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.3em] text-zinc-500">
              {APP_NAME}
            </p>
            <h2 className="text-xl font-semibold text-white">{currentPage}</h2>
          </div>
        </div>
      </div>
    </header>
  );
}
