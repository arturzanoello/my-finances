import { toIsoDate } from './iso-date';

/** Date -> 'YYYY-MM' no fuso local: o mesmo formato do <input type="month"> */
export function toIsoMonth(date: Date): string {
  return toIsoDate(date).slice(0, 7);
}

/** '2026-01' + (-1) -> '2025-12'. O Date resolve a virada de ano sozinho. */
export function addMonths(month: string, delta: number): string {
  const [year, monthNumber] = month.split('-').map(Number);
  return toIsoMonth(new Date(year, monthNumber - 1 + delta, 1));
}
