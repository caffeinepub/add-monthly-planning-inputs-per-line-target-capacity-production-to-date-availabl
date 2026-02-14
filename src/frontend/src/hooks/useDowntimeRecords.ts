import { useState } from 'react';
import { useActor } from './useActor';
import { Shift, DowntimeRecord } from '@/backend';
import { productionDateToTimestamp } from '@/lib/timeStudyTime';
import type { ParsedDowntimeRecord } from '@/lib/timeStudyExcel';
import { isAuthorizationError, getUserFriendlyErrorMessage } from '@/lib/authorizationErrors';

export function useDowntimeRecords() {
  const { actor } = useActor();
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const saveDowntimeRecords = async (records: ParsedDowntimeRecord[]): Promise<boolean> => {
    if (!actor || records.length === 0) return false;

    setIsSaving(true);
    setSaveSuccess(false);
    setSaveError(null);

    try {
      // Save each record
      const savePromises = records.map((record) => {
        const downtimeRecord: DowntimeRecord = {
          timestamp: productionDateToTimestamp(record.productionDate),
          shift: record.shift,
          durationInSeconds: record.durationInSeconds,
          reason: record.reason,
        };
        return actor.addDowntimeRecord(downtimeRecord);
      });

      await Promise.all(savePromises);
      setSaveSuccess(true);

      // Reset success message after 3 seconds
      setTimeout(() => {
        setSaveSuccess(false);
      }, 3000);

      return true;
    } catch (err) {
      const errorMessage = getUserFriendlyErrorMessage(err);
      setSaveError(errorMessage);
      console.error('Failed to save downtime records:', err);
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const loadDowntimeRecords = async (
    productionDate: string,
    shift: Shift
  ): Promise<DowntimeRecord[] | null> => {
    if (!actor) return null;

    setIsLoading(true);
    setError(null);

    try {
      const timestamp = productionDateToTimestamp(productionDate);
      const records = await actor.getDowntimeRecordsByDateAndShift(timestamp, shift);
      return records;
    } catch (err) {
      const errorMessage = getUserFriendlyErrorMessage(err);
      setError(errorMessage);
      console.error('Failed to load downtime records:', err);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    saveDowntimeRecords,
    isSaving,
    saveSuccess,
    saveError,
    loadDowntimeRecords,
    isLoading,
    error,
  };
}
