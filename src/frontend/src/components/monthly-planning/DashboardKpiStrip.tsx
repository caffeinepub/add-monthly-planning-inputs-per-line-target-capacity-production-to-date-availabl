import { Card, CardContent } from '@/components/ui/card';
import { OverallKpis, formatNumber, formatPercent } from '@/lib/dashboardKpis';
import { TrendingUp, Target, Package, AlertCircle } from 'lucide-react';

interface DashboardKpiStripProps {
  kpis: OverallKpis;
}

export default function DashboardKpiStrip({ kpis }: DashboardKpiStripProps) {
  const getAchievementColor = (percent: number): string => {
    if (percent >= 90) return 'text-chart-2';
    if (percent >= 70) return 'text-chart-3';
    return 'text-chart-1';
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Monthly Target (MT)</p>
              <p className="text-2xl font-bold text-foreground mt-1">
                {formatNumber(kpis.totalMonthlyTarget)}
              </p>
            </div>
            <Target className="h-8 w-8 text-primary" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Produced (MT)</p>
              <p className="text-2xl font-bold text-foreground mt-1">
                {formatNumber(kpis.totalProduced)}
              </p>
            </div>
            <Package className="h-8 w-8 text-chart-2" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Overall Achievement</p>
              <p
                className={`text-2xl font-bold mt-1 ${getAchievementColor(
                  kpis.overallAchievementPercent
                )}`}
              >
                {formatPercent(kpis.overallAchievementPercent)}
              </p>
            </div>
            <TrendingUp className="h-8 w-8 text-chart-3" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Remaining (MT)</p>
              <p className="text-2xl font-bold text-foreground mt-1">
                {formatNumber(kpis.totalRemaining)}
              </p>
            </div>
            <AlertCircle className="h-8 w-8 text-chart-1" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
