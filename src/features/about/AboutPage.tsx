import { Link } from "react-router-dom";
import { version } from "@/simulation/types/simulation";
export function AboutPage() {
  return (
    <>
      <h1>About Strategy Lab</h1>
      <p>
        Explore how chance, stake size and stopping rules change the spread of
        simulated outcomes. Every balance is in virtual units. This workspace
        has no real-money features.
      </p>
      <section>
        <h2>One round, 10,000 tickets</h2>
        <p>
          The engine draws an integer from 0 through 9,999 and displays it
          divided by 100. A 30% chance wins on 0.00–29.99 under or 70.00–99.99
          over. Both cover exactly 3,000 tickets.
        </p>
        <p>
          For probability p and simulated house edge h expressed as fractions,
          gross payout is (1 − h) / p. A win credits the stake times the gross
          multiplier minus the original stake. A loss costs the stake. At 50%
          with a 1% edge, one unit wins 0.98 or loses 1. The theoretical average
          change is −0.01 per unit before rounding.
        </p>
        <p>
          Amounts settle to the nearest 0.0001 unit, with ties rounded up. This
          can materially change effective returns on tiny stakes. Oversized
          stakes stop a trial before the next roll. Stop losses are checked
          after settlement, so a loss can pass the threshold.
        </p>
      </section>
      <section>
        <h2>Reproducible trials · Engine {version}</h2>
        <p>
          A seed and trial index initialize four 32-bit words using FNV-1a with
          avalanche mixing. The xoshiro128** generator rejects the incomplete
          tail of its 32-bit range before mapping to tickets. Blank seeds use a
          browser-generated UUID. These pseudorandom streams are designed for
          simulation.
        </p>
        <p>
          Each trial starts with fresh state. Shared seeds align rolls across
          strategies until a trial stops. More trials improve estimation, but
          rare events can remain unseen. Strategy progressions change exposure
          and variance. They cannot remove the edge on each roll.
        </p>
        <p>
          Ruin counts paths that touch or fall below the selected threshold,
          even if they recover. Drawdown measures the fall in units from the
          highest previous balance. The 95% interval estimates a mean across
          trials using a normal approximation and can be unreliable for small or
          skewed samples.
        </p>
      </section>
      <section>
        <h2>Local by design</h2>
        <p>
          React and TypeScript render this workspace. A dedicated Web Worker
          runs each batch. React Flow graphs use a fixed set of validated
          operations. Recharts draws trial summaries and a sampled first path.
        </p>
        <p>
          Saved data stays in this browser’s IndexedDB and layout preferences
          use local storage. Clearing site data removes it. There is no account
          or cloud sync. <Link to="/settings">Export a backup in Settings</Link>{" "}
          before changing devices.
        </p>
      </section>
    </>
  );
}
