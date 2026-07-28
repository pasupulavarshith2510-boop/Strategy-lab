import { ActivityFeed } from "./ActivityFeed";
import { DashboardHero } from "./DashboardHero";
import { PerformanceChart } from "./PerformanceChart";
import { PopularStrategies } from "./PopularStrategies";
import { QuickActions } from "./QuickActions";
import { RecentSimulations } from "./RecentSimulations";
import { StatsGrid } from "./StatsGrid";
import { TipsCard } from "./TipsCard";

export function DashboardPage() {
  return (
    <main className="space-y-8">
      <DashboardHero />
      <StatsGrid />
      <RecentSimulations />

      <div className="grid gap-8 xl:grid-cols-[1.3fr_0.7fr]">
        <PerformanceChart />
        <ActivityFeed />
      </div>

      <QuickActions />
      <PopularStrategies />
      <TipsCard />
    </main>
  );
}
