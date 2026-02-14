import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Copy, FileSpreadsheet, CheckCircle2, AlertCircle, Plus, X, Calendar } from 'lucide-react';
import { CTL_DOWNTIME_REASONS, generateReasonListText, generateSimpleFormatTemplate, generateDatewiseGridTSV } from '@/lib/ctlDowntimeReasons';

type CopyStatus = 'idle' | 'success' | 'error';

export default function CtlDowntimeReasonsReference() {
  const [copyListStatus, setCopyListStatus] = useState<CopyStatus>('idle');
  const [copyTemplateStatus, setCopyTemplateStatus] = useState<CopyStatus>('idle');
  const [copyGridStatus, setCopyGridStatus] = useState<CopyStatus>('idle');

  // Date-wise grid state
  const [selectedDates, setSelectedDates] = useState<string[]>([]);
  const [newDate, setNewDate] = useState<string>('');
  const [gridData, setGridData] = useState<Map<string, Map<string, number>>>(new Map());

  const handleCopyReasonList = async () => {
    try {
      const text = generateReasonListText();
      await navigator.clipboard.writeText(text);
      setCopyListStatus('success');
      setTimeout(() => setCopyListStatus('idle'), 3000);
    } catch (error) {
      setCopyListStatus('error');
      setTimeout(() => setCopyListStatus('idle'), 3000);
    }
  };

  const handleCopyTemplate = async () => {
    try {
      const text = generateSimpleFormatTemplate();
      await navigator.clipboard.writeText(text);
      setCopyTemplateStatus('success');
      setTimeout(() => setCopyTemplateStatus('idle'), 3000);
    } catch (error) {
      setCopyTemplateStatus('error');
      setTimeout(() => setCopyTemplateStatus('idle'), 3000);
    }
  };

  const handleAddDate = () => {
    if (!newDate) return;
    if (selectedDates.includes(newDate)) {
      return; // Date already added
    }
    setSelectedDates([...selectedDates, newDate]);
    setNewDate('');
  };

  const handleRemoveDate = (dateToRemove: string) => {
    setSelectedDates(selectedDates.filter(d => d !== dateToRemove));
    // Clean up grid data for removed date
    const newGridData = new Map(gridData);
    newGridData.delete(dateToRemove);
    setGridData(newGridData);
  };

  const handleDurationChange = (date: string, reason: string, value: string) => {
    const numValue = value === '' ? 0 : parseFloat(value);
    if (isNaN(numValue) || numValue < 0) return;

    const newGridData = new Map(gridData);
    if (!newGridData.has(date)) {
      newGridData.set(date, new Map());
    }
    newGridData.get(date)!.set(reason, numValue);
    setGridData(newGridData);
  };

  const getDuration = (date: string, reason: string): number => {
    return gridData.get(date)?.get(reason) || 0;
  };

  const handleCopyGridData = async () => {
    try {
      if (selectedDates.length === 0) {
        setCopyGridStatus('error');
        setTimeout(() => setCopyGridStatus('idle'), 3000);
        return;
      }
      const text = generateDatewiseGridTSV(selectedDates, gridData);
      await navigator.clipboard.writeText(text);
      setCopyGridStatus('success');
      setTimeout(() => setCopyGridStatus('idle'), 3000);
    } catch (error) {
      setCopyGridStatus('error');
      setTimeout(() => setCopyGridStatus('idle'), 3000);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileSpreadsheet className="h-5 w-5" />
          CTL Downtime Reasons (Reference)
        </CardTitle>
        <CardDescription>
          Standard CTL downtime reason names for easy copy-paste into your time study data
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Copy buttons for list and template */}
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" size="sm" onClick={handleCopyReasonList} disabled={copyListStatus !== 'idle'}>
            {copyListStatus === 'success' ? (
              <>
                <CheckCircle2 className="mr-2 h-4 w-4 text-chart-2" />
                Copied!
              </>
            ) : copyListStatus === 'error' ? (
              <>
                <AlertCircle className="mr-2 h-4 w-4 text-destructive" />
                Failed
              </>
            ) : (
              <>
                <Copy className="mr-2 h-4 w-4" />
                Copy Reason List
              </>
            )}
          </Button>
          <Button variant="outline" size="sm" onClick={handleCopyTemplate} disabled={copyTemplateStatus !== 'idle'}>
            {copyTemplateStatus === 'success' ? (
              <>
                <CheckCircle2 className="mr-2 h-4 w-4 text-chart-2" />
                Copied!
              </>
            ) : copyTemplateStatus === 'error' ? (
              <>
                <AlertCircle className="mr-2 h-4 w-4 text-destructive" />
                Failed
              </>
            ) : (
              <>
                <Copy className="mr-2 h-4 w-4" />
                Copy Simple-Format Template
              </>
            )}
          </Button>
        </div>

        {copyListStatus === 'success' && (
          <Alert className="border-chart-2 bg-chart-2/10">
            <CheckCircle2 className="h-4 w-4 text-chart-2" />
            <AlertDescription className="text-chart-2">
              Reason list copied to clipboard (one per line)
            </AlertDescription>
          </Alert>
        )}

        {copyTemplateStatus === 'success' && (
          <Alert className="border-chart-2 bg-chart-2/10">
            <CheckCircle2 className="h-4 w-4 text-chart-2" />
            <AlertDescription className="text-chart-2">
              Simple-Format template copied to clipboard (tab-separated, ready to paste into Excel)
            </AlertDescription>
          </Alert>
        )}

        {(copyListStatus === 'error' || copyTemplateStatus === 'error') && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>Failed to copy to clipboard. Please try again.</AlertDescription>
          </Alert>
        )}

        {/* Reasons reference table */}
        <ScrollArea className="h-[300px] w-full rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="sticky top-0 bg-background w-16">#</TableHead>
                <TableHead className="sticky top-0 bg-background">Reason Name</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {CTL_DOWNTIME_REASONS.map((reason, index) => (
                <TableRow key={index}>
                  <TableCell className="text-muted-foreground">{index + 1}</TableCell>
                  <TableCell className="font-mono text-sm">{reason}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>

        <div className="text-xs text-muted-foreground space-y-1">
          <p>
            <strong>Copy Reason List:</strong> Copies all reason names (one per line) for easy reference or manual
            entry.
          </p>
          <p>
            <strong>Copy Simple-Format Template:</strong> Copies a tab-separated template with header row
            (Date/Shift/Duration/Reason) and all CTL reasons prefilled in the Reason column. Paste directly into Excel
            and fill in Date, Shift, and Duration.
          </p>
        </div>

        {/* Date-wise entry grid section */}
        <div className="space-y-4 pt-4 border-t">
          <div>
            <h3 className="text-lg font-semibold mb-2">Date-wise Time Entry Grid</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Enter downtime durations (in seconds) for each reason across multiple production dates. Use the grid below to quickly fill in time entries, then copy as Simple Format TSV.
            </p>
          </div>

          {/* Add date control */}
          <div className="flex items-end gap-2">
            <div className="flex-1 max-w-xs">
              <label htmlFor="date-input" className="text-sm font-medium mb-1.5 block">
                Production Date
              </label>
              <Input
                id="date-input"
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleAddDate();
                  }
                }}
              />
            </div>
            <Button onClick={handleAddDate} disabled={!newDate} size="default">
              <Plus className="mr-2 h-4 w-4" />
              Add Date
            </Button>
          </div>

          {/* Date-wise grid */}
          {selectedDates.length > 0 && (
            <>
              <ScrollArea className="w-full rounded-md border">
                <div className="min-w-max">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="sticky left-0 bg-background z-10 w-16">#</TableHead>
                        <TableHead className="sticky left-16 bg-background z-10 min-w-[200px]">Reason</TableHead>
                        {selectedDates.map((date) => (
                          <TableHead key={date} className="bg-background min-w-[140px]">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                <span className="text-xs">{date}</span>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0"
                                onClick={() => handleRemoveDate(date)}
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            </div>
                          </TableHead>
                        ))}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {CTL_DOWNTIME_REASONS.map((reason, index) => (
                        <TableRow key={index}>
                          <TableCell className="sticky left-0 bg-background text-muted-foreground">
                            {index + 1}
                          </TableCell>
                          <TableCell className="sticky left-16 bg-background font-mono text-sm">
                            {reason}
                          </TableCell>
                          {selectedDates.map((date) => (
                            <TableCell key={`${date}-${reason}`}>
                              <Input
                                type="number"
                                min="0"
                                step="1"
                                value={getDuration(date, reason) || ''}
                                onChange={(e) => handleDurationChange(date, reason, e.target.value)}
                                placeholder="0"
                                className="w-full h-8 text-sm"
                              />
                            </TableCell>
                          ))}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </ScrollArea>

              {/* Copy grid data button */}
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCopyGridData}
                  disabled={copyGridStatus !== 'idle'}
                >
                  {copyGridStatus === 'success' ? (
                    <>
                      <CheckCircle2 className="mr-2 h-4 w-4 text-chart-2" />
                      Copied!
                    </>
                  ) : copyGridStatus === 'error' ? (
                    <>
                      <AlertCircle className="mr-2 h-4 w-4 text-destructive" />
                      Failed
                    </>
                  ) : (
                    <>
                      <Copy className="mr-2 h-4 w-4" />
                      Copy Date-wise Entries (Simple Format)
                    </>
                  )}
                </Button>
              </div>

              {copyGridStatus === 'success' && (
                <Alert className="border-chart-2 bg-chart-2/10">
                  <CheckCircle2 className="h-4 w-4 text-chart-2" />
                  <AlertDescription className="text-chart-2">
                    Date-wise entries copied to clipboard as Simple Format TSV (Date/Shift/Duration/Reason). Shift column is blank - fill it in as needed.
                  </AlertDescription>
                </Alert>
              )}

              {copyGridStatus === 'error' && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    {selectedDates.length === 0
                      ? 'Please add at least one date before copying.'
                      : 'Failed to copy to clipboard. Please try again.'}
                  </AlertDescription>
                </Alert>
              )}

              <div className="text-xs text-muted-foreground">
                <p>
                  <strong>Copy Date-wise Entries:</strong> Exports all non-zero duration entries as Simple Format TSV. Each row includes Date, Duration, and Reason. The Shift column is left blank for you to fill in later (A/B/C).
                </p>
              </div>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
