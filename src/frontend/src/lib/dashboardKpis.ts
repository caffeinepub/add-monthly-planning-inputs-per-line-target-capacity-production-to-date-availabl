import type { MonthlyPlanningInput } from '@/backend';

export interface OverallKpis {
  totalMonthlyTarget: number;
  totalProduced: number;
  overallAchievementPercent: number;
  totalRemaining: number;
  linesWithData: number;
  totalLines: number;
}

export interface LineKpis {
  monthlyTarget: number;
  produced: number;
  remaining: number;
  achievementPercent: number;
  balanceDays: number;
  requiredRate: number | null;
  hasData: boolean;
}

/**
 * Compute total produced from shiftwise entries
 */
function computeProducedFromEntries(data: MonthlyPlanningInput | null): number {
  if (!data || !data.shiftwiseEntries) return 0;
  return data.shiftwiseEntries.reduce(
    (sum, entry) => sum + Number(entry.producedQuantityMT),
    0
  );
}

/**
 * Compute overall KPIs from all line data
 */
export function computeOverallKpis(lineDataArray: (MonthlyPlanningInput | null)[]): OverallKpis {
  let totalMonthlyTarget = 0;
  let totalProduced = 0;
  let linesWithData = 0;

  lineDataArray.forEach((data) => {
    if (data) {
      totalMonthlyTarget += Number(data.monthlyTarget);
      totalProduced += computeProducedFromEntries(data);
      linesWithData++;
    }
  });

  const overallAchievementPercent =
    totalMonthlyTarget > 0 ? (totalProduced / totalMonthlyTarget) * 100 : 0;
  const totalRemaining = Math.max(0, totalMonthlyTarget - totalProduced);

  return {
    totalMonthlyTarget,
    totalProduced,
    overallAchievementPercent,
    totalRemaining,
    linesWithData,
    totalLines: lineDataArray.length,
  };
}

/**
 * Compute per-line KPIs
 */
export function computeLineKpis(data: MonthlyPlanningInput | null): LineKpis {
  if (!data) {
    return {
      monthlyTarget: 0,
      produced: 0,
      remaining: 0,
      achievementPercent: 0,
      balanceDays: 0,
      requiredRate: null,
      hasData: false,
    };
  }

  const monthlyTarget = Number(data.monthlyTarget);
  const produced = computeProducedFromEntries(data);
  const remaining = Math.max(0, monthlyTarget - produced);
  const achievementPercent = monthlyTarget > 0 ? (produced / monthlyTarget) * 100 : 0;
  const balanceDays = Number(data.availableDaysInMonth);

  let requiredRate: number | null = null;
  if (balanceDays > 0 && remaining > 0) {
    requiredRate = remaining / balanceDays;
  }

  return {
    monthlyTarget,
    produced,
    remaining,
    achievementPercent,
    balanceDays,
    requiredRate,
    hasData: true,
  };
}

/**
 * Format number with commas
 */
export function formatNumber(value: number): string {
  return value.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

/**
 * Format percentage
 */
export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}
