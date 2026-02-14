import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, Target, CheckCircle2, TrendingUp } from 'lucide-react';
import { formatNumber, formatPercent, type OverallKpis } from '@/lib/dashboardKpis';

interface OverallProgressVisualizationProps {
  kpis: OverallKpis;
}

export default function OverallProgressVisualization({ kpis }: OverallProgressVisualizationProps) {
  // Empty state when no target is set
  if (kpis.totalMonthlyTarget === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Overall Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <Alert variant="destructive" className="border-destructive/50 bg-destructive/5">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              No target set for this month. Please configure monthly targets in the Entry page.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  // Guard against NaN/Infinity
  const safeAchievementPercent = isFinite(kpis.overallAchievementPercent)
    ? Math.min(kpis.overallAchievementPercent, 100)
    : 0;

  const progressColorClass =
    kpis.overallAchievementPercent >= 100
      ? '[&>*]:bg-chart-2'
      : kpis.overallAchievementPercent >= 75
        ? '[&>*]:bg-chart-1'
        : '[&>*]:bg-destructive';

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <TrendingUp className="h-5 w-5" />
          Overall Progress
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Achievement</span>
            <span className="font-semibold">{formatPercent(kpis.overallAchievementPercent)}</span>
          </div>
          <Progress
            value={safeAchievementPercent}
            className={`h-3 ${progressColorClass}`}
          />
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
            <Target className="h-5 w-5 text-chart-1 mt-0.5" />
            <div>
              <p className="text-xs text-muted-foreground">Target (MT)</p>
              <p className="text-lg font-bold">{formatNumber(kpis.totalMonthlyTarget)}</p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
            <CheckCircle2 className="h-5 w-5 text-chart-2 mt-0.5" />
            <div>
              <p className="text-xs text-muted-foreground">Produced (MT)</p>
              <p className="text-lg font-bold">{formatNumber(kpis.totalProduced)}</p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
            <AlertCircle className="h-5 w-5 text-muted-foreground mt-0.5" />
            <div>
              <p className="text-xs text-muted-foreground">Remaining (MT)</p>
              <p className="text-lg font-bold">{formatNumber(kpis.totalRemaining)}</p>
            </div>
          </div>
        </div>

        {/* Status Message */}
        <div className="text-center text-sm text-muted-foreground">
          {kpis.overallAchievementPercent >= 100
            ? '🎉 Congratulations! Monthly target achieved!'
            : kpis.overallAchievementPercent >= 75
              ? '✓ On track to meet the monthly target'
              : '⚠ Below target - additional effort required'}
        </div>
      </CardContent>
    </Card>
  );
}
