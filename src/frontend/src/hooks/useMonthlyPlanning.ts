import { useState } from 'react';
import { useActor } from './useActor';
import type { MonthlyPlanningInput } from '@/backend';
import { isAuthorizationError, getUserFriendlyErrorMessage } from '@/lib/authorizationErrors';

export function useMonthlyPlanning() {
  const { actor } = useActor();
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const loadPlanningData = async (
    lineId: string,
    monthYear: string
  ): Promise<MonthlyPlanningInput | null> => {
    if (!actor) return null;

    try {
      const data = await actor.getMonthlyPlanningInput(lineId, monthYear);
      return data;
    } catch (error) {
      console.error(`Failed to load planning data for ${lineId}:`, error);
      return null;
    }
  };

  const savePlanningDataWithFrozenFields = async (
    lineId: string,
    monthYear: string,
    input: MonthlyPlanningInput,
    isAdmin: boolean
  ): Promise<boolean> => {
    if (!actor) return false;

    setIsSaving(true);
    setSaveSuccess(false);
    setSaveError(null);

    try {
      if (isAdmin) {
        // Admin can update everything including frozen fields
        await actor.setMonthlyPlanningInput(lineId, monthYear, input);
      } else {
        // Non-admin: load existing data and preserve frozen fields
        try {
          const existingData = await actor.getMonthlyPlanningInput(lineId, monthYear);
          
          // Preserve frozen fields from existing data
          const dataToSave: MonthlyPlanningInput = {
            ...input,
            monthlyTarget: existingData.monthlyTarget,
            availableDaysInMonth: existingData.availableDaysInMonth,
          };
          
          await actor.setMonthlyPlanningInput(lineId, monthYear, dataToSave);
        } catch (loadError) {
          // If no existing data, we need admin to set frozen fields first
          throw new Error(
            'Cannot save: Monthly Target and Available Days must be set by an admin first.'
          );
        }
      }

      setSaveSuccess(true);

      // Reset success message after 3 seconds
      setTimeout(() => {
        setSaveSuccess(false);
      }, 3000);

      return true;
    } catch (error) {
      const errorMessage = getUserFriendlyErrorMessage(error);
      setSaveError(errorMessage);
      console.error(`Failed to save planning data for ${lineId}:`, error);
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  return {
    loadPlanningData,
    savePlanningDataWithFrozenFields,
    isSaving,
    saveSuccess,
    saveError,
  };
}
