import { useState, useEffect } from 'react';
import {
  loadCustomization,
  saveCustomization,
  getDefaultCustomization,
  type DashboardCustomization,
} from '@/lib/dashboardCustomization';

/**
 * Hook to manage dashboard customization state with localStorage persistence
 */
export function useDashboardCustomization() {
  const [customization, setCustomization] = useState<DashboardCustomization>(() =>
    loadCustomization()
  );

  // Save to localStorage whenever customization changes
  useEffect(() => {
    saveCustomization(customization);
  }, [customization]);

  const updateSelectedLines = (selectedLines: string[] | 'all') => {
    setCustomization((prev) => ({
      ...prev,
      selectedLines,
    }));
  };

  const updateVisibility = (
    key: keyof DashboardCustomization['visibility'],
    value: boolean
  ) => {
    setCustomization((prev) => ({
      ...prev,
      visibility: {
        ...prev.visibility,
        [key]: value,
      },
    }));
  };

  const resetToDefaults = () => {
    setCustomization(getDefaultCustomization());
  };

  return {
    customization,
    updateSelectedLines,
    updateVisibility,
    resetToDefaults,
  };
}
