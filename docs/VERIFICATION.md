# Local verification record

Checked on Windows on 17 December 2026 using Node 24.24.0, npm 11.6.2 and Chromium 160.0.8195.19. The original archive contained no Git metadata. Fetching the audited master revision and rebuilding the index without replacing files showed a clean match. The baseline build and lint passed. The initial audit reported one moderate, five high and one critical finding. The dependency lock was updated and unused packages removed.

## Clean release run

| Command             | Local result                                                                                                |
| ------------------- | ----------------------------------------------------------------------------------------------------------- |
| `npm ci`            | 132 packages installed, 133 audited                                                                         |
| `npm audit`         | Zero reported vulnerabilities                                                                               |
| `npm run lint`      | Oxlint passed with warnings treated as errors                                                               |
| `npm run typecheck` | Both app and test projects passed                                                                           |
| `npm test`          | 87 passed across seven Vitest files                                                                         |
| `npm run build`     | Vite 8.4.4 production build passed. Entry JS 348.60 kB, 109.11 kB gzip. Route, worker and chart code split. |
| `npm run e2e`       | Nine of nine Chromium journeys passed against the production preview in 30.0 seconds                        |
| `npm run benchmark` | All requested rounds completed and the retained row limit held                                              |
| Gitleaks 8.24.3     | Local history and staged changes scanned with redaction                                                     |

The Windows environment supplied Node without npm on PATH. The commands above were run through the npm CLI extracted to a temporary directory. There is no project dependency on that path.

## Browser and accessibility coverage

The end-to-end suite covers cancellation, restart, failed worker load, forced timeout, unavailable IndexedDB, validation, exact saved links, graph execution and library lifecycle, searching history, CSV and JSON downloads, comparison reload, grid sweeps, settings and tampered backup rejection. Transport failure and timeout use intercepted worker loads. The successful restart runs the production worker.

There were zero axe-core violations in 16 scans. These covered all eight mobile routes at 375 × 812, the mobile navigation dialog, a completed run, filtered analytics, populated dashboard, matched comparison, sensitivity results, light settings and a custom library. The suite checks page errors and console errors in workspace journeys. It checks horizontal page overflow on mobile. Testing found and corrected nested main landmarks, an inline link distinguishable only by color and a delayed checkbox update.

A second audit also caught blocked storage at startup, stale hidden stake validation, custom Kelly stop classification and premature readiness during comparison selection writes. These now have regression coverage. Automated checks cannot establish full accessibility conformance. Hosted Vercel behavior, remote GitHub Actions and comprehensive cross-browser or assistive-technology coverage remain unverified.

## Browser worker benchmark

The benchmark starts a fresh production module worker per measurement. It times construction through result delivery on the main thread. The app and assets are already loaded. The measurements exclude chart rendering, persistence and file generation. Tests used a Ryzen 7 7840HS, Flat Betting, 10 million initial units, stake 1, Under 50%, 1% edge, seed `benchmark`, and no optional stops. Each row reports five runs from the clean release check.

| Trials × rounds | Completed rounds |   Median |          Range | Retained round rows |
| --------------- | ---------------: | -------: | -------------: | ------------------: |
| 1 × 100,000     |          100,000 |  48.2 ms |   38.2–55.9 ms |               2,000 |
| 1,000 × 1,000   |        1,000,000 | 157.2 ms |  90.4–172.0 ms |               1,000 |
| 10 × 1,000,000  |       10,000,000 | 678.7 ms | 671.4–698.2 ms |               2,000 |

The main thread received 40 animation frames during the median 10-million-round run. Throughput varies with hardware, system load and graph complexity. The measurements are observations on this machine, not a guaranteed latency budget.
