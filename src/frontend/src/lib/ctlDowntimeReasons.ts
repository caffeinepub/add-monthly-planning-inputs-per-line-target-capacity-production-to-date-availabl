/**
 * CTL downtime reasons reference list derived from the CTL time study format.
 * This list serves as the single source of truth for CTL downtime reason names.
 */
export const CTL_DOWNTIME_REASONS = [
  'Initial B/G Setting',
  'Leveller set-up',
  'Coil loading',
  'Pallet setting',
  'M/P Issue',
  'Shift Handover',
  'No power',
  'Tea break',
  'Insp. By line operator',
  '5-S',
  'Safety Discussion',
  'Crane Busy',
  'Lunch/Dinner',
  'Elect. Maint.',
  'Mech. Maint.',
  'No Packing',
  'Scrap Removal',
  'No plan/plan change',
  'Pallet N/A',
  'First Piece by Qa. Engg.',
  'First Piece by Pro. Engg.',
  'Inprocess inspection by QA',
  'QA Decision',
  'Final pallet inspection',
  'Loss time due to Injury',
  'No Operator',
  'OTHER',
  'Pallet Unloading',
  'Union Meeting',
  'Bus Late',
] as const;

/**
 * Generate a plain text list of CTL downtime reasons (one per line).
 */
export function generateReasonListText(): string {
  return CTL_DOWNTIME_REASONS.join('\n');
}

/**
 * Generate a Simple-Format TSV template with CTL reasons prefilled.
 * Format: Date\tShift\tDuration\tReason
 * Each row has the Reason column filled with a CTL reason name.
 */
export function generateSimpleFormatTemplate(): string {
  const header = 'Date\tShift\tDuration\tReason';
  const rows = CTL_DOWNTIME_REASONS.map((reason) => `\t\t\t${reason}`);
  return [header, ...rows].join('\n');
}

/**
 * Generate Simple-Format TSV from date-wise grid data.
 * Format: Date\tShift\tDuration\tReason
 * One row per non-zero cell, Shift column left blank.
 */
export function generateDatewiseGridTSV(
  dates: string[],
  gridData: Map<string, Map<string, number>>
): string {
  const header = 'Date\tShift\tDuration\tReason';
  const rows: string[] = [];

  for (const date of dates) {
    for (const reason of CTL_DOWNTIME_REASONS) {
      const duration = gridData.get(date)?.get(reason) || 0;
      if (duration > 0) {
        rows.push(`${date}\t\t${duration}\t${reason}`);
      }
    }
  }

  return [header, ...rows].join('\n');
}
