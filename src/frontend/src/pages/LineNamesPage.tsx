import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Save, CheckCircle2, AlertCircle, Settings2, ShieldAlert } from 'lucide-react';
import MonthlyPlanningLayout from '@/components/monthly-planning/MonthlyPlanningLayout';
import { useProductionLines } from '@/hooks/useProductionLines';
import { useInternetIdentity } from '@/hooks/useInternetIdentity';
import { useTabNavigation } from '@/contexts/TabNavigationContext';
import LoginButton from '@/components/auth/LoginButton';

export default function LineNamesPage() {
  const { identity } = useInternetIdentity();
  const { navigateToTab } = useTabNavigation();
  const { 
    lines, 
    isLoading, 
    error, 
    isAuthError,
    updateLineName, 
    isSaving, 
    saveSuccess, 
    saveError,
    isSaveAuthError 
  } = useProductionLines();
  
  const [editedNames, setEditedNames] = useState<Record<string, string>>({});
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [savingLineId, setSavingLineId] = useState<string | null>(null);

  const isAuthenticated = !!identity;

  const handleNameChange = (lineId: string, newName: string) => {
    setEditedNames((prev) => ({
      ...prev,
      [lineId]: newName,
    }));

    // Clear validation error when user starts typing
    if (validationErrors[lineId]) {
      setValidationErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[lineId];
        return newErrors;
      });
    }
  };

  const handleSave = async (lineId: string) => {
    const newName = editedNames[lineId];

    // Validate non-empty
    if (!newName || !newName.trim()) {
      setValidationErrors((prev) => ({
        ...prev,
        [lineId]: 'Line name cannot be empty',
      }));
      return;
    }

    setSavingLineId(lineId);
    const success = await updateLineName(lineId, newName);
    setSavingLineId(null);
    
    if (success) {
      // Clear edited state for this line
      setEditedNames((prev) => {
        const newEdited = { ...prev };
        delete newEdited[lineId];
        return newEdited;
      });
    } else if (!saveError) {
      setValidationErrors((prev) => ({
        ...prev,
        [lineId]: 'Failed to save line name',
      }));
    }
  };

  const getCurrentName = (lineId: string): string => {
    return editedNames[lineId] !== undefined
      ? editedNames[lineId]
      : lines.find((line) => line.id === lineId)?.name || '';
  };

  const hasChanges = (lineId: string): boolean => {
    const currentName = lines.find((line) => line.id === lineId)?.name || '';
    const editedName = editedNames[lineId];
    return editedName !== undefined && editedName !== currentName;
  };

  // Show login required state if not authenticated
  if (!isAuthenticated) {
    return (
      <MonthlyPlanningLayout
        title="Line Names Management"
        description="Configure display names for production lines"
      >
        <Card className="border-warning bg-warning/5">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center justify-center py-8 text-center space-y-4">
              <ShieldAlert className="h-12 w-12 text-warning" />
              <div>
                <h3 className="text-lg font-semibold mb-2">Authentication Required</h3>
                <p className="text-muted-foreground mb-4">
                  You must be logged in to manage production line names.
                </p>
              </div>
              <LoginButton />
            </div>
          </CardContent>
        </Card>
      </MonthlyPlanningLayout>
    );
  }

  return (
    <MonthlyPlanningLayout
      title="Line Names Management"
      description="Configure display names for production lines"
    >
      {error && isAuthError && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between gap-4">
            <span>{error}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigateToTab('admin')}
              className="shrink-0"
            >
              Go to Admin & User Access
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {error && !isAuthError && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {saveError && isSaveAuthError && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between gap-4">
            <span>{saveError}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigateToTab('admin')}
              className="shrink-0"
            >
              Go to Admin & User Access
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {saveError && !isSaveAuthError && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{saveError}</AlertDescription>
        </Alert>
      )}

      {saveSuccess && (
        <Alert className="mb-6 border-chart-2 bg-chart-2/10">
          <CheckCircle2 className="h-4 w-4 text-chart-2" />
          <AlertDescription className="text-chart-2">
            Line name updated successfully!
          </AlertDescription>
        </Alert>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="space-y-4">
          {lines.map((line) => {
            const isThisLineSaving = savingLineId === line.id;
            
            return (
              <Card key={line.id} className={validationErrors[line.id] ? 'border-destructive' : ''}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-medium flex items-center gap-2">
                    <Settings2 className="h-4 w-4 text-muted-foreground" />
                    Line ID: {line.id}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex-1 space-y-2">
                      <Label htmlFor={`line-name-${line.id}`}>Display Name</Label>
                      <Input
                        id={`line-name-${line.id}`}
                        type="text"
                        placeholder="Enter line display name"
                        value={getCurrentName(line.id)}
                        onChange={(e) => handleNameChange(line.id, e.target.value)}
                        className={validationErrors[line.id] ? 'border-destructive' : ''}
                        disabled={isThisLineSaving}
                      />
                      {validationErrors[line.id] && (
                        <p className="text-sm text-destructive flex items-center gap-1">
                          <AlertCircle className="h-3 w-3" />
                          {validationErrors[line.id]}
                        </p>
                      )}
                    </div>
                    <div className="flex items-end">
                      <Button
                        onClick={() => handleSave(line.id)}
                        disabled={isThisLineSaving || !hasChanges(line.id)}
                        className="min-w-[100px]"
                      >
                        {isThisLineSaving ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Saving...
                          </>
                        ) : (
                          <>
                            <Save className="mr-2 h-4 w-4" />
                            Save
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </MonthlyPlanningLayout>
  );
}
