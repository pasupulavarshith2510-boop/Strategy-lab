import {
  ArrowRight,
  BarChart3,
  PlayCircle,
  Sparkles,
  Target,
} from "lucide-react";

import { Button } from "@/components/ui/button";

const actions = [
  {
    title: "Create Strategy",
    description: "Sketch a new approach and tune your risk settings.",
    icon: Sparkles,
    action: "Create Strategy",
  },
  {
    title: "Start Simulation",
    description: "Run a fresh scenario against live market assumptions.",
    icon: PlayCircle,
    action: "Start Simulation",
  },
  {
    title: "Compare Strategies",
    description: "Analyze outcomes side by side to spot the edge.",
    icon: Target,
    action: "Compare Strategies",
  },
  {
    title: "View Analytics",
    description: "Dig into performance metrics and trend snapshots.",
    icon: BarChart3,
    action: "View Analytics",
  },
];

export function QuickActions() {
  return (
    <section className="rounded-2xl border border-white/10 bg-card/40 p-6 backdrop-blur-sm">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-primary">
            Workflow
          </p>
          <h2 className="text-xl font-semibold">Quick Actions</h2>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <div
              key={action.title}
              className="rounded-2xl border border-white/10 bg-background/30 p-5 transition-all duration-200 hover:border-primary/30 hover:bg-background/40"
            >
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="h-5 w-5" />
              </div>

              <h3 className="font-semibold">{action.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {action.description}
              </p>

              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-4 gap-2"
                onClick={() => console.log(`${action.action} clicked`)}
              >
                Continue
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
