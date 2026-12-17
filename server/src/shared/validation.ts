import { z } from 'zod';
import { HttpError } from './http-error.ts';

// Peças de validação usadas por mais de um módulo.

export const transactionTypeSchema = z.enum(['income', 'expense']);

/** 'income' | 'expense', derivado do schema: a validação e o tipo nunca saem de sincronia. */
export type TransactionType = z.infer<typeof transactionTypeSchema>;

/** Converte o :id da URL em número. "abc", "1.5" ou "-2" viram 400. */
export function parseId(value: string): number {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new HttpError(400, `Invalid id "${value}".`);
  }
  return id;
}

/**
 * Data de hoje no formato YYYY-MM-DD, no fuso do servidor.
 * Não dá para usar new Date().toISOString(): ela usa UTC e, à noite no Brasil, já seria "amanhã".
 */
export function todayIso(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

/** true para datas YYYY-MM-DD que existem no calendário ("2026-02-30" é false). */
export function isValidIsoDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;

  const [year, month, day] = match.slice(1).map(Number) as [number, number, number];
  // O Date "conserta" datas inválidas (30/02 vira 02/03). Se algo mudou, a data não existia.
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  );
}

const graphemes = new Intl.Segmenter('en', { granularity: 'grapheme' });

/**
 * true quando o texto é exatamente um emoji. Não dá para usar value.length === 1:
 * "🩺".length é 2 e "👨‍👩‍👧".length é 8. O Intl.Segmenter conta o que o olho vê como 1 caractere.
 */
export function isSingleEmoji(value: string): boolean {
  const count = [...graphemes.segment(value)].length;
  return count === 1 && /\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(value);
}
