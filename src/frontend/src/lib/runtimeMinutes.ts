/**
 * Utilities for computing runtime minutes from In/Out time duration fields.
 * Handles D/H/M/S inputs, validation, and aggregation for shiftwise entries.
 */

export interface DurationInput {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
}

/**
 * Normalize a duration input, treating empty/NaN as 0 and clamping negatives to 0.
 */
export function normalizeDuration(input: DurationInput): {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
} {
  const parseNonNegative = (val: string): number => {
    const num = Number(val);
    if (isNaN(num) || num < 0) return 0;
    return num;
  };

  return {
    days: parseNonNegative(input.days),
    hours: parseNonNegative(input.hours),
    minutes: parseNonNegative(input.minutes),
    seconds: parseNonNegative(input.seconds),
  };
}

/**
 * Convert a normalized duration to total minutes.
 */
export function durationToMinutes(duration: {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}): number {
  const totalSeconds =
    duration.days * 24 * 60 * 60 +
    duration.hours * 60 * 60 +
    duration.minutes * 60 +
    duration.seconds;
  return Math.floor(totalSeconds / 60);
}

/**
 * Compute runtime minutes from In and Out time.
 * Returns null if Out is earlier than In (invalid).
 */
export function computeRuntimeMinutes(
  inTime: DurationInput,
  outTime: DurationInput
): number | null {
  const inNorm = normalizeDuration(inTime);
  const outNorm = normalizeDuration(outTime);

  const inMinutes = durationToMinutes(inNorm);
  const outMinutes = durationToMinutes(outNorm);

  if (outMinutes < inMinutes) {
    return null; // Invalid: out is earlier than in
  }

  return outMinutes - inMinutes;
}

/**
 * Check if Out time is valid (not earlier than In time).
 */
export function isValidRuntime(inTime: DurationInput, outTime: DurationInput): boolean {
  return computeRuntimeMinutes(inTime, outTime) !== null;
}

/**
 * Aggregate runtime minutes per shift from an array of entries.
 * Skips invalid entries (where out < in).
 */
export function aggregateRuntimeByShift(
  entries: Array<{
    shift: string;
    inTime: DurationInput;
    outTime: DurationInput;
  }>
): { A: number; B: number; C: number } {
  const totals = { A: 0, B: 0, C: 0 };

  entries.forEach((entry) => {
    const runtime = computeRuntimeMinutes(entry.inTime, entry.outTime);
    if (runtime !== null && (entry.shift === 'A' || entry.shift === 'B' || entry.shift === 'C')) {
      totals[entry.shift] += runtime;
    }
  });

  return totals;
}

/**
 * Compute total runtime minutes for all entries (skipping invalid ones).
 */
export function computeTotalRuntimeMinutes(
  entries: Array<{
    inTime: DurationInput;
    outTime: DurationInput;
  }>
): number {
  return entries.reduce((sum, entry) => {
    const runtime = computeRuntimeMinutes(entry.inTime, entry.outTime);
    return sum + (runtime !== null ? runtime : 0);
  }, 0);
}
