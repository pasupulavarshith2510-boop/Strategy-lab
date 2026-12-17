import { lazy, Suspense, useMemo } from "react";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { APP_ROUTES as routes } from "@/config/routes";
import { useLab } from "@/state/lab";
const PerformanceChart = lazy(() =>
  import("./PerformanceChart").then((m) => ({ default: m.PerformanceChart })),
);
import { QuickActions } from "./QuickActions";
import { RecentSimulations } from "./RecentSimulations";
import { summarize } from "./summary";
import "./dashboard.css";

export function DashboardPage() {
  const { experiments, graphs, preferences } = useLab();
  const { totals, recent } = useMemo(
    () => summarize(experiments),
    [experiments],
  );
  const { precision } = preferences;
  const saved = experiments.length > 0;
  const counts = [
    ["Saved experiments", experiments.length],
    ["Total trials", totals.trials],
    ["Rounds played", totals.rounds],
    ["Custom strategies", graphs.length],
  ] as const;

  return (
    <div className="dashboard">
      <div className="dash-heading">
        <div>
          <h1>Dashboard</h1>
          <p>
            {saved
              ? "All saved experiments · Latest save " +
                new Date(recent[0].experiment.created).toLocaleString(
                  undefined,
                  { dateStyle: "medium", timeStyle: "short" },
                )
              : "Save an experiment to track performance and risk here."}
          </p>
        </div>
        {saved && (
          <div className="actions">
            {experiments.length > 1 && (
              <Link to={routes.comparison}>Compare</Link>
            )}
            <Link className="primary" to={routes.simulator}>
              <Plus size={17} aria-hidden />
              New simulation
            </Link>
          </div>
        )}
      </div>
      <dl className="dash-counts">
        {counts.map(([key, value]) => (
          <div key={key}>
            <dt>{key}</dt>
            <dd>{value.toLocaleString()}</dd>
          </div>
        ))}
      </dl>
      {saved ? (
        <>
          <dl className="dash-totals">
            <div>
              <dt>Net units per trial</dt>
              <dd>{totals.meanNet?.toFixed(precision) ?? "—"}</dd>
            </div>
            <div>
              <dt>Rounds won</dt>
              <dd>
                {totals.winRate === null
                  ? "—"
                  : totals.winRate.toFixed(precision) + "%"}
              </dd>
            </div>
            <div>
              <dt>Trials reaching ruin</dt>
              <dd>
                {totals.ruinRate === null
                  ? "—"
                  : totals.ruinRate.toFixed(precision) + "%"}
              </dd>
            </div>
          </dl>
          <Suspense fallback={<p role="status">Loading charts…</p>}>
            <PerformanceChart recent={recent} precision={precision} />
          </Suspense>
          <RecentSimulations recent={recent} precision={precision} />
        </>
      ) : (
        <QuickActions config={preferences.config} />
      )}
    </div>
  );
}
