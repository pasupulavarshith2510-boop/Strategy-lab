import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";

export function DashboardHero() {
  return (
    <div className="rounded-2xl border border-white/10 bg-card/40 p-8 backdrop-blur-sm">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <p className="mb-2 text-sm font-medium uppercase tracking-[0.2em] text-primary">
            Welcome Back
          </p>

          <h1 className="text-4xl font-bold tracking-tight">
            Build smarter betting strategies.
          </h1>

          <p className="mt-4 text-muted-foreground">
            Design, simulate and optimize mathematical betting strategies using
            powerful statistical simulations. Compare outcomes and discover
            better approaches before risking real money.
          </p>
        </div>

        <Button size="lg" className="gap-2">
          <Plus className="h-5 w-5" />
          New Strategy
        </Button>
      </div>
    </div>
  );
}
