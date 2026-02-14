import { useState, useEffect, useCallback } from 'react';
import { useActor } from './useActor';
import { DEFAULT_PRODUCTION_LINES, type ProductionLine } from '@/lib/productionLines';
import { isAuthorizationError, getUserFriendlyErrorMessage } from '@/lib/authorizationErrors';

export function useProductionLines() {
  const { actor, isFetching } = useActor();
  const [lines, setLines] = useState<ProductionLine[]>(DEFAULT_PRODUCTION_LINES);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAuthError, setIsAuthError] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSaveAuthError, setIsSaveAuthError] = useState(false);

  const loadLines = useCallback(async () => {
    if (!actor || isFetching) return;

    setIsLoading(true);
    setError(null);
    setIsAuthError(false);

    try {
      const backendLines = await actor.getAllProductionLineNames();
      
      // Overlay backend names on top of defaults
      // This ensures we always show all default lines, with custom names where configured
      const backendNamesMap = new Map(backendLines);
      const mergedLines: ProductionLine[] = DEFAULT_PRODUCTION_LINES.map((defaultLine) => {
        const backendName = backendNamesMap.get(defaultLine.id);
        return {
          id: defaultLine.id,
          name: backendName !== undefined ? backendName : defaultLine.name,
        };
      });
      
      setLines(mergedLines);
    } catch (err) {
      console.error('Failed to load production lines (getAllProductionLineNames):', err);
      const isAuth = isAuthorizationError(err);
      setIsAuthError(isAuth);
      
      if (isAuth) {
        setError(getUserFriendlyErrorMessage(err));
      } else {
        setError(err instanceof Error ? err.message : 'Failed to load production lines. Using default lines.');
      }
      
      // Keep defaults on error
      setLines(DEFAULT_PRODUCTION_LINES);
    } finally {
      setIsLoading(false);
    }
  }, [actor, isFetching]);

  useEffect(() => {
    loadLines();
  }, [loadLines]);

  const updateLineName = async (lineId: string, displayName: string): Promise<boolean> => {
    if (!actor) return false;

    // Validate non-empty name
    if (!displayName.trim()) {
      return false;
    }

    setIsSaving(true);
    setSaveSuccess(false);
    setSaveError(null);
    setIsSaveAuthError(false);

    try {
      await actor.setProductionLineName(lineId, displayName.trim());
      
      // Reload from backend to confirm persistence
      await loadLines();

      setSaveSuccess(true);
      
      // Reset success message after 3 seconds
      setTimeout(() => {
        setSaveSuccess(false);
      }, 3000);

      return true;
    } catch (err) {
      console.error(`Failed to update line name for ${lineId} (setProductionLineName):`, err);
      const isAuth = isAuthorizationError(err);
      setIsSaveAuthError(isAuth);
      
      const errorMessage = getUserFriendlyErrorMessage(err);
      setSaveError(errorMessage || 'Failed to save line name. Please try again.');
      
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  return {
    lines,
    isLoading,
    error,
    isAuthError,
    updateLineName,
    isSaving,
    saveSuccess,
    saveError,
    isSaveAuthError,
  };
}
