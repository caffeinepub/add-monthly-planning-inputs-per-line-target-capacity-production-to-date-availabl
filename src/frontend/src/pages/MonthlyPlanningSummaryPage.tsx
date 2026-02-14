import { useState, useEffect } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import MonthlyPlanningLayout from '@/components/monthly-planning/MonthlyPlanningLayout';
import PlanningSummaryTable from '@/components/monthly-planning/PlanningSummaryTable';
import { useMonthlyPlanning } from '@/hooks/useMonthlyPlanning';
import { useProductionLines } from '@/hooks/useProductionLines';
import { formatMonthYear } from '@/lib/monthYear';
import type { MonthlyPlanningInput } from '@/backend';

interface LineSummaryData {
  lineId: string;
  lineName: string;
  data: MonthlyPlanningInput | null;
}

export default function MonthlyPlanningSummaryPage() {
  const currentDate = new Date();
  const [selectedMonth, setSelectedMonth] = useState(
    `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`
  );

  const { loadPlanningData } = useMonthlyPlanning();
  const { lines, isLoading: isLoadingLines, error: linesError } = useProductionLines();

  const [summaryData, setSummaryData] = useState<LineSummaryData[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const loadSummary = async () => {
      setIsLoading(true);
      const data: LineSummaryData[] = [];

      for (const line of lines) {
        try {
          const planningData = await loadPlanningData(line.id, selectedMonth);
          data.push({
            lineId: line.id,
            lineName: line.name,
            data: planningData,
          });
        } catch (error) {
          console.error(`Failed to load data for ${line.name}:`, error);
          data.push({
            lineId: line.id,
            lineName: line.name,
            data: null,
          });
        }
      }

      setSummaryData(data);
      setIsLoading(false);
    };

    if (lines.length > 0) {
      loadSummary();
    }
  }, [selectedMonth, lines, loadPlanningData]);

  const handleMonthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedMonth(e.target.value);
  };

  return (
    <MonthlyPlanningLayout
      title="Monthly Planning Summary"
      description="View monthly targets, production data, and runtime minutes for all production lines"
    >
      {linesError && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{linesError}</AlertDescription>
        </Alert>
      )}

      <div className="mb-6">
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
          Viewing summary for: {formatMonthYear(selectedMonth)}
        </p>
      </div>

      {isLoading || isLoadingLines ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <PlanningSummaryTable data={summaryData} />
      )}
    </MonthlyPlanningLayout>
  );
}
