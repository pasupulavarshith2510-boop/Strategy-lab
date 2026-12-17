import type { summarize } from "@/simulation/statistics/Statistics";
import type { Reason, Result } from "@/simulation/types/simulation";
import { stops } from "./data";

interface Props {
  result: Result;
  stats: ReturnType<typeof summarize>;
  format: (value: number) => string;
}

export function Details({ result, stats, format }: Props) {
  const { config, streaks } = result;
  const lengths = [
    ...new Set([...Object.keys(streaks.win), ...Object.keys(streaks.loss)]),
  ].sort((a, b) => Number(a) - Number(b));
  const reasons = Object.keys(stats.reasons) as Reason[];

  return (
    <>
      <section>
        <h2>Observed vs. expected</h2>
        {stats.rounds ? (
          <>
            <p>
              {stats.rounds.toLocaleString()} rounds across all trials ·{" "}
              {format(stats.wagered)} units wagered
            </p>
            <div
              className="scroll"
              tabIndex={0}
              role="region"
              aria-label="Model comparison"
            >
              <table>
                <thead>
                  <tr>
                    <th>Measure</th>
                    <th>Observed</th>
                    <th>Expected</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Wins</th>
                    <td>{stats.wins.toLocaleString()}</td>
                    <td>{format(stats.expectedWins)}</td>
                  </tr>
                  <tr>
                    <th scope="row">Win rate</th>
                    <td>
                      {stats.winRate === null
                        ? "Unavailable"
                        : `${format(stats.winRate * 100)}%`}
                    </td>
                    <td>{config.chance}%</td>
                  </tr>
                  <tr>
                    <th scope="row">Total net</th>
                    <td>{format(stats.net)}</td>
                    <td>{format(stats.expectedNet)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p>
              Expected wins use the configured chance and actual round count.
              Expected net applies the {config.edge}% house edge to total stakes
              before payout rounding. Both benchmarks depend on how long each
              trial ran and can change with stopping rules.
            </p>
          </>
        ) : (
          <p>No rounds were played. Win rate is undefined.</p>
        )}
      </section>
      <section>
        <h2>Stop reasons</h2>
        <div
          className="scroll"
          tabIndex={0}
          role="region"
          aria-label="Stop reason frequencies"
        >
          <table>
            <thead>
              <tr>
                <th>Reason</th>
                <th>Trials</th>
                <th>Share</th>
                <th>Explanation</th>
              </tr>
            </thead>
            <tbody>
              {reasons.map((reason) => {
                const count = stats.reasons[reason] ?? 0;
                const [label, explanation] = stops[reason];
                return (
                  <tr key={reason}>
                    <th scope="row">{label}</th>
                    <td>{count}</td>
                    <td>{format((100 * count) / stats.count)}%</td>
                    <td className="report-note">{explanation}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
      <section>
        <h2>Streaks</h2>
        {lengths.length ? (
          <>
            <p>
              Each uninterrupted run of wins or losses counts once. Streaks end
              at trial boundaries.
            </p>
            <div
              className="scroll report-streaks"
              tabIndex={0}
              role="region"
              aria-label="Streak frequencies"
            >
              <table>
                <thead>
                  <tr>
                    <th>Length in rounds</th>
                    <th>Win streaks</th>
                    <th>Loss streaks</th>
                  </tr>
                </thead>
                <tbody>
                  {lengths.map((key) => (
                    <tr key={key}>
                      <th scope="row">{key === "100" ? "100+" : key}</th>
                      <td>{streaks.win[key] ?? 0}</td>
                      <td>{streaks.loss[key] ?? 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <p>No streaks were recorded.</p>
        )}
      </section>
    </>
  );
}
