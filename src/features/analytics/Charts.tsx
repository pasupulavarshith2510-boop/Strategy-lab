import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Result } from "@/simulation/types/simulation";
import { histogram } from "./data";

const axis = {
  stroke: "var(--muted)",
  fontSize: 11,
  axisLine: false,
  tickLine: false,
};
const tooltip = {
  contentStyle: {
    background: "var(--card)",
    borderColor: "var(--border)",
    borderRadius: 8,
  },
  itemStyle: { color: "var(--foreground)" },
  isAnimationActive: false,
};
const compact = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumSignificantDigits: 4,
}).format;

interface Props {
  result: Result;
  format: (value: number) => string;
}

export function Charts({ result, format }: Props) {
  const { history, trials, config } = result;
  const path = [
    { round: 0, balance: config.bankroll, drawdown: 0 },
    ...history,
  ];
  const bins = histogram(trials).map(({ start, end, count }, i, all) => ({
    count,
    range:
      start === end
        ? format(start)
        : `[${format(start)}, ${format(end)}${i === all.length - 1 ? "]" : ")"}`,
    tick: compact(start),
  }));

  return (
    <>
      <section>
        <h2>Bankroll and drawdown · Trial 1</h2>
        {history.length ? (
          <>
            <p>
              {`${history.length} of ${trials[0].rounds} rounds`} shown, plus
              the starting balance.
              {history.length < trials[0].rounds &&
                " Sampling may hide peaks and dips between points."}{" "}
              The horizontal axis shows the round number.
            </p>
            <div className="report-charts">
              {(["balance", "drawdown"] as const).map((metric) => {
                const balance = metric === "balance";
                const label = balance ? "Balance" : "Drawdown from peak";
                const color = balance ? "var(--accent)" : "var(--foreground)";
                return (
                  <div key={metric}>
                    <h3>{label}</h3>
                    <ResponsiveContainer width="100%" height={212}>
                      <AreaChart
                        data={path}
                        title={label}
                        margin={{ right: 20, top: 8 }}
                      >
                        <CartesianGrid
                          vertical={false}
                          stroke="var(--border)"
                        />
                        <XAxis
                          {...axis}
                          dataKey="round"
                          type="number"
                          domain={[0, "dataMax"]}
                          tickFormatter={compact}
                          allowDecimals={false}
                        />
                        <YAxis
                          {...axis}
                          width={64}
                          tickFormatter={compact}
                          domain={balance ? ["auto", "auto"] : [0, "auto"]}
                        />
                        <Tooltip
                          {...tooltip}
                          labelFormatter={(n) => `Round ${n}`}
                          formatter={(value) => format(Number(value))}
                        />
                        <Area
                          dataKey={metric}
                          name={label}
                          stroke={color}
                          strokeWidth={2}
                          fill={color}
                          fillOpacity={0.11}
                          isAnimationActive={false}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <p>No rounds were played in trial 1.</p>
        )}
      </section>
      <section>
        <h2>Net outcome distribution</h2>
        <p>
          Each bar counts trials by net result in units. The labels show where
          each range starts.
        </p>
        <ResponsiveContainer width="100%" height={204}>
          <BarChart
            data={bins}
            title="Trials by net result"
            margin={{ right: 12 }}
          >
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis
              {...axis}
              dataKey="range"
              tickFormatter={(_, i) => bins[i]?.tick ?? ""}
            />
            <YAxis {...axis} width={48} allowDecimals={false} />
            <Tooltip {...tooltip} cursor={{ fill: "var(--border)" }} />
            <Bar
              name="Trials"
              dataKey="count"
              maxBarSize={82}
              radius={[4, 4, 0, 0]}
              fill="var(--accent)"
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
        <details>
          <summary>Distribution table</summary>
          <p>
            Ranges include the lower bound. Only the final range includes its
            upper bound.
          </p>
          <table aria-label="Distribution of net outcomes">
            <thead>
              <tr>
                <th>Net units</th>
                <th>Trials</th>
              </tr>
            </thead>
            <tbody>
              {bins.map((bin, i) => (
                <tr key={i}>
                  <td>{bin.range}</td>
                  <td>{bin.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </section>
    </>
  );
}
