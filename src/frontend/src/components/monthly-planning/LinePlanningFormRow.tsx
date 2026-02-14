import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, Lock } from 'lucide-react';
import ShiftwiseProductionEntriesEditor, { ShiftwiseEntry } from './ShiftwiseProductionEntriesEditor';

interface LineFormData {
  monthlyTarget: string;
  lineCapacity: string;
  availableDaysInMonth: string;
  shiftwiseEntries: ShiftwiseEntry[];
}

interface LinePlanningFormRowProps {
  lineId: string;
  lineName: string;
  data: LineFormData;
  error?: string;
  isAdmin: boolean;
  onChange: (lineId: string, field: keyof LineFormData, value: string | ShiftwiseEntry[]) => void;
}

export default function LinePlanningFormRow({
  lineId,
  lineName,
  data,
  error,
  isAdmin,
  onChange,
}: LinePlanningFormRowProps) {
  return (
    <Card className={error ? 'border-destructive' : ''}>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold">{lineName}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor={`${lineId}-monthlyTarget`} className="flex items-center gap-2">
              Monthly Target (MT)
              {!isAdmin && <Lock className="h-3 w-3 text-muted-foreground" />}
            </Label>
            <Input
              id={`${lineId}-monthlyTarget`}
              type="number"
              min="0"
              placeholder="Enter monthly target"
              value={data.monthlyTarget}
              onChange={(e) => onChange(lineId, 'monthlyTarget', e.target.value)}
              disabled={!isAdmin}
              className={error ? 'border-destructive' : ''}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor={`${lineId}-lineCapacity`}>Line Capacity (MT)</Label>
            <Input
              id={`${lineId}-lineCapacity`}
              type="number"
              min="0"
              placeholder="Enter line capacity"
              value={data.lineCapacity}
              onChange={(e) => onChange(lineId, 'lineCapacity', e.target.value)}
              className={error ? 'border-destructive' : ''}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor={`${lineId}-availableDaysInMonth`} className="flex items-center gap-2">
              Available Days in Month
              {!isAdmin && <Lock className="h-3 w-3 text-muted-foreground" />}
            </Label>
            <Input
              id={`${lineId}-availableDaysInMonth`}
              type="number"
              min="0"
              placeholder="Enter available days"
              value={data.availableDaysInMonth}
              onChange={(e) => onChange(lineId, 'availableDaysInMonth', e.target.value)}
              disabled={!isAdmin}
              className={error ? 'border-destructive' : ''}
            />
          </div>
        </div>

        <ShiftwiseProductionEntriesEditor
          lineId={lineId}
          entries={data.shiftwiseEntries}
          onChange={(entries) => onChange(lineId, 'shiftwiseEntries', entries)}
        />

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
