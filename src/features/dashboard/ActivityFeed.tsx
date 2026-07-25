import { Activity, BarChart3, PencilRuler, Sparkles } from "lucide-react";

const activities = [
  {
    title: "Created Strategy",
    time: "2 min ago",
    icon: PencilRuler,
  },
  {
    title: "Simulation Completed",
    time: "18 min ago",
    icon: Activity,
  },
  {
    title: "Analytics Viewed",
    time: "1 hour ago",
    icon: BarChart3,
  },
  {
    title: "Comparison Generated",
    time: "3 hours ago",
    icon: Sparkles,
  },
];

export function ActivityFeed() {
  return (
    <section className="rounded-2xl border border-white/10 bg-card/40 p-6 backdrop-blur-sm">
      <div className="mb-6">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-primary">
          Timeline
        </p>
        <h2 className="text-xl font-semibold">Activity Feed</h2>
      </div>

      <div className="space-y-4">
        {activities.map((activity) => {
          const Icon = activity.icon;

          return (
            <div key={activity.title} className="flex items-start gap-3">
              <div className="mt-0.5 rounded-xl bg-primary/10 p-2 text-primary">
                <Icon className="h-4 w-4" />
              </div>

              <div className="min-w-0 flex-1 border-b border-white/10 pb-4 last:border-b-0 last:pb-0">
                <p className="font-medium">{activity.title}</p>
                <p className="text-sm text-muted-foreground">{activity.time}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
