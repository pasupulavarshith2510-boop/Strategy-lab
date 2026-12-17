import { PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { NavLink } from "react-router-dom";
import { APP_CONFIG } from "@/config/app";
import { useLayoutStore } from "@/state/layout-store";
import { navigation } from "./navigation";
export function Wordmark() {
  return (
    <span className="wordmark">
      <img src="/favicon.svg" alt="" width={27} height={27} />
      {APP_CONFIG.name}
    </span>
  );
}

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { sidebarCollapsed, toggleSidebar } = useLayoutStore();
  const collapsed = !onNavigate && sidebarCollapsed;
  const label = onNavigate
    ? "Close navigation menu"
    : collapsed
      ? "Expand sidebar"
      : "Collapse sidebar";
  const Toggle = onNavigate ? X : collapsed ? PanelLeftOpen : PanelLeftClose;

  return (
    <aside className={collapsed ? "sidebar compact" : "sidebar"}>
      <div className="sidebar-head">
        {!collapsed && <Wordmark />}
        <button
          type="button"
          aria-label={label}
          title={label}
          onClick={onNavigate ?? toggleSidebar}
        >
          <Toggle size={18} aria-hidden />
        </button>
      </div>
      <nav aria-label="Main">
        {navigation.map(({ title, href, Icon }) => (
          <NavLink
            key={href}
            to={href}
            end
            aria-label={title}
            title={collapsed ? title : undefined}
            onClick={onNavigate}
          >
            <Icon size={18} aria-hidden />
            {!collapsed && title}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
