import type { ReactNode } from "react";

interface StatCardProps {
  title: string;
  value: string;
  subtitle: string;
  icon: ReactNode;
}

export function StatCard({
  title,
  value,
  subtitle,
  icon,
}: StatCardProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-card/40 p-6 backdrop-blur-sm transition-all duration-200 hover:border-primary/30 hover:bg-card/60">
      <div className="mb-6 flex items-center justify-between">
        <span className="text-sm font-medium text-muted-foreground">
          {title}
        </span>

        <div className="rounded-lg bg-primary/10 p-2 text-primary">
          {icon}
        </div>
      </div>

      <h2 className="text-3xl font-bold tracking-tight">
        {value}
      </h2>

      <p className="mt-2 text-sm text-muted-foreground">
        {subtitle}
      </p>
    </div>
  );
}