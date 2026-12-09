import { useMemo, useState } from "react";
import type { ArmiesStatsPayload } from "../types";
import { getArmyAccent } from "../data/armyAccents";
import { buildCloseMatches } from "../lib/closeMatches";

type Props = {
  data: ArmiesStatsPayload;
  onSelectArmy: (army: string) => void;
};

const MIN_GAMES_OPTIONS = [
  { value: 0, label: "Any" },
  { value: 20, label: "20" },
  { value: 50, label: "50" },
  { value: 100, label: "100" },
];

export function CloseMatchesView({ data, onSelectArmy }: Props) {
  const [minGames, setMinGames] = useState(20);
  const rows = useMemo(() => buildCloseMatches(data, { minGames }), [data, minGames]);

  const armyButton = (name: string) => (
    <button
      type="button"
      onClick={() => onSelectArmy(name)}
      className="font-medium hover:underline focus:outline-none focus:ring-2 focus:ring-white/20 rounded"
      style={{ color: getArmyAccent(name) }}
    >
      {name}
    </button>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-stone-700 bg-stone-900/40 px-4 py-3">
        <label className="flex items-center gap-2 text-sm text-stone-300">
          Minimum games
          <select
            value={minGames}
            onChange={(e) => setMinGames(Number(e.target.value))}
            className="rounded-md border border-stone-600 bg-stone-900 px-2 py-1 text-sm text-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
          >
            {MIN_GAMES_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <p className="text-stone-500 text-xs leading-relaxed">
          The 100 most balanced matchups, closest to a 50% win rate first.
        </p>
      </div>

      {rows.length === 0 ? (
        <div className="panel-elevated p-6 text-stone-500 text-sm">
          No matchups with at least {minGames} games.
        </div>
      ) : (
        <div className="panel-elevated overflow-x-auto" data-testid="close-matches-table">
          <div className="h-1.5 bg-stone-600" />
          <table className="w-full text-sm">
            <thead>
              <tr className="text-stone-500 text-xs uppercase tracking-wide text-left">
                <th className="px-4 py-3 font-medium">#</th>
                <th className="px-4 py-3 font-medium">Matchup</th>
                <th className="px-4 py-3 font-medium text-right">Win %</th>
                <th className="px-4 py-3 font-medium text-right">±50</th>
                <th className="px-4 py-3 font-medium text-right">Games</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr
                  key={`${r.favoured}|${r.other}`}
                  data-testid="close-match-row"
                  className="border-t border-stone-800"
                >
                  <td className="px-4 py-2 text-stone-500 tabular-nums">{i + 1}</td>
                  <td className="px-4 py-2 whitespace-nowrap">
                    {armyButton(r.favoured)}
                    <span className="text-stone-600 mx-2">vs</span>
                    {armyButton(r.other)}
                  </td>
                  <td className="px-4 py-2 text-right text-stone-200 tabular-nums">
                    {r.winPct.toFixed(1)}
                  </td>
                  <td className="px-4 py-2 text-right text-stone-300 tabular-nums">
                    ±{r.deviation.toFixed(1)}
                  </td>
                  <td className="px-4 py-2 text-right text-stone-400 tabular-nums">{r.games}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
