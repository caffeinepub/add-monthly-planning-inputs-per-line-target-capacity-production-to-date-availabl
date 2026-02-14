// Default production lines with stable IDs
// Used as fallback when backend line list cannot be loaded
export interface ProductionLine {
  id: string;
  name: string;
}

export const DEFAULT_PRODUCTION_LINES: ProductionLine[] = [
  { id: 'CTL Line 1', name: 'CTL Line 1' },
  { id: 'CTL Line 2', name: 'CTL Line 2' },
  { id: 'CTL Line 3', name: 'CTL Line 3' },
  { id: 'Slitting Line 1', name: 'Slitting Line 1' },
];
