/**
 * Dashboard customization model and persistence utilities
 */

export interface DashboardCustomization {
  selectedLines: string[] | 'all';
  visibility: {
    kpiStrip: boolean;
    overallProgress: boolean;
    productionComparison: boolean;
    lineCardMetadata: boolean;
  };
}

const STORAGE_KEY = 'dashboard-customization-v1';

/**
 * Default customization settings
 */
export function getDefaultCustomization(): DashboardCustomization {
  return {
    selectedLines: 'all',
    visibility: {
      kpiStrip: true,
      overallProgress: true,
      productionComparison: true,
      lineCardMetadata: true,
    },
  };
}

/**
 * Load customization from localStorage with safe parsing
 */
export function loadCustomization(): DashboardCustomization {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return getDefaultCustomization();

    const parsed = JSON.parse(stored);
    
    // Validate structure
    if (!parsed || typeof parsed !== 'object') {
      return getDefaultCustomization();
    }

    // Merge with defaults to handle missing fields
    const defaults = getDefaultCustomization();
    return {
      selectedLines: parsed.selectedLines || defaults.selectedLines,
      visibility: {
        kpiStrip: parsed.visibility?.kpiStrip ?? defaults.visibility.kpiStrip,
        overallProgress: parsed.visibility?.overallProgress ?? defaults.visibility.overallProgress,
        productionComparison: parsed.visibility?.productionComparison ?? defaults.visibility.productionComparison,
        lineCardMetadata: parsed.visibility?.lineCardMetadata ?? defaults.visibility.lineCardMetadata,
      },
    };
  } catch (error) {
    console.error('Failed to load dashboard customization:', error);
    return getDefaultCustomization();
  }
}

/**
 * Save customization to localStorage
 */
export function saveCustomization(customization: DashboardCustomization): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(customization));
  } catch (error) {
    console.error('Failed to save dashboard customization:', error);
  }
}

/**
 * Filter line data based on selected lines
 */
export function filterLinesBySelection<T extends { lineId: string }>(
  lines: T[],
  selectedLines: string[] | 'all'
): T[] {
  if (selectedLines === 'all') {
    return lines;
  }
  return lines.filter((line) => selectedLines.includes(line.lineId));
}
