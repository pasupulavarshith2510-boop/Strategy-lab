import {
  ChartNoAxesColumn,
  BookOpen,
  FlaskConical,
  GitCompare,
  Info,
  LayoutDashboard,
  Settings,
  Workflow,
} from "lucide-react";
import { APP_ROUTES as routes } from "@/config/routes";

export const navigation = [
  { title: "Dashboard", href: routes.dashboard, Icon: LayoutDashboard },
  { title: "Simulator", href: routes.simulator, Icon: FlaskConical },
  { title: "Strategy Builder", href: routes.strategyBuilder, Icon: Workflow },
  { title: "Strategy Library", href: routes.library, Icon: BookOpen },
  { title: "Analytics", href: routes.analytics, Icon: ChartNoAxesColumn },
  { title: "Comparison", href: routes.comparison, Icon: GitCompare },
  { title: "Settings", href: routes.settings, Icon: Settings },
  { title: "About", href: routes.about, Icon: Info },
];
