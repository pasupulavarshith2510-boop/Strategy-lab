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
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10 text-left">
              <th className="p-3">#</th>
              <th className="p-3">Bet</th>
              <th className="p-3">Roll</th>
              <th className="p-3">Result</th>
              <th className="p-3">Profit</th>
              <th className="p-3">Balance</th>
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
