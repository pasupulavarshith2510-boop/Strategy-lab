import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { RecentProps } from "./RecentSimulations";

const axis = {
  stroke: "var(--muted)",
  fontSize: 11,
  axisLine: false,
  tickLine: false,
};
const compact = new Intl.NumberFormat(undefined, {
  notation: "compact",
  maximumSignificantDigits: 3,
});

export function PerformanceChart({ recent, precision }: RecentProps) {
  const data = recent.map(({ experiment, meanNet, ruinRate }, i) => ({
    label: "#" + (i + 1),
    name: experiment.name,
    meanNet,
    ruinRate,
  }));
  return (
    <div className="dash-charts">
      {(["meanNet", "ruinRate"] as const).map((metric) => {
        const risk = metric === "ruinRate";
        const title = risk ? "Risk of ruin" : "Mean net per trial";
        const empty = data.every((row) => !row[metric]);
        return (
          <section key={metric}>
            <h2>{title}</h2>
            <p>
              {risk
                ? "Trials reaching or falling below their ruin threshold."
                : "Net units per trial. Numbers match the experiments below."}
            </p>
            {empty && (
              <p>
                {risk
                  ? "No trials reached the threshold."
                  : "All means are zero."}
              </p>
            )}
            <ResponsiveContainer
              width="100%"
              height={180}
              minWidth={1}
              initialDimension={{ width: 320, height: 180 }}
            >
              <BarChart
                data={data}
                title={title}
                margin={{ top: 8, right: 10 }}
              >
                <CartesianGrid vertical={false} stroke="var(--border)" />
                <XAxis {...axis} dataKey="label" interval={0} />
                <YAxis
                  {...axis}
                  width={54}
                  tickFormatter={(n) => compact.format(n) + (risk ? "%" : "")}
                  domain={
                    risk
                      ? [0, 100]
                      : empty
                        ? [-1, 1]
                        : [
                            (n: number) => Math.min(0, n),
                            (n: number) => Math.max(0, n),
                          ]
                  }
                />
                <ReferenceLine y={0} stroke="var(--control-border)" />
                <Tooltip
                  isAnimationActive={false}
                  cursor={{ fill: "var(--raised)" }}
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    borderColor: "var(--border)",
                    borderRadius: 8,
                    maxWidth: 190,
                    overflowWrap: "anywhere",
                    whiteSpace: "normal",
                  }}
                  itemStyle={{ color: "var(--foreground)" }}
                  labelFormatter={(_, entries) => entries[0]?.payload?.name}
                  formatter={(value) =>
                    Number(value).toFixed(precision) + (risk ? "%" : " units")
                  }
                />
                <Bar
                  isAnimationActive={false}
                  maxBarSize={48}
                  dataKey={metric}
                  name={risk ? "Ruin" : "Mean net"}
                  fill={risk ? "var(--danger)" : "var(--accent)"}
                />
              </BarChart>
            </ResponsiveContainer>
          </section>
        );
      })}
    </div>
  );
}
