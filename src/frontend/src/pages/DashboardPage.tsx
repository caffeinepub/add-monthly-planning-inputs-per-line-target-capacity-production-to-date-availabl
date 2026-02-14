import { useState, useEffect } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import MonthlyPlanningLayout from '@/components/monthly-planning/MonthlyPlanningLayout';
import DashboardKpiStrip from '@/components/monthly-planning/DashboardKpiStrip';
import DashboardLineCard from '@/components/monthly-planning/DashboardLineCard';
import DashboardVisualizationsSection from '@/components/monthly-planning/DashboardVisualizationsSection';
import DashboardCustomizationDialog from '@/components/monthly-planning/DashboardCustomizationDialog';
import { useMonthlyPlanning } from '@/hooks/useMonthlyPlanning';
import { useProductionLines } from '@/hooks/useProductionLines';
import { useDashboardCustomization } from '@/hooks/useDashboardCustomization';
import { formatMonthYear } from '@/lib/monthYear';
import { computeOverallKpis } from '@/lib/dashboardKpis';
import { filterLinesBySelection } from '@/lib/dashboardCustomization';
import type { MonthlyPlanningInput } from '@/backend';

interface LineData {
  lineId: string;
  lineName: string;
  data: MonthlyPlanningInput | null;
}

export default function DashboardPage() {
  const currentDate = new Date();
  const [selectedMonth, setSelectedMonth] = useState(
    `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`
  );

  const { loadPlanningData } = useMonthlyPlanning();
  const { lines, isLoading: isLoadingLines, error: linesError } = useProductionLines();
  const { customization, updateSelectedLines, updateVisibility, resetToDefaults } =
    useDashboardCustomization();

  const [lineData, setLineData] = useState<LineData[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const loadAllData = async () => {
      if (isLoadingLines) return;

      setIsLoading(true);
      const data: LineData[] = [];

      for (const line of lines) {
        try {
          const planningData = await loadPlanningData(line.id, selectedMonth);
          data.push({
            lineId: line.id,
            lineName: line.name,
            data: planningData,
          });
        } catch {
          data.push({
            lineId: line.id,
            lineName: line.name,
            data: null,
          });
        }
      }

      setLineData(data);
      setIsLoading(false);
    };

    loadAllData();
  }, [selectedMonth, lines, isLoadingLines]);

  const handleMonthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedMonth(e.target.value);
  };

  // Apply line filtering based on customization
  const filteredLineData = filterLinesBySelection(lineData, customization.selectedLines);
  const overallKpis = computeOverallKpis(filteredLineData.map((ld) => ld.data));

  // Check if all visualizations are hidden
  const allVisualizationsHidden =
    !customization.visibility.overallProgress && !customization.visibility.productionComparison;

  return (
    <MonthlyPlanningLayout
      title="Production Dashboard"
      description="Overview of monthly targets, production progress, and key performance indicators"
    >
      {linesError && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{linesError}</AlertDescription>
        </Alert>
      )}

      <div className="mb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="flex-1">
          <label htmlFor="month-selector" className="block text-sm font-medium text-foreground mb-2">
            Select Month
          </label>
          <input
            id="month-selector"
            type="month"
            value={selectedMonth}
            onChange={handleMonthChange}
            className="px-4 py-2 border border-input rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <p className="text-sm text-muted-foreground mt-1">
            Viewing data for: {formatMonthYear(selectedMonth)}
          </p>
        </div>

        <DashboardCustomizationDialog
          customization={customization}
          availableLines={lines.map((line) => ({ id: line.id, name: line.name }))}
          onUpdateSelectedLines={updateSelectedLines}
          onUpdateVisibility={updateVisibility}
          onResetToDefaults={resetToDefaults}
        />
      </div>

      {isLoading || isLoadingLines ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="space-y-8">
          {customization.visibility.kpiStrip && <DashboardKpiStrip kpis={overallKpis} />}

          {!allVisualizationsHidden && (
            <DashboardVisualizationsSection
              selectedMonth={selectedMonth}
              lineData={filteredLineData}
              overallKpis={overallKpis}
              showOverallProgress={customization.visibility.overallProgress}
              showProductionComparison={customization.visibility.productionComparison}
            />
          )}

          <div>
            <h2 className="text-xl font-semibold text-foreground mb-4">Production Lines</h2>
            {filteredLineData.length === 0 ? (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  No production lines selected. Use the Customize button to select lines to display.
                </AlertDescription>
              </Alert>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredLineData.map((line) => (
                  <DashboardLineCard
                    key={line.lineId}
                    lineId={line.lineId}
                    lineName={line.lineName}
                    data={line.data}
                    showMetadata={customization.visibility.lineCardMetadata}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </MonthlyPlanningLayout>
  );
}
