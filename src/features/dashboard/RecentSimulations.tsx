import { Link } from "react-router-dom";
import { APP_ROUTES as routes } from "@/config/routes";
import type { Experiment } from "@/state/storage";

import { modelName, type summarize } from "./summary";

export interface RecentProps {
  recent: ReturnType<typeof summarize<Experiment>>["recent"];
  precision: number;
}

const date = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

export function RecentSimulations({ recent, precision }: RecentProps) {
  return (
    <section className="dash-recent">
      <div className="dash-heading">
        <h2>Recent experiments</h2>
        <Link to={routes.analytics}>View all in Analytics</Link>
      </div>
      <div
        className="scroll"
        tabIndex={0}
        role="region"
        aria-label="Recent experiment results"
      >
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Experiment</th>
              <th>Saved</th>
              <th>Trials</th>
              <th>Rounds</th>
              <th>Mean net (units)</th>
              <th>Ruin rate</th>
            </tr>
          </thead>
          <tbody>
            {recent.map(
              ({ experiment, trials, rounds, meanNet, ruinRate }, i) => (
                <tr key={experiment.id}>
                  <td>{i + 1}</td>
                  <td>
                    <Link
                      to={
                        routes.analytics +
                        "?id=" +
                        encodeURIComponent(experiment.id)
                      }
                    >
                      {experiment.name}
                    </Link>
                    <small>{modelName(experiment.result.config)}</small>
                  </td>
                  <td>
                    <time dateTime={new Date(experiment.created).toISOString()}>
                      {date.format(experiment.created)}
                    </time>
                  </td>
                  <td>{trials.toLocaleString()}</td>
                  <td>{rounds.toLocaleString()}</td>
                  <td>{meanNet?.toFixed(precision) ?? "—"}</td>
                  <td>
                    {ruinRate === null
                      ? "—"
                      : ruinRate.toFixed(precision) + "%"}
                  </td>
                </tr>
              ),
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
