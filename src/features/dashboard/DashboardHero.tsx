import { Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";

export function DashboardHero() {
  const navigate = useNavigate();

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <p className="mb-2 text-sm font-medium uppercase tracking-[0.3em] text-zinc-400">
            Strategy workspace
          </p>

          <h1 className="text-4xl font-semibold tracking-tight text-white">
            Build smarter strategy simulations.
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-7 text-zinc-400">
            Design, simulate, and refine decision-making strategies with a
            data-driven analytics platform built for clarity, control, and
            confidence.
          </p>
        </div>

        <Button
          size="lg"
          className="gap-2"
          onClick={() => navigate("/simulator")}
        >
          <Plus className="h-5 w-5" />
          New Strategy
        </Button>
      </div>
    </div>
  );
}
