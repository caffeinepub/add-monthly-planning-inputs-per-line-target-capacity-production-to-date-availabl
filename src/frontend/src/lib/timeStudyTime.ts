import { Shift } from '@/backend';

export const SHIFT_OPTIONS = [
  { value: Shift.A, label: 'Shift A (06:30 - 15:00)' },
  { value: Shift.B, label: 'Shift B (15:00 - 23:30)' },
  { value: Shift.C, label: 'Shift C (23:30 - 06:30)' },
];

export function getShiftLabel(shift: Shift): string {
  const option = SHIFT_OPTIONS.find((opt) => opt.value === shift);
  return option ? option.label : shift;
}

export function productionDateToTimestamp(dateString: string): bigint {
  // Parse YYYY-MM-DD format
  const date = new Date(dateString + 'T00:00:00Z');
  const milliseconds = date.getTime();
  // Convert to nanoseconds (Internet Computer Time format)
  return BigInt(milliseconds) * BigInt(1_000_000);
}
