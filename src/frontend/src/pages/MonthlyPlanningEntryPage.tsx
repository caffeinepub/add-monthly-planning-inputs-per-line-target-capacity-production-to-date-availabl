import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Save, CheckCircle2, AlertCircle } from 'lucide-react';
import MonthlyPlanningLayout from '@/components/monthly-planning/MonthlyPlanningLayout';
import LinePlanningFormRow from '@/components/monthly-planning/LinePlanningFormRow';
import { ShiftwiseEntry } from '@/components/monthly-planning/ShiftwiseProductionEntriesEditor';
import { useMonthlyPlanning } from '@/hooks/useMonthlyPlanning';
import { useProductionLines } from '@/hooks/useProductionLines';
import { useActor } from '@/hooks/useActor';
import { useInternetIdentity } from '@/hooks/useInternetIdentity';
import { formatMonthYear } from '@/lib/monthYear';
import { Shift, Duration } from '@/backend';
import { isValidRuntime } from '@/lib/runtimeMinutes';

interface LineFormData {
  monthlyTarget: string;
  lineCapacity: string;
  availableDaysInMonth: string;
  shiftwiseEntries: ShiftwiseEntry[];
}

export default function MonthlyPlanningEntryPage() {
  const currentDate = new Date();
  const [selectedMonth, setSelectedMonth] = useState(
    `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`
  );

  const { loadPlanningData, savePlanningDataWithFrozenFields, isSaving, saveSuccess, saveError } =
    useMonthlyPlanning();
  const { lines, isLoading: isLoadingLines, error: linesError } = useProductionLines();
  const { actor } = useActor();
  const { identity } = useInternetIdentity();

  const [formData, setFormData] = useState<Record<string, LineFormData>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isCheckingAdmin, setIsCheckingAdmin] = useState(true);

  // Check admin status
  useEffect(() => {
    const checkAdmin = async () => {
      if (!actor || !identity) {
        setIsAdmin(false);
        setIsCheckingAdmin(false);
        return;
      }

      try {
        const adminStatus = await actor.isCallerAdmin();
        setIsAdmin(adminStatus);
      } catch (error) {
        console.error('Failed to check admin status:', error);
        setIsAdmin(false);
      } finally {
        setIsCheckingAdmin(false);
      }
    };

    checkAdmin();
  }, [actor, identity]);

  // Initialize form data when lines change
  useEffect(() => {
    const initial: Record<string, LineFormData> = {};
    lines.forEach((line) => {
      if (!formData[line.id]) {
        initial[line.id] = {
          monthlyTarget: '',
          lineCapacity: '',
          availableDaysInMonth: '',
          shiftwiseEntries: [],
        };
      }
    });
    if (Object.keys(initial).length > 0) {
      setFormData((prev) => ({ ...prev, ...initial }));
    }
  }, [lines]);

  const handleMonthChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const newMonth = e.target.value;
    setSelectedMonth(newMonth);
    setErrors({});

    // Load data for the new month
    setIsLoading(true);
    const newFormData: Record<string, LineFormData> = {};

    for (const line of lines) {
      try {
        const data = await loadPlanningData(line.id, newMonth);
        if (data) {
          newFormData[line.id] = {
            monthlyTarget: data.monthlyTarget.toString(),
            lineCapacity: data.lineCapacity.toString(),
            availableDaysInMonth: data.availableDaysInMonth.toString(),
            shiftwiseEntries: data.shiftwiseEntries.map((entry) => ({
              productionDate: entry.productionDate,
              shift: entry.shift,
              operatorName: entry.operatorName,
              producedQuantityMT: entry.producedQuantityMT.toString(),
              inTime: {
                days: entry.inTime?.days?.toString() || '0',
                hours: entry.inTime?.hours?.toString() || '0',
                minutes: entry.inTime?.minutes?.toString() || '0',
                seconds: entry.inTime?.seconds?.toString() || '0',
              },
              outTime: {
                days: entry.outTime?.days?.toString() || '0',
                hours: entry.outTime?.hours?.toString() || '0',
                minutes: entry.outTime?.minutes?.toString() || '0',
                seconds: entry.outTime?.seconds?.toString() || '0',
              },
            })),
          };
        } else {
          newFormData[line.id] = {
            monthlyTarget: '',
            lineCapacity: '',
            availableDaysInMonth: '',
            shiftwiseEntries: [],
          };
        }
      } catch {
        newFormData[line.id] = {
          monthlyTarget: '',
          lineCapacity: '',
          availableDaysInMonth: '',
          shiftwiseEntries: [],
        };
      }
    }

    setFormData(newFormData);
    setIsLoading(false);
  };

  const handleLineDataChange = (
    lineId: string,
    field: keyof LineFormData,
    value: string | ShiftwiseEntry[]
  ) => {
    setFormData((prev) => ({
      ...prev,
      [lineId]: {
        ...prev[lineId],
        [field]: value,
      },
    }));

    // Clear error for this line when user starts typing
    if (errors[lineId]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[lineId];
        return newErrors;
      });
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    let isValid = true;

    lines.forEach((line) => {
      const data = formData[line.id];

      if (!data) {
        newErrors[line.id] = 'All fields are required';
        isValid = false;
        return;
      }

      // Validate numeric values
      if (!data.monthlyTarget || !data.lineCapacity || !data.availableDaysInMonth) {
        newErrors[line.id] = 'Monthly Target, Line Capacity, and Available Days are required';
        isValid = false;
        return;
      }

      const monthlyTarget = Number(data.monthlyTarget);
      const lineCapacity = Number(data.lineCapacity);
      const availableDays = Number(data.availableDaysInMonth);

      if (isNaN(monthlyTarget) || monthlyTarget < 0) {
        newErrors[line.id] = 'Monthly Target must be a non-negative number';
        isValid = false;
      } else if (isNaN(lineCapacity) || lineCapacity < 0) {
        newErrors[line.id] = 'Line Capacity must be a non-negative number';
        isValid = false;
      } else if (isNaN(availableDays) || availableDays < 0) {
        newErrors[line.id] = 'Available Days must be a non-negative number';
        isValid = false;
      }

      // Validate shiftwise entries
      data.shiftwiseEntries.forEach((entry, index) => {
        if (!entry.productionDate) {
          newErrors[line.id] = `Entry ${index + 1}: Production Date is required`;
          isValid = false;
        } else if (!entry.operatorName || entry.operatorName.trim() === '') {
          newErrors[line.id] = `Entry ${index + 1}: Operator Name is required`;
          isValid = false;
        } else if (!entry.producedQuantityMT || isNaN(Number(entry.producedQuantityMT))) {
          newErrors[line.id] = `Entry ${index + 1}: Produced quantity must be a valid number`;
          isValid = false;
        } else if (Number(entry.producedQuantityMT) < 0) {
          newErrors[line.id] = `Entry ${index + 1}: Produced quantity must be non-negative`;
          isValid = false;
        } else if (!isValidRuntime(entry.inTime, entry.outTime)) {
          newErrors[line.id] = `Entry ${index + 1}: Out Time must not be earlier than In Time`;
          isValid = false;
        }
      });
    });

    setErrors(newErrors);
    return isValid;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }

    const savePromises = lines.map((line) => {
      const data = formData[line.id];
      return savePlanningDataWithFrozenFields(
        line.id,
        selectedMonth,
        {
          monthlyTarget: BigInt(data.monthlyTarget),
          lineCapacity: BigInt(data.lineCapacity),
          availableDaysInMonth: BigInt(data.availableDaysInMonth),
          shiftwiseEntries: data.shiftwiseEntries.map((entry) => ({
            productionDate: entry.productionDate,
            shift: entry.shift,
            operatorName: entry.operatorName,
            producedQuantityMT: BigInt(entry.producedQuantityMT),
            inTime: {
              days: BigInt(entry.inTime.days || '0'),
              hours: BigInt(entry.inTime.hours || '0'),
              minutes: BigInt(entry.inTime.minutes || '0'),
              seconds: BigInt(entry.inTime.seconds || '0'),
            },
            outTime: {
              days: BigInt(entry.outTime.days || '0'),
              hours: BigInt(entry.outTime.hours || '0'),
              minutes: BigInt(entry.outTime.minutes || '0'),
              seconds: BigInt(entry.outTime.seconds || '0'),
            },
          })),
        },
        isAdmin
      );
    });

    await Promise.all(savePromises);
  };

  return (
    <MonthlyPlanningLayout
      title="Monthly Planning Entry"
      description="Enter monthly targets and shiftwise production data for all production lines"
    >
      {linesError && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{linesError}</AlertDescription>
        </Alert>
      )}

      {saveError && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{saveError}</AlertDescription>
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
          Viewing data for: {formatMonthYear(selectedMonth)}
        </p>
      </div>

      {!isAdmin && !isCheckingAdmin && (
        <Alert className="mb-6 border-amber-500 bg-amber-500/10">
          <AlertCircle className="h-4 w-4 text-amber-600" />
          <AlertDescription className="text-amber-600">
            Monthly Target and Available Days fields are locked. Only admins can edit these fields.
          </AlertDescription>
        </Alert>
      )}

      {saveSuccess && (
        <Alert className="mb-6 border-chart-2 bg-chart-2/10">
          <CheckCircle2 className="h-4 w-4 text-chart-2" />
          <AlertDescription className="text-chart-2">
            Planning data saved successfully for all lines!
          </AlertDescription>
        </Alert>
      )}

      {isLoading || isLoadingLines || isCheckingAdmin ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="space-y-4">
          {lines.map((line) => (
            <LinePlanningFormRow
              key={line.id}
              lineId={line.id}
              lineName={line.name}
              data={
                formData[line.id] || {
                  monthlyTarget: '',
                  lineCapacity: '',
                  availableDaysInMonth: '',
                  shiftwiseEntries: [],
                }
              }
              error={errors[line.id]}
              isAdmin={isAdmin}
              onChange={handleLineDataChange}
            />
          ))}

          <div className="flex justify-end pt-4">
            <Button onClick={handleSave} disabled={isSaving} size="lg" className="min-w-[140px]">
              {isSaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save All
                </>
              )}
            </Button>
          </div>
        </div>
      )}
    </MonthlyPlanningLayout>
  );
}
