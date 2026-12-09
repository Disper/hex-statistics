import type { ArmiesStatsPayload } from "../types";
import { compareArmiesByDisplayOrder } from "../data/armyOrder";

export type CloseMatch = {
  /** Army with win% >= 50 in this matchup */
  favoured: string;
  other: string;
  /** Win % of `favoured`, one decimal */
  winPct: number;
  /** |winPct - 50|, one decimal */
  deviation: number;
  games: number;
};

const round1 = (n: number) => Math.round(n * 10) / 10;

/**
 * One row per unordered army pair (mirrors skipped), ranked by closeness to 50% win rate.
 * Only the row of the army that sorts first in display order is read.
 */
export function buildCloseMatches(
  data: ArmiesStatsPayload,
  { minGames, limit = 100 }: { minGames: number; limit?: number },
): CloseMatch[] {
  const rows: CloseMatch[] = [];
  for (const [army, stats] of Object.entries(data.ArmiesStatsMap)) {
    for (const [opp, d] of Object.entries(stats.StatsVsOtherArmiesMap)) {
      if (army === opp) continue;
      if (compareArmiesByDisplayOrder(army, opp) > 0) continue;
      if (d.armyGamesCount < minGames) continue;
      const pct = round1(d.armyWinPercentage);
      const swap = pct < 50;
      const winPct = swap ? round1(100 - pct) : pct;
      rows.push({
        favoured: swap ? opp : army,
        other: swap ? army : opp,
        winPct,
        deviation: round1(winPct - 50),
        games: d.armyGamesCount,
      });
    }
  }
  rows.sort(
    (a, b) =>
      a.deviation - b.deviation ||
      b.games - a.games ||
      compareArmiesByDisplayOrder(a.favoured, b.favoured) ||
      compareArmiesByDisplayOrder(a.other, b.other),
  );
  return rows.slice(0, limit);
}
