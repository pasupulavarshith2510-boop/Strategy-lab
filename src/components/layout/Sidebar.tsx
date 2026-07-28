import type { ComponentType } from "react";
import {
  BarChart3,
  BookOpen,
  FlaskConical,
  GitCompare,
  Info,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Workflow,
  Sparkles,
} from "lucide-react";
import { NavLink } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { APP_NAME, NAV_ITEMS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { useLayoutStore } from "@/state/layout-store";

const NAV_ICONS: Record<string, ComponentType<{ className?: string }>> = {
  Dashboard: LayoutDashboard,
  Simulator: FlaskConical,
  "Strategy Builder": Workflow,
  Analytics: BarChart3,
  Comparison: GitCompare,
  "Strategy Library": BookOpen,
  Settings: Settings,
  About: Info,
  "AI Assistant": Sparkles,
};

interface SidebarProps {
  className?: string;
  onNavigate?: () => void;
}

export function Sidebar({ className, onNavigate }: SidebarProps) {
  const { sidebarCollapsed, toggleSidebar } = useLayoutStore();

  return (
    <aside
      className={cn(
        "flex h-full flex-col border-r border-white/10 bg-sidebar/70 backdrop-blur-xl transition-[width] duration-200 ease-in-out",
        sidebarCollapsed ? "w-[72px]" : "w-64",
        className,
      )}
    >
      <div className="flex h-20 items-center justify-between px-4">
        {!sidebarCollapsed && (
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 shadow-lg">
              <Sparkles className="h-5 w-5 text-white" />
            </div>

            <div>
              <h1 className="text-sm font-bold tracking-wide text-sidebar-foreground">
                {APP_NAME}
              </h1>

              <p className="text-xs text-muted-foreground">
                Mathematical Strategy Lab
              </p>
            </div>
          </div>
        )}

        <Button
          variant="ghost"
          size="icon"
          className="text-sidebar-foreground hover:bg-white/10"
          onClick={toggleSidebar}
          aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen className="size-4" />
          ) : (
            <PanelLeftClose className="size-4" />
          )}
        </Button>
      </div>

      <Separator className="bg-white/10" />

      <ScrollArea className="flex-1 px-2 py-4">
        <nav className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = NAV_ICONS[item.title];

            return (
              <NavLink
                key={item.href}
                to={item.href}
                end={item.href === "/"}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                    sidebarCollapsed && "justify-center px-2",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-lg"
                      : "text-sidebar-foreground/70 hover:bg-white/10 hover:text-sidebar-foreground hover:translate-x-1",
                  )
                }
                title={sidebarCollapsed ? item.title : undefined}
              >
                {Icon ? (
                  <Icon className="size-5 shrink-0 transition-transform duration-200 group-hover:scale-110" />
                ) : null}
                {!sidebarCollapsed && <span>{item.title}</span>}
              </NavLink>
            );
          })}
        </nav>
      </ScrollArea>
      <Separator className="bg-white/10" />

      <div
        className={cn(
          "px-4 py-3",
          sidebarCollapsed && "flex justify-center px-2",
        )}
      >
        {sidebarCollapsed ? (
          <Sparkles className="size-5 text-violet-400" />
        ) : (
          <>
            <p className="text-xs font-medium text-sidebar-foreground">
              Strategy Lab
            </p>
            <p className="text-[11px] text-muted-foreground">
              Version 0.1.0 Alpha
            </p>
          </>
        )}
      </div>
    </aside>
  );
}
