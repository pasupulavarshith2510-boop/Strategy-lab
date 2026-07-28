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

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-white/10 bg-background/60 px-4 backdrop-blur-xl md:px-6">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={() => setMobileSidebarOpen(true)}
          aria-label="Open navigation menu"
        >
          <Menu className="size-5" />
        </Button>
        <div>
          <p className="text-xs uppercase tracking-wider text-muted-foreground">
            {APP_NAME}
          </p>
          <h2 className="text-lg font-semibold">{currentPage}</h2>
        </div>
      </div>
    </header>
  );
}
