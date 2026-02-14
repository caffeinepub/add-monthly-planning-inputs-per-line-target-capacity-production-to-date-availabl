import { Shift } from '@/backend';
import { productionDateToTimestamp } from './timeStudyTime';

// TypeScript declarations for the global XLSX object loaded from CDN
declare global {
  interface Window {
    XLSX: {
      read: (data: any, opts?: any) => any;
      utils: {
        sheet_to_json: (sheet: any, opts?: any) => any[];
      };
    };
  }
}

export interface ParsedDowntimeRecord {
  productionDate: string;
  shift: Shift;
  durationInSeconds: number;
  reason: string;
}

export interface ValidationError {
  row: number;
  message: string;
}

export interface ParseResult {
  records: ParsedDowntimeRecord[];
  errors: ValidationError[];
}

function normalizeShift(value: string): Shift | null {
  const normalized = value.trim().toUpperCase();
  if (normalized === 'A') return Shift.A;
  if (normalized === 'B') return Shift.B;
  if (normalized === 'C') return Shift.C;
  return null;
}

function isValidDate(dateString: string): boolean {
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateString)) return false;
  const date = new Date(dateString);
  return !isNaN(date.getTime());
}

function parseSimpleFormat(
  jsonData: any[],
  dateColIdx: number,
  shiftColIdx: number,
  durationColIdx: number,
  reasonColIdx: number
): ParseResult {
  const records: ParsedDowntimeRecord[] = [];
  const errors: ValidationError[] = [];

  // Parse data rows (skip header)
  for (let i = 1; i < jsonData.length; i++) {
    const row = jsonData[i] as any[];
    const rowNumber = i + 1;

    // Skip empty rows
    if (!row || row.length === 0 || row.every((cell) => cell === undefined || cell === null || cell === '')) {
      continue;
    }

    const dateValue = row[dateColIdx];
    const shiftValue = row[shiftColIdx];
    const durationValue = row[durationColIdx];
    const reasonValue = row[reasonColIdx];

    // Validate date
    if (!dateValue) {
      errors.push({ row: rowNumber, message: 'Date is required' });
      continue;
    }
    const dateString = String(dateValue).trim();
    if (!isValidDate(dateString)) {
      errors.push({ row: rowNumber, message: `Invalid date format: ${dateString} (expected YYYY-MM-DD)` });
      continue;
    }

    // Validate shift
    if (!shiftValue) {
      errors.push({ row: rowNumber, message: 'Shift is required' });
      continue;
    }
    const shift = normalizeShift(String(shiftValue));
    if (!shift) {
      errors.push({ row: rowNumber, message: `Invalid shift: ${shiftValue} (expected A, B, or C)` });
      continue;
    }

    // Validate duration
    if (durationValue === undefined || durationValue === null || durationValue === '') {
      errors.push({ row: rowNumber, message: 'Duration is required' });
      continue;
    }
    const duration = Number(durationValue);
    if (isNaN(duration) || duration < 0) {
      errors.push({ row: rowNumber, message: `Invalid duration: ${durationValue} (must be a non-negative number)` });
      continue;
    }

    // Validate reason
    if (!reasonValue || String(reasonValue).trim() === '') {
      errors.push({ row: rowNumber, message: 'Reason is required' });
      continue;
    }

    records.push({
      productionDate: dateString,
      shift,
      durationInSeconds: Math.floor(duration),
      reason: String(reasonValue).trim(),
    });
  }

  return { records, errors };
}

