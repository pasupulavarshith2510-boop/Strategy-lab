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
        "flex h-full flex-col border-r border-zinc-800 bg-zinc-950 transition-[width] duration-200 ease-in-out",
        sidebarCollapsed ? "w-[72px]" : "w-72",
        className,
      )}
    >
      <div className="flex h-20 items-center justify-between px-4">
        {!sidebarCollapsed ? (
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-sm">
              <Sparkles className="h-5 w-5" />
            </div>

            <div>
              <h1 className="text-sm font-semibold text-white">{APP_NAME}</h1>
              <p className="text-xs text-zinc-400">Strategy simulation studio</p>
            </div>
          </div>
        ) : null}

        <Button
          variant="ghost"
          size="icon"
          className="text-zinc-300 hover:bg-zinc-900"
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

      <Separator className="bg-zinc-800" />

      <ScrollArea className="flex-1 px-2 py-4">
        <nav className="flex flex-col gap-2">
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
                    "group flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-medium transition duration-200",
                    sidebarCollapsed && "justify-center px-2",
                    isActive
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-zinc-300 hover:bg-zinc-900 hover:text-white",
                  )
                }
                title={sidebarCollapsed ? item.title : undefined}
              >
                {Icon ? (
                  <Icon className="size-5 shrink-0" />
                ) : null}
                {!sidebarCollapsed && <span>{item.title}</span>}
              </NavLink>
            );
          })}
        </nav>
      </ScrollArea>

      <Separator className="bg-zinc-800" />

      <div className={cn("px-4 py-4", sidebarCollapsed && "flex justify-center px-2")}> 
        {sidebarCollapsed ? (
          <Sparkles className="size-5 text-blue-500" />
        ) : (
          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-zinc-500">
              Strategy Lab
            </p>
            <p className="text-[11px] text-zinc-500">v1.0.0</p>
          </div>
        )}
      </div>
    </aside>
  );
}
