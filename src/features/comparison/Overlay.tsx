import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  CartesianGrid,
} from "recharts";
import type { Result } from "@/simulation/types/simulation";
import { distribution } from "./design";
const palette = [
  "var(--accent)",
  "var(--positive)",
  "var(--danger)",
  "var(--foreground)",
];
const axis = {
  stroke: "var(--muted)",
  fontSize: 11,
  tickLine: false,
  axisLine: false,
};
const tooltip = {
  contentStyle: { background: "var(--card)", borderColor: "var(--border)" },
  isAnimationActive: false,
};
export function Overlay({
  results,
  names,
}: {
  results: Result[];
  names: string[];
}) {
  const series = new Map<number, Record<string, number>>();
  results.forEach(({ history, config }, i) => {
    for (const { round, balance } of [
      { round: 0, balance: config.bankroll },
      ...history,
    ])
      series.set(round, { ...series.get(round), round, [i]: balance });
  });
  return (
    <section>
      <h2>Matched paths and distributions</h2>
      <p>
        Trial 1 balances by round, then trial counts by net outcome. Paths end
        when their stopping rule fires. Bin labels show lower bounds.
      </p>
      <div className="actions">
        {names.map((name, i) => (
          <strong key={i} style={{ color: palette[i] }}>
            {i + 1} · {name}
          </strong>
        ))}
      </div>
      <ResponsiveContainer width="100%" height={240}>
        <LineChart
          data={[...series.values()].sort((a, b) => a.round - b.round)}
          title="First trial balances"
        >
          <CartesianGrid stroke="var(--border)" vertical={false} />
          <XAxis {...axis} type="number" dataKey="round" domain={[0, "auto"]} />
          <YAxis {...axis} domain={["auto", "auto"]} />
          <Tooltip {...tooltip} />
          {names.map((name, i) => (
            <Line
              key={i}
              dataKey={String(i)}
              name={name}
              stroke={palette[i]}
              strokeDasharray={i ? i * 3 + " 3" : undefined}
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
              connectNulls
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={distribution(results)} title="Counts by net outcome">
          <XAxis
            {...axis}
            dataKey="start"
            tickFormatter={(n) => Number(n.toPrecision(4)).toString()}
          />
          <YAxis {...axis} allowDecimals={false} />
          <Tooltip {...tooltip} />
          {names.map((name, i) => (
            <Bar
              key={i}
              dataKey={String(i)}
              name={name}
              fill={palette[i]}
              isAnimationActive={false}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </section>
  );
}
