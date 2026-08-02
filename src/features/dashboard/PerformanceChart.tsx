import { TrendingUp } from "lucide-react";

const weeklyData = [42, 58, 52, 70, 64, 78, 74];
const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function PerformanceChart() {
  const points = weeklyData
    .map((value, index) => {
      const x = 18 + index * 48;
      const y = 104 - value;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 transition duration-200 hover:border-blue-600/40">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.25em] text-zinc-500">
            Insights
          </p>
          <h2 className="text-xl font-semibold text-white">Weekly Performance</h2>
        </div>

        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-400">
          <TrendingUp className="h-5 w-5" />
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
        <svg viewBox="0 0 360 120" className="h-48 w-full">
          <defs>
            <linearGradient
              id="performanceGradient"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#7c3aed" />
              <stop offset="100%" stopColor="#38bdf8" />
            </linearGradient>
          </defs>

          {[20, 40, 60, 80, 100].map((line) => (
            <line
              key={line}
              x1="12"
              x2="348"
              y1={line}
              y2={line}
              stroke="rgba(255,255,255,0.08)"
              strokeDasharray="4 4"
            />
          ))}

          <polyline
            fill="none"
            stroke="url(#performanceGradient)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={points}
          />

          {weeklyData.map((value, index) => {
            const x = 18 + index * 48;
            const y = 104 - value;

            return (
              <circle
                key={`${labels[index]}-${value}`}
                cx={x}
                cy={y}
                r="4"
                fill="#0f172a"
                stroke="#7c3aed"
                strokeWidth="2"
              />
            );
          })}
        </svg>

        <div className="mt-2 grid grid-cols-7 gap-2 text-center text-sm text-zinc-400">
          {labels.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
