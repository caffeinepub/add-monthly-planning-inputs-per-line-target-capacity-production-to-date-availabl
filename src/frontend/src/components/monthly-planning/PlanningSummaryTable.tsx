import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import type { MonthlyPlanningInput, ShiftwiseProductionEntry } from '@/backend';
import { computeRuntimeMinutes, aggregateRuntimeByShift } from '@/lib/runtimeMinutes';

interface LineSummaryData {
  lineId: string;
  lineName: string;
  data: MonthlyPlanningInput | null;
}

interface PlanningSummaryTableProps {
  data: LineSummaryData[];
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

const computeEntryRuntime = (entry: ShiftwiseProductionEntry): number | null => {
  const inTime = {
    days: entry.inTime?.days?.toString() || '0',
    hours: entry.inTime?.hours?.toString() || '0',
    minutes: entry.inTime?.minutes?.toString() || '0',
    seconds: entry.inTime?.seconds?.toString() || '0',
  };
  const outTime = {
    days: entry.outTime?.days?.toString() || '0',
    hours: entry.outTime?.hours?.toString() || '0',
    minutes: entry.outTime?.minutes?.toString() || '0',
    seconds: entry.outTime?.seconds?.toString() || '0',
  };
  return computeRuntimeMinutes(inTime, outTime);
};

export default function PlanningSummaryTable({ data }: PlanningSummaryTableProps) {
  const formatValue = (value: bigint | undefined | null): string => {
    if (value === undefined || value === null) return 'Not set';
    return value.toString();
  };

  const computeTotalProduced = (entries: any[]): number => {
    if (!entries || entries.length === 0) return 0;
    return entries.reduce((sum, entry) => sum + Number(entry.producedQuantityMT), 0);
  };

  const computeTotalRuntimeMinutes = (entries: ShiftwiseProductionEntry[]): number => {
    if (!entries || entries.length === 0) return 0;
    return entries.reduce((sum, entry) => {
      const runtime = computeEntryRuntime(entry);
      return sum + (runtime !== null ? runtime : 0);
    }, 0);
  };

  const computeShiftRuntimeTotals = (entries: ShiftwiseProductionEntry[]) => {
    if (!entries || entries.length === 0) return { A: 0, B: 0, C: 0 };
    
    const mappedEntries = entries.map((entry) => ({
      shift: entry.shift,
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
    }));

    return aggregateRuntimeByShift(mappedEntries);
  };

  return (
    <Card>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="w-[200px]">Production Line</TableHead>
                <TableHead className="text-right">Monthly Target (MT)</TableHead>
                <TableHead className="text-right">Line Capacity (MT)</TableHead>
                <TableHead className="text-right">Total Produced (MT)</TableHead>
                <TableHead className="text-right">Runtime (min)</TableHead>
                <TableHead className="text-right">Available Days</TableHead>
                <TableHead className="w-[100px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((line) => {
                const totalProduced = line.data ? computeTotalProduced(line.data.shiftwiseEntries) : 0;
                const totalRuntime = line.data ? computeTotalRuntimeMinutes(line.data.shiftwiseEntries) : 0;
                const shiftTotals = line.data ? computeShiftRuntimeTotals(line.data.shiftwiseEntries) : { A: 0, B: 0, C: 0 };

                return (
                  <TableRow key={line.lineId}>
                    <TableCell className="font-medium">{line.lineName}</TableCell>
                    <TableCell className="text-right">{formatValue(line.data?.monthlyTarget)}</TableCell>
                    <TableCell className="text-right">{formatValue(line.data?.lineCapacity)}</TableCell>
                    <TableCell className="text-right font-semibold">{totalProduced}</TableCell>
                    <TableCell className="text-right font-semibold">{totalRuntime}</TableCell>
                    <TableCell className="text-right">{formatValue(line.data?.availableDaysInMonth)}</TableCell>
                    <TableCell>
                      {line.data && line.data.shiftwiseEntries.length > 0 && (
                        <Accordion type="single" collapsible className="w-full">
                          <AccordionItem value="entries" className="border-none">
                            <AccordionTrigger className="py-2 hover:no-underline">
                              <Badge variant="outline" className="text-xs">
                                {line.data.shiftwiseEntries.length} entries
                              </Badge>
                            </AccordionTrigger>
                            <AccordionContent>
                              <div className="space-y-4 pt-2">
                                {/* Shift runtime breakdown */}
                                <div className="bg-muted/30 rounded-md p-3">
                                  <div className="text-xs font-semibold text-muted-foreground mb-2">
                                    Runtime by Shift (minutes)
                                  </div>
                                  <div className="flex gap-3">
                                    <Badge variant="outline" className="text-xs">
                                      Shift A: {shiftTotals.A} min
                                    </Badge>
                                    <Badge variant="outline" className="text-xs">
                                      Shift B: {shiftTotals.B} min
                                    </Badge>
                                    <Badge variant="outline" className="text-xs">
                                      Shift C: {shiftTotals.C} min
                                    </Badge>
                                  </div>
                                </div>

                                {/* Entries table */}
                                <Table>
                                  <TableHeader>
                                    <TableRow className="bg-muted/30">
                                      <TableHead className="text-xs">Date</TableHead>
                                      <TableHead className="text-xs">Shift</TableHead>
                                      <TableHead className="text-xs">Operator</TableHead>
                                      <TableHead className="text-xs text-right">Produced (MT)</TableHead>
                                      <TableHead className="text-xs text-right">Runtime (min)</TableHead>
                                    </TableRow>
                                  </TableHeader>
                                  <TableBody>
                                    {line.data.shiftwiseEntries.map((entry, idx) => {
                                      const runtime = computeEntryRuntime(entry);
                                      return (
                                        <TableRow key={idx}>
                                          <TableCell className="text-xs">{formatDate(entry.productionDate)}</TableCell>
                                          <TableCell className="text-xs">{getShiftDisplay(entry.shift)}</TableCell>
                                          <TableCell className="text-xs">{entry.operatorName}</TableCell>
                                          <TableCell className="text-xs text-right">
                                            {entry.producedQuantityMT.toString()}
                                          </TableCell>
                                          <TableCell className="text-xs text-right">
                                            {runtime !== null ? runtime : (
                                              <Badge variant="destructive" className="text-[10px] px-1 py-0">
                                                Invalid
                                              </Badge>
                                            )}
                                          </TableCell>
                                        </TableRow>
                                      );
                                    })}
                                  </TableBody>
                                </Table>
                              </div>
                            </AccordionContent>
                          </AccordionItem>
                        </Accordion>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
