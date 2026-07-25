import {
  Activity,
  DollarSign,
  Target,
  Workflow,
} from "lucide-react";

import { StatCard } from "./StatCard";

export const StatsGrid = () => {
  return (
    <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
      <StatCard
        title="Strategies"
        value="12"
        subtitle="+3 this week"
        icon={<Workflow className="h-5 w-5" />}
      />

      <StatCard
        title="Simulations"
        value="24,381"
        subtitle="+182 today"
        icon={<Activity className="h-5 w-5" />}
      />

      <StatCard
        title="Win Rate"
        value="54.8%"
        subtitle="+2.1%"
        icon={<Target className="h-5 w-5" />}
      />

      <StatCard
        title="Net Profit"
        value="+$18,540"
        subtitle="+12%"
        icon={<DollarSign className="h-5 w-5" />}
      />
    </section>
  );
}