function parseCTLFormat(jsonData: any[], dateColIdx: number, shiftColIdx: number, headerRow: string[]): ParseResult {
  const records: ParsedDowntimeRecord[] = [];
  const errors: ValidationError[] = [];

  // Identify reason columns (all columns except Date and Shift)
  const reasonColumns: Array<{ index: number; name: string }> = [];
  for (let i = 0; i < headerRow.length; i++) {
    if (i !== dateColIdx && i !== shiftColIdx && headerRow[i] && String(headerRow[i]).trim() !== '') {
      reasonColumns.push({ index: i, name: String(headerRow[i]).trim() });
    }
  }

  // Parse data rows (skip header)
  for (let i = 1; i < jsonData.length; i++) {
    const row = jsonData[i] as any[];
    const rowNumber = i + 1;

    // Skip empty rows
    if (!row || row.length === 0 || row.every((cell) => cell === undefined || cell === null || cell === '')) {
      continue;
    }

    const dateValue = row[dateColIdx];
    const shiftValue = row[shiftColIdx];

    // Validate date
    if (!dateValue) {
      errors.push({ row: rowNumber, message: 'Date is required' });
      continue;
    }
    const dateString = String(dateValue).trim();
    if (!isValidDate(dateString)) {
      errors.push({ row: rowNumber, message: `Invalid date format: ${dateString} (expected YYYY-MM-DD)` });
      continue;
    }

    // Validate shift
    if (!shiftValue) {
      errors.push({ row: rowNumber, message: 'Shift is required' });
      continue;
    }
    const shift = normalizeShift(String(shiftValue));
    if (!shift) {
      errors.push({ row: rowNumber, message: `Invalid shift: ${shiftValue} (expected A, B, or C)` });
      continue;
    }

    // Process each reason column
    for (const reasonCol of reasonColumns) {
      const durationValue = row[reasonCol.index];

      // Skip empty or zero values
      if (
        durationValue === undefined ||
        durationValue === null ||
        durationValue === '' ||
        durationValue === 0 ||
        durationValue === '0'
      ) {
        continue;
      }

      const duration = Number(durationValue);
      if (isNaN(duration) || duration < 0) {
        errors.push({
          row: rowNumber,
          message: `Invalid duration in column "${reasonCol.name}": ${durationValue} (must be a non-negative number)`,
        });
        continue;
      }

      // Create a record for this reason
      records.push({
        productionDate: dateString,
        shift,
        durationInSeconds: Math.floor(duration),
        reason: reasonCol.name,
      });
    }
  }

  return { records, errors };
}

export async function parseTimeStudyExcel(file: File): Promise<ParseResult> {
  return new Promise((resolve, reject) => {
    // Check if XLSX is available
    if (typeof window.XLSX === 'undefined') {
      reject(new Error('XLSX library not loaded. Please refresh the page.'));
      return;
    }

    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = window.XLSX.read(data, { type: 'array' });

        // Get first sheet
        const sheetName = workbook.SheetNames[0];
        if (!sheetName) {
          reject(new Error('No worksheets found in the Excel file'));
          return;
        }

        const worksheet = workbook.Sheets[sheetName];
        const jsonData = window.XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[];

        if (jsonData.length < 2) {
          reject(new Error('Excel file must contain at least a header row and one data row'));
          return;
        }

        // Parse header row
        const headerRow = jsonData[0] as string[];
        const dateColIdx = headerRow.findIndex((h) => h && h.toLowerCase().includes('date'));
        const shiftColIdx = headerRow.findIndex((h) => h && h.toLowerCase().includes('shift'));

        // Check for required columns (Date and Shift)
        if (dateColIdx === -1 || shiftColIdx === -1) {
          reject(
            new Error(
              'Excel file must contain "Date" and "Shift" columns. Supported formats:\n' +
                '1. Simple format: Date, Shift, Duration, Reason\n' +
                '2. CTL format: Date, Shift, plus multiple downtime reason columns'
            )
          );
          return;
        }

        // Detect format: Simple or CTL
        const durationColIdx = headerRow.findIndex((h) => h && h.toLowerCase().includes('duration'));
        const reasonColIdx = headerRow.findIndex((h) => h && h.toLowerCase().includes('reason'));

        let result: ParseResult;

        if (durationColIdx !== -1 && reasonColIdx !== -1) {
          // Simple format detected
          result = parseSimpleFormat(jsonData, dateColIdx, shiftColIdx, durationColIdx, reasonColIdx);
        } else {
          // CTL format detected
          result = parseCTLFormat(jsonData, dateColIdx, shiftColIdx, headerRow);
        }

        resolve(result);
      } catch (error) {
        reject(new Error(`Failed to parse Excel file: ${error instanceof Error ? error.message : 'Unknown error'}`));
      }
    };

    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };

    reader.readAsArrayBuffer(file);
  });
}
