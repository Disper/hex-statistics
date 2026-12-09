import { describe, expect, it } from "vitest";
import type { ArmiesStatsPayload } from "../types";
import { buildCloseMatches } from "./closeMatches";
import rawStats from "../../../armiesStats.json?raw";

type Pair = [string, string, number, number]; // a, b, a's win%, games

function fixture(pairs: Pair[], mirrors: string[] = []): ArmiesStatsPayload {
  const map: ArmiesStatsPayload["ArmiesStatsMap"] = {};
  const ensure = (n: string) => (map[n] ??= { StatsVsOtherArmiesMap: {} });
  for (const [a, b, pct, games] of pairs) {
    ensure(a).StatsVsOtherArmiesMap[b] = { armyGamesCount: games, armyWinPercentage: pct };
    ensure(b).StatsVsOtherArmiesMap[a] = {
      armyGamesCount: games,
      armyWinPercentage: Math.round((100 - pct) * 10) / 10,
    };
  }
  for (const m of mirrors) {
    ensure(m).StatsVsOtherArmiesMap[m] = { armyGamesCount: 40, armyWinPercentage: 50 };
  }
  return { ArmiesStatsMap: map };
}

describe("buildCloseMatches", () => {
  it("returns one row per symmetric pair and excludes mirrors", () => {
    const rows = buildCloseMatches(
      fixture([["Outpost", "Borgo", 55, 100]], ["Outpost", "Borgo"]),
      { minGames: 0 },
    );
    expect(rows).toHaveLength(1);
    expect(rows[0].favoured).toBe("Outpost");
    expect(rows[0].other).toBe("Borgo");
  });

  it("orders closest to 50 first", () => {
    const rows = buildCloseMatches(
      fixture([
        ["Outpost", "Borgo", 52, 100],
        ["Outpost", "Moloch", 49.8, 100],
        ["Outpost", "Hegemony", 50, 100],
      ]),
      { minGames: 0 },
    );
    expect(rows.map((r) => r.deviation)).toEqual([0, 0.2, 2]);
  });

  it("breaks deviation ties by games descending", () => {
    const rows = buildCloseMatches(
      fixture([
        ["Outpost", "Borgo", 51, 30],
        ["Outpost", "Moloch", 51, 90],
      ]),
      { minGames: 0 },
    );
    expect(rows.map((r) => r.other)).toEqual(["Moloch", "Borgo"]);
  });

  it("caps at 100 rows, fewer when fewer exist", () => {
    const names = Array.from({ length: 20 }, (_, i) => `A${i}`);
    const pairs: Pair[] = [];
    for (let i = 0; i < names.length; i++)
      for (let j = i + 1; j < names.length; j++) pairs.push([names[i], names[j], 50, 50]);
    expect(pairs.length).toBe(190);
    expect(buildCloseMatches(fixture(pairs), { minGames: 0 })).toHaveLength(100);
    expect(buildCloseMatches(fixture(pairs.slice(0, 5)), { minGames: 0 })).toHaveLength(5);
  });

  it("filters by minGames", () => {
    const d = fixture([
      ["Beasts", "Purifiers", 50, 14],
      ["Outpost", "Borgo", 55, 100],
    ]);
    expect(buildCloseMatches(d, { minGames: 20 })).toHaveLength(1);
    expect(buildCloseMatches(d, { minGames: 0 })).toHaveLength(2);
  });

  it("puts the favoured army first with 100 - winPct", () => {
    const [row] = buildCloseMatches(fixture([["Outpost", "Borgo", 49.8, 100]]), { minGames: 0 });
    expect(row.favoured).toBe("Borgo");
    expect(row.other).toBe("Outpost");
    expect(row.winPct).toBe(50.2);
    expect(row.deviation).toBe(0.2);
  });

  it("works on the real data", () => {
    const data = JSON.parse(rawStats) as ArmiesStatsPayload;
    const rows = buildCloseMatches(data, { minGames: 0 });
    expect(rows).toHaveLength(100);
    const keys = new Set(rows.map((r) => [r.favoured, r.other].sort().join("|")));
    expect(keys.size).toBe(100);
    for (let i = 1; i < rows.length; i++)
      expect(rows[i].deviation).toBeGreaterThanOrEqual(rows[i - 1].deviation);
  });
});
