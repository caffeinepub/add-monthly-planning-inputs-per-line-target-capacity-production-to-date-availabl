import { DowntimeRecord } from '@/backend';

export interface ReasonBreakdown {
  reason: string;
  count: number;
  totalDuration: number;
  percentage: number;
}

export interface DowntimeAnalysis {
  totalRecords: number;
  totalDurationSeconds: number;
  averageDurationSeconds: number;
  byReason: ReasonBreakdown[];
}

export function computeDowntimeAnalysis(records: DowntimeRecord[]): DowntimeAnalysis {
  if (records.length === 0) {
    return {
      totalRecords: 0,
      totalDurationSeconds: 0,
      averageDurationSeconds: 0,
      byReason: [],
    };
  }

  // Compute totals
  const totalDurationSeconds = records.reduce((sum, record) => sum + record.durationInSeconds, 0);
  const averageDurationSeconds = Math.round(totalDurationSeconds / records.length);

  // Group by reason
  const reasonMap = new Map<string, { count: number; totalDuration: number }>();
  for (const record of records) {
    const existing = reasonMap.get(record.reason);
    if (existing) {
      existing.count += 1;
      existing.totalDuration += record.durationInSeconds;
    } else {
      reasonMap.set(record.reason, {
        count: 1,
        totalDuration: record.durationInSeconds,
      });
    }
  }

  // Convert to array and compute percentages
  const byReason: ReasonBreakdown[] = Array.from(reasonMap.entries())
    .map(([reason, data]) => ({
      reason,
      count: data.count,
      totalDuration: data.totalDuration,
      percentage: Math.round((data.totalDuration / totalDurationSeconds) * 100),
    }))
    .sort((a, b) => b.totalDuration - a.totalDuration); // Sort by total duration descending

  return {
    totalRecords: records.length,
    totalDurationSeconds,
    averageDurationSeconds,
    byReason,
  };
}
