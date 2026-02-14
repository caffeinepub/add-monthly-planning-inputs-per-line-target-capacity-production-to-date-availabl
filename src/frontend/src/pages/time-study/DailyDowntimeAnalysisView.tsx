import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Search, AlertCircle, BarChart2 } from 'lucide-react';
import { useDowntimeRecords } from '@/hooks/useDowntimeRecords';
import { getShiftLabel, SHIFT_OPTIONS } from '@/lib/timeStudyTime';
import { Shift } from '@/backend';
import { computeDowntimeAnalysis, type DowntimeAnalysis } from '@/lib/downtimeAnalysis';

export default function DailyDowntimeAnalysisView() {
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedShift, setSelectedShift] = useState<Shift | ''>('');
  const [analysis, setAnalysis] = useState<DowntimeAnalysis | null>(null);

  const { loadDowntimeRecords, isLoading, error } = useDowntimeRecords();

  const handleLoadAnalysis = async () => {
    if (!selectedDate || !selectedShift) return;

    const records = await loadDowntimeRecords(selectedDate, selectedShift as Shift);
    if (records) {
      const analysisResult = computeDowntimeAnalysis(records);
      setAnalysis(analysisResult);
    } else {
      setAnalysis(null);
    }
  };

  const canLoad = selectedDate && selectedShift;
  const hasRecords = analysis && analysis.totalRecords > 0;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Select Date and Shift
          </CardTitle>
          <CardDescription>Choose a production date and shift to analyze downtime records</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="analysis-date">Production Date</Label>
              <input
                id="analysis-date"
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-4 py-2 border border-input rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="analysis-shift">Shift</Label>
              <Select value={selectedShift} onValueChange={(value) => setSelectedShift(value as Shift)}>
                <SelectTrigger id="analysis-shift">
                  <SelectValue placeholder="Select shift" />
                </SelectTrigger>
                <SelectContent>
                  {SHIFT_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex justify-end">
            <Button onClick={handleLoadAnalysis} disabled={!canLoad || isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Loading...
                </>
              ) : (
                <>
                  <BarChart2 className="mr-2 h-4 w-4" />
                  Load Analysis
                </>
              )}
            </Button>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {analysis !== null && (
        <>
          {!hasRecords ? (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                No downtime records found for {selectedDate} - {getShiftLabel(selectedShift as Shift)}
              </AlertDescription>
            </Alert>
          ) : (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>Downtime Summary</CardTitle>
                  <CardDescription>
                    {selectedDate} - {getShiftLabel(selectedShift as Shift)}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 rounded-lg bg-muted">
                      <div className="text-sm text-muted-foreground mb-1">Total Records</div>
                      <div className="text-2xl font-bold">{analysis.totalRecords}</div>
                    </div>
                    <div className="p-4 rounded-lg bg-muted">
                      <div className="text-sm text-muted-foreground mb-1">Total Downtime</div>
                      <div className="text-2xl font-bold">{analysis.totalDurationSeconds} sec</div>
                    </div>
                    <div className="p-4 rounded-lg bg-muted">
                      <div className="text-sm text-muted-foreground mb-1">Average Downtime</div>
                      <div className="text-2xl font-bold">{analysis.averageDurationSeconds} sec</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Downtime by Reason</CardTitle>
                  <CardDescription>Breakdown of downtime duration by reason</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Reason</TableHead>
                          <TableHead className="text-right">Count</TableHead>
                          <TableHead className="text-right">Total Duration (sec)</TableHead>
                          <TableHead className="text-right">% of Total</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {analysis.byReason.map((item, idx) => (
                          <TableRow key={idx}>
                            <TableCell className="font-medium">{item.reason}</TableCell>
                            <TableCell className="text-right">{item.count}</TableCell>
                            <TableCell className="text-right">{item.totalDuration}</TableCell>
                            <TableCell className="text-right">{item.percentage}%</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </>
      )}
    </div>
  );
}
