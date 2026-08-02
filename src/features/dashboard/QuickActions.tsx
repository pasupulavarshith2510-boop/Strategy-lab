import { useMemo } from "react";
import {
  ArrowRight,
  BarChart3,
  PlayCircle,
  Sparkles,
  Target,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";

const actions = [
  {
    title: "Create Strategy",
    description: "Sketch a new approach and tune your risk settings.",
    icon: Sparkles,
    href: "/strategy-builder",
  },
  {
    title: "Start Simulation",
    description: "Run a fresh scenario against live market assumptions.",
    icon: PlayCircle,
    href: "/simulator",
  },
  {
    title: "Compare Strategies",
    description: "Analyze outcomes side by side to spot the edge.",
    icon: Target,
    href: "/comparison",
  },
  {
    title: "View Analytics",
    description: "Dig into performance metrics and trend snapshots.",
    icon: BarChart3,
    href: "/analytics",
  },
];

export function QuickActions() {
  const navigate = useNavigate();
  const memoizedActions = useMemo(() => actions, []);

  return (
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
      <div className="mb-6">
        <p className="text-sm font-medium uppercase tracking-[0.25em] text-zinc-500">
          Workflow
        </p>
        <h2 className="text-xl font-semibold text-white">Quick Actions</h2>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {memoizedActions.map((action) => {
          const Icon = action.icon;

          return (
            <div
              key={action.title}
              className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 transition duration-200 hover:border-blue-600/30"
            >
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="h-5 w-5" />
              </div>

              <h3 className="font-semibold">{action.title}</h3>
              <p className="mt-2 text-sm text-zinc-400">
                {action.description}
              </p>

              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-4 gap-2"
                onClick={() => navigate(action.href)}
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
