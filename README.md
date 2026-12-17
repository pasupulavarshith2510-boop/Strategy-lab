# Strategy Lab

Strategy Lab is a local-first dice probability laboratory. Run repeatable experiments, build rules, and compare the spread of outcomes using virtual units. It has no real-money features, external data feeds, accounts or backend.

## Run locally

Use Node 24, npm and a modern browser on localhost or HTTPS.

```sh
npm ci
npm run dev
```

To test a production build, run `npm run build` followed by `npm run preview`. Vite writes static assets to `dist/`. The seven non-root page paths have explicit SPA rewrites in [vercel.json](vercel.json). A deployment requires separate authorization.

## Reproduce a result

1. Open **Simulator**. Select Flat Betting, Under, 1,000 starting units, one unit per round, 50% win chance, 1% house edge, five rounds and one trial. Leave all stop thresholds at zero. Enter the literal seed `benchmark`.
2. Run the simulation. Engine 2.0.0 draws **51.42, 17.28, 55.15, 1.87, 30.52**. Three wins and two losses leave **1,000.94** units, with maximum drawdown **1.02**.
3. Save it. Open the exact experiment from Dashboard, then use **Duplicate & rerun** to try another strategy. Increase to 500 rounds and 100 trials to study variability. Choose the larger experiment first in Comparison to apply its horizon and seed to both strategies.
4. In **Comparison → Parameter sweeps**, try stakes `1, 2` and chances `40, 50` with root seed `sensitivity-1`. Each combination uses independent exploration and validation streams. Hold one axis fixed to isolate the other. Inspect validation percentiles and ruin rates before interpreting differences.

## Workspaces

| Route            | What you can do                                                                                                                                              |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Dashboard        | Inspect saved counts, per-trial outcomes, pooled win rate and the six most recent saves.                                                                     |
| Simulator        | Set strategy, probability, house edge, thresholds and seed. Start or cancel a worker run, inspect it, export it or save a named snapshot.                    |
| Strategy Builder | Start from a template, drag nodes or use the inspector and output selectors. Valid graphs can run directly. Undo and redo are scoped to the editing session. |
| Strategy Library | Search the built-in models and saved graphs, inspect assumptions, duplicate, rename, remove or exchange graph JSON.                                          |
| Analytics        | Select an experiment, examine trajectory, drawdown, uncertainty, stops, streaks and searchable paginated history.                                            |
| Comparison       | Rerun two to four saved models on matched draws or study a grid of up to sixteen settings.                                                                   |
| Settings         | Change theme, motion, precision, workload and starting configuration. Back up, verify, restore or clear local records.                                       |
| About            | Review assumptions and research limitations in the application.                                                                                              |

## Verification

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run e2e
npm run benchmark
npm audit
```

The browser tests start a production preview on port 4187. The benchmark uses 4196. On Linux CI, install Chromium with `npx playwright install --with-deps chromium`. [GitHub Actions](.github/workflows/checks.yml) also scans Git history with Gitleaks. Local scan commands with the Gitleaks CLI are `gitleaks git --redact .` and `gitleaks dir --redact <source-directory>`.

## Data and privacy

Records live in IndexedDB for this browser profile and origin. The sidebar preference uses local storage. A private session, clearing site data or changing origin can make saved data unavailable. Use **Settings → Export backup** before moving devices. A confirmed import replaces the workspace in one transaction after validation and seeded replay. A report JSON is for analysis. Use a backup JSON to restore data or graph JSON to transfer a strategy. These files can contain names, seeds and results. Protect them accordingly.

Read the [model and architecture](docs/ARCHITECTURE.md), [release checks](docs/VERIFICATION.md) and [roadmap](PROJECT_ROADMAP.md).

Original project by Varshith Pasupula.
