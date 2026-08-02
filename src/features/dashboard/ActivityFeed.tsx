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
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
      <div className="mb-6">
        <p className="text-sm font-medium uppercase tracking-[0.25em] text-zinc-500">
          Timeline
        </p>
        <h2 className="text-xl font-semibold text-white">Activity Feed</h2>
      </div>

      <div className="space-y-4">
        {activities.map((activity) => {
          const Icon = activity.icon;

          return (
            <div key={activity.title} className="flex items-start gap-3 rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
              <div className="mt-0.5 rounded-2xl bg-blue-600/10 p-2 text-blue-400">
                <Icon className="h-4 w-4" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="font-medium text-white">{activity.title}</p>
                <p className="mt-1 text-sm text-zinc-400">{activity.time}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
