export type Level = "none" | "bronze" | "silver" | "gold";

export type LevelConfig = {
  silver_min_spend: number;
  gold_min_spend: number;
  silver_bonus_percent: number;
  gold_bonus_percent: number;
};

export const DEFAULT_LEVELS: LevelConfig = {
  silver_min_spend: 5000,
  gold_min_spend: 20000,
  silver_bonus_percent: 10,
  gold_bonus_percent: 20,
};

/** Level based on the customer's lifetime spend with this client */
export function levelForSpend(totalSpent: number, cfg?: Partial<LevelConfig> | null): Level {
  const c = { ...DEFAULT_LEVELS, ...(cfg || {}) };
  if (totalSpent >= c.gold_min_spend) return "gold";
  if (totalSpent >= c.silver_min_spend) return "silver";
  if (totalSpent > 0) return "bronze";
  return "none";
}

/** Extra percentage of points earned on top of the base points */
export function levelBonusPercent(level: Level, cfg?: Partial<LevelConfig> | null): number {
  const c = { ...DEFAULT_LEVELS, ...(cfg || {}) };
  switch (level) {
    case "gold":
      return c.gold_bonus_percent || 0;
    case "silver":
      return c.silver_bonus_percent || 0;
    default:
      return 0;
  }
}

export const LEVEL_LABEL: Record<Level, string> = {
  none: "New",
  bronze: "Bronze",
  silver: "Silver",
  gold: "Gold",
};

export const LEVEL_COLORS: Record<Level, { bg: string; text: string; hex: string }> = {
  none: { bg: "bg-gray-100", text: "text-gray-500", hex: "#9CA3AF" },
  bronze: { bg: "bg-amber-50", text: "text-amber-700", hex: "#B45309" },
  silver: { bg: "bg-slate-100", text: "text-slate-600", hex: "#64748B" },
  gold: { bg: "bg-yellow-100", text: "text-yellow-700", hex: "#CA8A04" },
};

export function nextLevelInfo(
  totalSpent: number,
  level: Level,
  cfg?: Partial<LevelConfig> | null
): { target: string; needMore: number; next?: Level } | null {
  const c = { ...DEFAULT_LEVELS, ...(cfg || {}) };
  switch (level) {
    case "none":
    case "bronze":
      return { target: "Silver", needMore: Math.max(0, c.silver_min_spend - totalSpent), next: "silver" };
    case "silver":
      return { target: "Gold", needMore: Math.max(0, c.gold_min_spend - totalSpent), next: "gold" };
    default:
      return null;
  }
}
