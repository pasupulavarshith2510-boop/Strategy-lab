# Strategy Lab roadmap

The baseline was Git revision `4a02d1a7580dd93001dd6f75e8448345b9793ad0`. The original roadmap used market terminology. This release studies discrete probability, progression risk and sampling uncertainty.

## Completion checkpoints

| Priority                | Delivered                                                                                                                | Verification                                                                                          |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| P0 · Probability        | Seeded tickets, both roll directions, configurable edge, integer ledger, hard stops, all five models, independent trials | Exhaustive ticket counts, deterministic fixtures, all stop classes, analytical and stress checks      |
| P1 · Execution          | Typed worker batches, progress, termination, retry, capped workloads, simulator, IndexedDB and versioned exchange        | Worker failure, cancellation, timeout recovery, reload and replay tests                               |
| P2 · Models and reports | React Flow editor, graph schema, model registry, statistical summaries, histories, controlled comparison and overlays    | Graph validation, keyboard edits, paired draws, distribution tests and the saved experiment journey   |
| P3 · Research           | Dashboard, templates and custom library, settings, documentation in About, parameter grid and holdout streams            | Real counts, mobile routes, comparison persistence, sensitivity grid, backup verification and restore |
| P4 · Release checks     | Route splitting, accessible controls, dark/light/system themes, CI, Vercel routes and documentation                      | [Verification record](docs/VERIFICATION.md)                                                           |

## Domain decisions

- A simulated roll and settlement replace a trade. A trial is a complete independent bankroll path. A batch repeats the same configuration on indexed pseudorandom streams.
- Absolute peak drawdown, terminal percentiles, failure rates and mean uncertainty replace market indicators, annualization and Sharpe ratios. Paths can have different lengths and no trading calendar.
- A finite grid and separate exploration and validation streams replace profit ranking, genetic search and walk-forward market windows. The grid exposes all combinations and a noise-sensitive stability flag. The product does not select a winning strategy.
- The extension format is a strict versioned graph with a closed registry of operations. Third-party code discovery, dynamic script loading and arbitrary plugin execution are excluded.
- CSV supplies machine-readable rows. JSON carries the reproducible result and statistics. Standalone PDF generation remains outside this release.
- One active simulation worker keeps execution bounded. Cancelling or leaving a workspace discards its unfinished job. No uncapped infinite mode or worker pool is required for the supported workloads.

## Further validation

Run hosted smoke tests after an authorized deployment, check additional browsers and conduct manual assistive-technology testing. Consider additional distribution intervals for heavily skewed samples and an archive browser for larger datasets. Keep the virtual-unit scope.
