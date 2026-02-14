import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2, Upload, CheckCircle2, AlertCircle, FileSpreadsheet, Info } from 'lucide-react';
import { parseTimeStudyExcel, type ParsedDowntimeRecord, type ValidationError } from '@/lib/timeStudyExcel';
import { useDowntimeRecords } from '@/hooks/useDowntimeRecords';
import { getShiftLabel } from '@/lib/timeStudyTime';
import CtlDowntimeReasonsReference from '@/components/time-study/CtlDowntimeReasonsReference';

export default function TimeStudyUploadView() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [parsedRecords, setParsedRecords] = useState<ParsedDowntimeRecord[]>([]);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [isParsing, setIsParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);

  const { saveDowntimeRecords, isSaving, saveSuccess, saveError } = useDowntimeRecords();

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsParsing(true);
    setParseError(null);
    setParsedRecords([]);
    setValidationErrors([]);

    try {
      const result = await parseTimeStudyExcel(file);
      setParsedRecords(result.records);
      setValidationErrors(result.errors);
    } catch (error) {
      setParseError(error instanceof Error ? error.message : 'Failed to parse Excel file');
    } finally {
      setIsParsing(false);
    }
  };

  const handleSave = async () => {
    if (parsedRecords.length === 0) return;
    await saveDowntimeRecords(parsedRecords);
  };

  const handleReset = () => {
    setParsedRecords([]);
    setValidationErrors([]);
    setParseError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const hasValidRecords = parsedRecords.length > 0;
  const hasErrors = validationErrors.length > 0;

  return (
    <div className="space-y-6">
      <CtlDowntimeReasonsReference />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5" />
            Upload Excel File
          </CardTitle>
          <CardDescription>
            Upload an Excel file (.xlsx or .xls) containing operator downtime records. Two formats are supported:
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert className="border-primary/20 bg-primary/5">
            <Info className="h-4 w-4" />
            <AlertDescription>
              <div className="space-y-3">
                <div>
                  <div className="font-semibold mb-1">Format 1: Simple Format</div>
                  <div className="text-sm">
                    Four columns: <strong>Date</strong> (YYYY-MM-DD), <strong>Shift</strong> (A/B/C),{' '}
                    <strong>Duration</strong> (seconds), <strong>Reason</strong> (text)
                  </div>
                </div>
                <div>
                  <div className="font-semibold mb-1">Format 2: CTL Format</div>
                  <div className="text-sm">
                    <strong>Date</strong> and <strong>Shift</strong> columns, plus multiple downtime reason columns
                    (e.g., Coil Load, Parts, Inspection, Threading, Crane busy, QA, etc.). Each reason column header
                    becomes the downtime reason name, and each non-empty/non-zero cell value is the duration in seconds.
                  </div>
                </div>
              </div>
            </AlertDescription>
          </Alert>

          <div className="space-y-2">
            <Label htmlFor="excel-file">Select Excel File</Label>
            <Input
              ref={fileInputRef}
              id="excel-file"
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileSelect}
              disabled={isParsing || isSaving}
            />
          </div>

          {isParsing && (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              <span className="ml-2 text-muted-foreground">Parsing Excel file...</span>
            </div>
          )}

          {parseError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="whitespace-pre-line">{parseError}</AlertDescription>
            </Alert>
          )}

          {saveSuccess && (
            <Alert className="border-chart-2 bg-chart-2/10">
              <CheckCircle2 className="h-4 w-4 text-chart-2" />
              <AlertDescription className="text-chart-2">
                Successfully saved {parsedRecords.length} downtime record(s)!
              </AlertDescription>
            </Alert>
          )}

          {saveError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{saveError}</AlertDescription>
            </Alert>
          )}

          {hasErrors && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <div className="font-semibold mb-2">Validation Errors:</div>
                <ScrollArea className="h-[200px] w-full">
                  <ul className="list-disc list-inside space-y-1">
                    {validationErrors.map((error, idx) => (
                      <li key={idx}>
                        Row {error.row}: {error.message}
                      </li>
                    ))}
                  </ul>
                </ScrollArea>
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {hasValidRecords && (
        <Card>
          <CardHeader>
            <CardTitle>Preview ({parsedRecords.length} records)</CardTitle>
            <CardDescription>Review the parsed data before saving</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[400px] w-full rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="sticky top-0 bg-background">Date</TableHead>
                    <TableHead className="sticky top-0 bg-background">Shift</TableHead>
                    <TableHead className="sticky top-0 bg-background">Duration (seconds)</TableHead>
                    <TableHead className="sticky top-0 bg-background">Reason</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {parsedRecords.map((record, idx) => (
                    <TableRow key={idx}>
                      <TableCell>{record.productionDate}</TableCell>
                      <TableCell>{getShiftLabel(record.shift)}</TableCell>
                      <TableCell>{record.durationInSeconds}</TableCell>
                      <TableCell className="max-w-md truncate">{record.reason}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>

            <div className="flex justify-end gap-3 mt-6">
              <Button variant="outline" onClick={handleReset} disabled={isSaving}>
                Reset
              </Button>
              <Button onClick={handleSave} disabled={isSaving || hasErrors}>
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Upload className="mr-2 h-4 w-4" />
                    Save Records
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
