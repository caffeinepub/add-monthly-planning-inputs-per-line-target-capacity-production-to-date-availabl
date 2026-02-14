import { Alert, AlertDescription } from '@/components/ui/alert';
import { Info } from 'lucide-react';
import ProductionComparisonChart from './ProductionComparisonChart';
import OverallProgressVisualization from './OverallProgressVisualization';
import type { OverallKpis } from '@/lib/dashboardKpis';
import type { MonthlyPlanningInput } from '@/backend';

interface LineData {
  lineId: string;
  lineName: string;
  data: MonthlyPlanningInput | null;
}

interface DashboardVisualizationsSectionProps {
  selectedMonth: string;
  lineData: LineData[];
  overallKpis: OverallKpis;
  showOverallProgress: boolean;
  showProductionComparison: boolean;
}

export default function DashboardVisualizationsSection({
  selectedMonth,
  lineData,
  overallKpis,
  showOverallProgress,
  showProductionComparison,
}: DashboardVisualizationsSectionProps) {
  // If both charts are hidden, show empty state
  if (!showOverallProgress && !showProductionComparison) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold text-foreground mb-4">Visualizations</h2>
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              All visualization charts are currently hidden. Use the Customize button to enable charts.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  // Determine grid layout based on visible charts
  const gridClass =
    showOverallProgress && showProductionComparison
      ? 'grid grid-cols-1 lg:grid-cols-2 gap-6'
      : 'grid grid-cols-1 gap-6';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-4">Visualizations</h2>
        <div className={gridClass}>
          {showOverallProgress && <OverallProgressVisualization kpis={overallKpis} />}
          {showProductionComparison && <ProductionComparisonChart lineData={lineData} />}
        </div>
      </div>
    </div>
  );
}
