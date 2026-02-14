import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Settings, RotateCcw } from 'lucide-react';
import type { DashboardCustomization } from '@/lib/dashboardCustomization';

interface DashboardCustomizationDialogProps {
  customization: DashboardCustomization;
  availableLines: Array<{ id: string; name: string }>;
  onUpdateSelectedLines: (selectedLines: string[] | 'all') => void;
  onUpdateVisibility: (key: keyof DashboardCustomization['visibility'], value: boolean) => void;
  onResetToDefaults: () => void;
}

export default function DashboardCustomizationDialog({
  customization,
  availableLines,
  onUpdateSelectedLines,
  onUpdateVisibility,
  onResetToDefaults,
}: DashboardCustomizationDialogProps) {
  const [open, setOpen] = useState(false);
  const [localSelectedLines, setLocalSelectedLines] = useState<string[] | 'all'>(
    customization.selectedLines
  );

  const isAllLinesSelected = localSelectedLines === 'all';
  const selectedLineIds = isAllLinesSelected ? [] : localSelectedLines;

  const handleAllLinesToggle = (checked: boolean) => {
    if (checked) {
      setLocalSelectedLines('all');
      onUpdateSelectedLines('all');
    } else {
      // When unchecking "All", select all lines individually
      const allLineIds = availableLines.map((line) => line.id);
      setLocalSelectedLines(allLineIds);
      onUpdateSelectedLines(allLineIds);
    }
  };

  const handleLineToggle = (lineId: string, checked: boolean) => {
    const currentLines = isAllLinesSelected ? availableLines.map((l) => l.id) : selectedLineIds;

    let newSelection: string[];
    if (checked) {
      newSelection = [...currentLines, lineId];
    } else {
      newSelection = currentLines.filter((id) => id !== lineId);
    }

    // If all lines are now selected, switch to 'all'
    if (newSelection.length === availableLines.length) {
      setLocalSelectedLines('all');
      onUpdateSelectedLines('all');
    } else {
      setLocalSelectedLines(newSelection);
      onUpdateSelectedLines(newSelection);
    }
  };

  const handleReset = () => {
    onResetToDefaults();
    setLocalSelectedLines('all');
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Settings className="h-4 w-4 mr-2" />
          Customize
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Dashboard Customization</DialogTitle>
          <DialogDescription>
            Customize which production lines and sections to display on the dashboard.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Production Lines Selection */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Production Lines</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="all-lines"
                  checked={isAllLinesSelected}
                  onCheckedChange={handleAllLinesToggle}
                />
                <Label
                  htmlFor="all-lines"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  All Lines
                </Label>
              </div>

              <Separator />

              <ScrollArea className="h-[180px] pr-4">
                <div className="space-y-2">
                  {availableLines.map((line) => {
                    const isChecked =
                      isAllLinesSelected || selectedLineIds.includes(line.id);
                    return (
                      <div key={line.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={`line-${line.id}`}
                          checked={isChecked}
                          disabled={isAllLinesSelected}
                          onCheckedChange={(checked) =>
                            handleLineToggle(line.id, checked as boolean)
                          }
                        />
                        <Label
                          htmlFor={`line-${line.id}`}
                          className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          {line.name}
                        </Label>
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>
            </div>
          </div>

          <Separator />

          {/* Visibility Toggles */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Visible Sections</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="kpi-strip" className="text-sm">
                  KPI Strip
                </Label>
                <Switch
                  id="kpi-strip"
                  checked={customization.visibility.kpiStrip}
                  onCheckedChange={(checked) => onUpdateVisibility('kpiStrip', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="overall-progress" className="text-sm">
                  Overall Progress Chart
                </Label>
                <Switch
                  id="overall-progress"
                  checked={customization.visibility.overallProgress}
                  onCheckedChange={(checked) => onUpdateVisibility('overallProgress', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="production-comparison" className="text-sm">
                  Production Comparison Chart
                </Label>
                <Switch
                  id="production-comparison"
                  checked={customization.visibility.productionComparison}
                  onCheckedChange={(checked) =>
                    onUpdateVisibility('productionComparison', checked)
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="line-metadata" className="text-sm">
                  Line Card Details (Date/Shift/Operator)
                </Label>
                <Switch
                  id="line-metadata"
                  checked={customization.visibility.lineCardMetadata}
                  onCheckedChange={(checked) => onUpdateVisibility('lineCardMetadata', checked)}
                />
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={handleReset} className="w-full sm:w-auto">
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset to Defaults
          </Button>
          <Button onClick={() => setOpen(false)} className="w-full sm:w-auto">
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
