import { DashboardHero } from "./DashboardHero";
import { StatsGrid } from "./StatsGrid";
import { RecentSimulations } from "./RecentSimulations";

export function DashboardPage() {
  return (
    <main className="space-y-8">
      <DashboardHero />
      <StatsGrid/>
      <RecentSimulations />
    </main>
  );
}