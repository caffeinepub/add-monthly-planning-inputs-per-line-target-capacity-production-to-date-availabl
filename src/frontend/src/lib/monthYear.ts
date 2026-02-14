/**
 * Formats a YYYY-MM string to a human-readable format
 */
export function formatMonthYear(monthYear: string): string {
  try {
    const [year, month] = monthYear.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
  } catch {
    return monthYear;
  }
}

/**
 * Validates and normalizes a month year string to YYYY-MM format
 */
export function normalizeMonthYear(monthYear: string): string {
  const match = monthYear.match(/^(\d{4})-(\d{2})$/);
  if (!match) {
    throw new Error('Invalid month year format. Expected YYYY-MM');
  }
  return monthYear;
}

/**
 * Gets the current month in YYYY-MM format
 */
export function getCurrentMonthYear(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}
