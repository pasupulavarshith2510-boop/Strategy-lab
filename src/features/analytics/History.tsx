import { useMemo, useState } from "react";
import type { Result } from "@/simulation/types/simulation";
import { stops } from "./data";

const pageSize = 12;
const trialColumns = [
  "Trial",
  "Rounds",
  "Wins",
  "Losses",
  "Wagered",
  "Net",
  "Balance",
  "Minimum",
  "Max drawdown",
  "Stop",
];
const roundColumns = [
  "Round",
  "Roll",
  "Outcome",
  "Stake",
  "Net",
  "Balance",
  "Drawdown",
];

interface Props {
  result: Result;
  format: (value: number) => string;
}

export function History({ result, format }: Props) {
  const [mode, setMode] = useState("trials");
  const [filter, setFilter] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const trials = mode === "trials";
  const columns = trials ? trialColumns : roundColumns;
  const rows = useMemo(
    () =>
      trials
        ? result.trials.map((t, i) => ({
            group: stops[t.reason][0],
            cells: [
              i + 1,
              t.rounds,
              t.wins,
              t.losses,
              format(t.wagered),
              format(t.net),
              format(t.balance),
              format(t.minimum),
              format(t.drawdown),
              stops[t.reason][0],
            ],
          }))
        : result.history.map((r) => ({
            group: r.win ? "Win" : "Loss",
            cells: [
              r.round,
              r.roll.toFixed(2),
              r.win ? "Win" : "Loss",
              format(r.stake),
              format(r.net),
              format(r.balance),
              format(r.drawdown),
            ],
          })),
    [result, trials, format],
  );
  const groups = [...new Set(rows.map((row) => row.group))];
  const search = query.trim().toLowerCase().replaceAll(",", "");
  const matches = rows.filter(
    (row) =>
      (!filter || row.group === filter) &&
      (!search ||
        row.cells.join(" ").toLowerCase().replaceAll(",", "").includes(search)),
  );
  const pages = Math.ceil(matches.length / pageSize);
  const current = Math.min(page, Math.max(0, pages - 1));

  return (
    <section>
      <h2>History</h2>
      <div className="actions report-filters">
        <label>
          Records
          <select
            value={mode}
            onChange={(e) => {
              setMode(e.target.value);
              setFilter("");
              setQuery("");
              setPage(0);
            }}
          >
            <option value="trials">All trials</option>
            <option value="rounds">Rounds · Trial 1</option>
          </select>
        </label>
        <label>
          {trials ? "Stop reason" : "Outcome"}
          <select
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value);
              setPage(0);
            }}
          >
            <option value="">All</option>
            {groups.map((group) => (
              <option key={group}>{group}</option>
            ))}
          </select>
        </label>
        <label>
          Search history
          <input
            type="search"
            placeholder="Number or text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(0);
            }}
          />
        </label>
      </div>
      {!trials && (
        <p>
          Trial 1 retains {result.history.length} of{" "}
          {result.trials[0]?.rounds ?? 0} rounds.
        </p>
      )}
      {matches.length > 0 && (
        <div
          className="scroll"
          tabIndex={0}
          role="region"
          aria-label="History records"
        >
          <table
            aria-label={trials ? "Trial history" : "Round history for trial 1"}
          >
            <thead>
              <tr>
                {columns.map((col) => (
                  <th scope="col" key={col}>
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {matches
                .slice(current * pageSize, (current + 1) * pageSize)
                .map((row) => (
                  <tr key={row.cells[0]}>
                    {row.cells.map((value, i) => (
                      <td key={columns[i]}>{value}</td>
                    ))}
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="actions report-pager">
        <span role="status">
          {matches.length
            ? `${matches.length} records · Page ${current + 1} of ${pages}`
            : rows.length
              ? "No matches. Try another search or filter."
              : "No rounds were played."}
        </span>
        <button
          type="button"
          disabled={!current}
          onClick={() => setPage(current - 1)}
        >
          Previous
        </button>
        <button
          type="button"
          disabled={current + 1 >= pages}
          onClick={() => setPage(current + 1)}
        >
          Next
        </button>
      </div>
    </section>
  );
}
