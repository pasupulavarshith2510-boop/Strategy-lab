import type { BetResult } from "@/simulation/types/simulation";

import { SectionCard } from "./SectionCard";

interface BetHistoryTableProps {
  history: BetResult[];
}

export function BetHistoryTable({ history }: BetHistoryTableProps) {
  return (
    <SectionCard
      title="Bet History"
      description="Detailed log of every simulated bet."
    >
      <div className="overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-950">
        <table className="min-w-full text-left text-sm text-zinc-200">
          <thead className="bg-zinc-900">
            <tr>
              <th className="px-4 py-3 font-medium text-zinc-400">#</th>
              <th className="px-4 py-3 font-medium text-zinc-400">Bet</th>
              <th className="px-4 py-3 font-medium text-zinc-400">Roll</th>
              <th className="px-4 py-3 font-medium text-zinc-400">Result</th>
              <th className="px-4 py-3 font-medium text-zinc-400">Profit</th>
              <th className="px-4 py-3 font-medium text-zinc-400">Balance</th>
            </tr>
          </thead>

          <tbody>
            {history.map((bet) => (
              <tr
                key={bet.betNumber}
                className="border-b border-white/5 hover:bg-white/5"
              >
                <td className="p-3">{bet.betNumber}</td>

                <td className="p-3">{bet.betAmount.toFixed(2)}</td>

                <td className="p-3">{bet.diceRoll.toFixed(2)}</td>

                <td
                  className={`p-3 font-medium ${
                    bet.isWin ? "text-green-400" : "text-red-400"
                  }`}
                >
                  {bet.isWin ? "Win" : "Loss"}
                </td>

                <td
                  className={`p-3 ${
                    bet.profit >= 0 ? "text-green-400" : "text-red-400"
                  }`}
                >
                  {bet.profit.toFixed(2)}
                </td>

                <td className="p-3">{bet.balanceAfter.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
}
