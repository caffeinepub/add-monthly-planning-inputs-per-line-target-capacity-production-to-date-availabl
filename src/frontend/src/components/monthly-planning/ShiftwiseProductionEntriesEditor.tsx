import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Plus, Trash2, AlertCircle } from 'lucide-react';
import { Shift } from '@/backend';
import { computeRuntimeMinutes, aggregateRuntimeByShift, isValidRuntime } from '@/lib/runtimeMinutes';

export interface ShiftwiseEntry {
  productionDate: string;
  shift: Shift;
  operatorName: string;
  producedQuantityMT: string;
  inTime: {
    days: string;
    hours: string;
    minutes: string;
    seconds: string;
  };
  outTime: {
    days: string;
    hours: string;
    minutes: string;
    seconds: string;
  };
}

interface ShiftwiseProductionEntriesEditorProps {
  lineId: string;
  entries: ShiftwiseEntry[];
  onChange: (entries: ShiftwiseEntry[]) => void;
}

export default function ShiftwiseProductionEntriesEditor({
  lineId,
  entries,
  onChange,
}: ShiftwiseProductionEntriesEditorProps) {
  const handleAddEntry = () => {
    onChange([
      ...entries,
      {
        productionDate: '',
        shift: Shift.A,
        operatorName: '',
        producedQuantityMT: '',
        inTime: { days: '0', hours: '0', minutes: '0', seconds: '0' },
        outTime: { days: '0', hours: '0', minutes: '0', seconds: '0' },
      },
    ]);
  };

  const handleRemoveEntry = (index: number) => {
    onChange(entries.filter((_, i) => i !== index));
  };

  const handleEntryChange = (index: number, field: keyof ShiftwiseEntry, value: any) => {
    const updated = [...entries];
    updated[index] = { ...updated[index], [field]: value };
    onChange(updated);
  };

  const handleDurationChange = (
    index: number,
    timeType: 'inTime' | 'outTime',
    field: 'days' | 'hours' | 'minutes' | 'seconds',
    value: string
  ) => {
    const updated = [...entries];
    updated[index] = {
      ...updated[index],
      [timeType]: {
        ...updated[index][timeType],
        [field]: value,
      },
    };
    onChange(updated);
  };

  // Compute per-shift totals
  const shiftTotals = useMemo(() => {
    return aggregateRuntimeByShift(entries);
  }, [entries]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="text-base font-semibold">Shiftwise Production Entries</Label>
        <Button type="button" onClick={handleAddEntry} size="sm" variant="outline">
          <Plus className="h-4 w-4 mr-1" />
          Add Entry
        </Button>
      </div>

      {entries.length === 0 ? (
        <div className="text-sm text-muted-foreground py-4 text-center border border-dashed rounded-md">
          No production entries yet. Click "Add Entry" to start.
        </div>
      ) : (
        <>
          <div className="border rounded-md overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="w-[140px]">Date</TableHead>
                  <TableHead className="w-[140px]">Shift</TableHead>
                  <TableHead className="w-[140px]">Operator</TableHead>
                  <TableHead className="w-[100px]">Produced (MT)</TableHead>
                  <TableHead className="w-[200px]">In Time</TableHead>
                  <TableHead className="w-[200px]">Out Time</TableHead>
                  <TableHead className="w-[100px]">Runtime (min)</TableHead>
                  <TableHead className="w-[60px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {entries.map((entry, index) => {
                  const runtime = computeRuntimeMinutes(entry.inTime, entry.outTime);
                  const isInvalid = runtime === null;

                  return (
                    <TableRow key={`${lineId}-entry-${index}`} className={isInvalid ? 'bg-destructive/5' : ''}>
                      <TableCell>
                        <Input
                          type="date"
                          value={entry.productionDate}
                          onChange={(e) => handleEntryChange(index, 'productionDate', e.target.value)}
                          className="h-9"
                        />
                      </TableCell>
                      <TableCell>
                        <Select
                          value={entry.shift}
                          onValueChange={(value) => handleEntryChange(index, 'shift', value as Shift)}
                        >
                          <SelectTrigger className="h-9">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value={Shift.A}>A (06:30–15:00)</SelectItem>
                            <SelectItem value={Shift.B}>B (15:00–23:30)</SelectItem>
                            <SelectItem value={Shift.C}>C (23:30–06:30)</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>
                        <Input
                          type="text"
                          placeholder="Operator"
                          value={entry.operatorName}
                          onChange={(e) => handleEntryChange(index, 'operatorName', e.target.value)}
                          className="h-9"
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          min="0"
                          placeholder="0"
                          value={entry.producedQuantityMT}
                          onChange={(e) => handleEntryChange(index, 'producedQuantityMT', e.target.value)}
                          className="h-9"
                        />
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <div className="flex flex-col items-center">
                            <span className="text-[10px] font-medium text-muted-foreground mb-0.5">D</span>
                            <Input
                              type="number"
                              min="0"
                              value={entry.inTime.days}
                              onChange={(e) => handleDurationChange(index, 'inTime', 'days', e.target.value)}
                              className="h-8 w-12 text-xs p-1 text-center"
                            />
                          </div>
                          <div className="flex flex-col items-center">
                            <span className="text-[10px] font-medium text-muted-foreground mb-0.5">H</span>
                            <Input
                              type="number"
                              min="0"
                              value={entry.inTime.hours}
                              onChange={(e) => handleDurationChange(index, 'inTime', 'hours', e.target.value)}
                              className="h-8 w-12 text-xs p-1 text-center"
                            />
                          </div>
                          <div className="flex flex-col items-center">
                            <span className="text-[10px] font-medium text-muted-foreground mb-0.5">M</span>
                            <Input
                              type="number"
                              min="0"
                              value={entry.inTime.minutes}
                              onChange={(e) => handleDurationChange(index, 'inTime', 'minutes', e.target.value)}
                              className="h-8 w-12 text-xs p-1 text-center"
                            />
                          </div>
                          <div className="flex flex-col items-center">
                            <span className="text-[10px] font-medium text-muted-foreground mb-0.5">S</span>
                            <Input
                              type="number"
                              min="0"
                              value={entry.inTime.seconds}
                              onChange={(e) => handleDurationChange(index, 'inTime', 'seconds', e.target.value)}
                              className="h-8 w-12 text-xs p-1 text-center"
                            />
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <div className="flex flex-col items-center">
                            <span className="text-[10px] font-medium text-muted-foreground mb-0.5">D</span>
                            <Input
                              type="number"
                              min="0"
                              value={entry.outTime.days}
                              onChange={(e) => handleDurationChange(index, 'outTime', 'days', e.target.value)}
                              className="h-8 w-12 text-xs p-1 text-center"
                            />
                          </div>
                          <div className="flex flex-col items-center">
                            <span className="text-[10px] font-medium text-muted-foreground mb-0.5">H</span>
                            <Input
                              type="number"
                              min="0"
                              value={entry.outTime.hours}
                              onChange={(e) => handleDurationChange(index, 'outTime', 'hours', e.target.value)}
                              className="h-8 w-12 text-xs p-1 text-center"
                            />
                          </div>
                          <div className="flex flex-col items-center">
                            <span className="text-[10px] font-medium text-muted-foreground mb-0.5">M</span>
                            <Input
                              type="number"
                              min="0"
                              value={entry.outTime.minutes}
                              onChange={(e) => handleDurationChange(index, 'outTime', 'minutes', e.target.value)}
                              className="h-8 w-12 text-xs p-1 text-center"
                            />
                          </div>
                          <div className="flex flex-col items-center">
                            <span className="text-[10px] font-medium text-muted-foreground mb-0.5">S</span>
                            <Input
                              type="number"
                              min="0"
                              value={entry.outTime.seconds}
                              onChange={(e) => handleDurationChange(index, 'outTime', 'seconds', e.target.value)}
                              className="h-8 w-12 text-xs p-1 text-center"
                            />
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {isInvalid ? (
                          <Badge variant="destructive" className="text-xs">
                            Invalid
                          </Badge>
                        ) : (
                          <span className="text-sm font-medium">{runtime}</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveEntry(index)}
                          className="h-9 w-9 p-0"
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {/* Per-shift runtime totals */}
          <div className="flex gap-4 justify-end items-center px-2">
            <div className="text-sm font-medium text-muted-foreground">Shift Runtime Totals:</div>
            <Badge variant="outline" className="text-sm">
              A: {shiftTotals.A} min
            </Badge>
            <Badge variant="outline" className="text-sm">
              B: {shiftTotals.B} min
            </Badge>
            <Badge variant="outline" className="text-sm">
              C: {shiftTotals.C} min
            </Badge>
          </div>

          {/* Validation warning */}
          {entries.some((e) => !isValidRuntime(e.inTime, e.outTime)) && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                One or more entries have invalid runtime (Out Time is earlier than In Time). Please correct these
                entries before saving.
              </AlertDescription>
            </Alert>
          )}
        </>
      )}
    </div>
  );
}
