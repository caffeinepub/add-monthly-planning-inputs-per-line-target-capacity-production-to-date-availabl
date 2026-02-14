import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Calendar, Users, Clock, TrendingUp, AlertTriangle } from 'lucide-react';
import type { MonthlyPlanningInput } from '@/backend';
import { computeLineKpis, formatNumber, formatPercent } from '@/lib/dashboardKpis';

interface DashboardLineCardProps {
  lineId: string;
  lineName: string;
  data: MonthlyPlanningInput | null;
  showMetadata?: boolean;
}

const getShiftDisplay = (shift: string): string => {
  switch (shift) {
    case 'A':
      return 'A (06:30–15:00)';
    case 'B':
      return 'B (15:00–23:30)';
    case 'C':
      return 'C (23:30–06:30)';
    default:
      return shift;
  }
};

const formatDate = (dateStr: string): string => {
  if (!dateStr) return '';
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  } catch {
    return dateStr;
  }
};

export default function DashboardLineCard({
  lineId,
  lineName,
  data,
  showMetadata = true,
}: DashboardLineCardProps) {
  const kpis = computeLineKpis(data);

  if (!kpis.hasData) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">{lineName}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <Badge variant="outline" className="text-muted-foreground">
              No data available
            </Badge>
          </div>
        </CardContent>
      </Card>
    );
  }

  const achievementColor =
    kpis.achievementPercent >= 90
      ? 'text-chart-2'
      : kpis.achievementPercent >= 70
        ? 'text-chart-3'
        : 'text-chart-1';

  // Get latest entry for metadata display
  const latestEntry =
    data?.shiftwiseEntries && data.shiftwiseEntries.length > 0
      ? data.shiftwiseEntries[data.shiftwiseEntries.length - 1]
      : null;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold">{lineName}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Target (MT)</span>
            <span className="font-semibold">{formatNumber(kpis.monthlyTarget)}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Produced (MT)</span>
            <span className="font-semibold">{formatNumber(kpis.produced)}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Remaining (MT)</span>
            <span className="font-semibold">{formatNumber(kpis.remaining)}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Balance Days</span>
            <span className="font-semibold">{kpis.balanceDays}</span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Achievement</span>
            <span className={`font-bold ${achievementColor}`}>
              {formatPercent(kpis.achievementPercent)}
            </span>
          </div>
          <Progress value={Math.min(kpis.achievementPercent, 100)} className="h-2">
            <div
              className={`h-full rounded-full transition-all ${
                kpis.achievementPercent >= 90
                  ? 'bg-chart-2'
                  : kpis.achievementPercent >= 70
                    ? 'bg-chart-3'
                    : 'bg-chart-1'
              }`}
              style={{ width: `${Math.min(kpis.achievementPercent, 100)}%` }}
            />
          </Progress>
        </div>

        <div className="pt-2 border-t">
          <div className="flex items-center gap-2 text-sm">
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">Required Rate:</span>
            {kpis.requiredRate !== null ? (
              <span className="font-semibold">{formatNumber(kpis.requiredRate)} MT/day</span>
            ) : (
              <span className="text-muted-foreground italic">
                {kpis.balanceDays === 0
                  ? 'Balance days not set'
                  : 'Target achieved or no remaining production'}
              </span>
            )}
          </div>
        </div>

        {showMetadata && latestEntry && (
          <div className="pt-2 border-t space-y-2">
            <p className="text-xs font-medium text-muted-foreground">Latest Entry:</p>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Calendar className="h-3 w-3" />
                <span>{formatDate(latestEntry.productionDate)}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                <span>{getShiftDisplay(latestEntry.shift)}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Users className="h-3 w-3" />
                <span>{latestEntry.operatorName}</span>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
