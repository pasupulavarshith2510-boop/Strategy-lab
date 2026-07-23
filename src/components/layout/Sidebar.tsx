import type { ComponentType } from 'react'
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
} from 'lucide-react'
import { NavLink } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { APP_NAME, NAV_ITEMS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { useLayoutStore } from '@/state/layout-store'

const NAV_ICONS: Record<string, ComponentType<{ className?: string }>> = {
  Dashboard: LayoutDashboard,
  Simulator: FlaskConical,
  'Strategy Builder': Workflow,
  Analytics: BarChart3,
  Comparison: GitCompare,
  'Strategy Library': BookOpen,
  Settings: Settings,
  About: Info,
}

interface SidebarProps {
  className?: string
  onNavigate?: () => void
}

export function Sidebar({ className, onNavigate }: SidebarProps) {
  const { sidebarCollapsed, toggleSidebar } = useLayoutStore()

  return (
    <aside
      className={cn(
        'flex h-full flex-col border-r border-white/10 bg-sidebar/70 backdrop-blur-xl transition-[width] duration-200 ease-in-out',
        sidebarCollapsed ? 'w-[72px]' : 'w-64',
        className,
      )}
    >
      <div className="flex h-16 items-center justify-between gap-2 px-4">
        {!sidebarCollapsed && (
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold tracking-wide text-sidebar-foreground">
              {APP_NAME}
            </p>
            <p className="truncate text-xs text-muted-foreground">Foundation</p>
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          className="shrink-0 text-sidebar-foreground"
          onClick={toggleSidebar}
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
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
            const Icon = NAV_ICONS[item.title]

            return (
              <NavLink
                key={item.href}
                to={item.href}
                end={item.href === '/'}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    sidebarCollapsed && 'justify-center px-2',
                    isActive
                      ? 'bg-primary/15 text-primary'
                      : 'text-sidebar-foreground/80 hover:bg-white/5 hover:text-sidebar-foreground',
                  )
                }
                title={sidebarCollapsed ? item.title : undefined}
              >
                {Icon ? <Icon className="size-4 shrink-0" /> : null}
                {!sidebarCollapsed && <span>{item.title}</span>}
              </NavLink>
            )
          })}
        </nav>
      </ScrollArea>
    </aside>
  )
}
