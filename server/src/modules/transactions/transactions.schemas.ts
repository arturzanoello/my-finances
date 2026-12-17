import { z } from 'zod';
import { toCents } from '../../shared/money.ts';
import { isValidIsoDate, todayIso, transactionTypeSchema } from '../../shared/validation.ts';

// Mesmas regras do formulário do passo 9 do guia.

/** Body de POST e PUT. Campos desconhecidos (como o "id" que o PUT do Angular manda) são ignorados. */
export const transactionInputSchema = z.object({
  description: z
    .string()
    .trim()
    .min(3, 'Description must have at least 3 characters.')
    .max(60, 'Description must have at most 60 characters.'),
  amount: z
    .number()
    .positive('Amount must be greater than 0.')
    .max(1_000_000_000, 'Amount is too large.')
    // 0.001 é positivo, mas vira 0 centavos. Só checa se o .positive() acima passou.
    .refine((amount) => amount <= 0 || toCents(amount) > 0, 'Amount must be at least 0.01.'),
  type: transactionTypeSchema,
  categoryId: z.number().int().positive(),
  date: z
    .string()
    .refine(isValidIsoDate, 'Date must be a valid date in the YYYY-MM-DD format.')
    // Strings YYYY-MM-DD podem ser comparadas direto: '2026-11-05' < '2026-12-17'.
    .refine((date) => !isValidIsoDate(date) || date <= todayIso(), "Date can't be in the future."),
  // Opcional: ausente ou null vira '' (como no db.json).
  notes: z
    .string()
    .trim()
    .max(200, 'Notes must have at most 200 characters.')
    .nullish()
    .transform((notes) => notes ?? ''),
});

export type TransactionInput = z.infer<typeof transactionInputSchema>;

/** A transação como a API devolve: igual à interface Transaction do Angular. */
export type Transaction = { id: number } & TransactionInput;

const isoDateFilter = z
  .string()
  .refine(isValidIsoDate, 'Use a valid date in the YYYY-MM-DD format.')
  .optional();

/**
 * Query string do GET /transactions, com os mesmos nomes do json-server.
 * Ex.: ?_sort=date&_order=desc&type=expense&categoryId=3&date_gte=2026-10-01&date_lte=2026-10-31
 */
export const listTransactionsQuerySchema = z.object({
  _sort: z.string().optional(),
  _order: z.string().optional(),
  type: transactionTypeSchema.optional(),
  // Tudo que vem na URL é texto: o coerce converte "3" em 3 antes de validar.
  categoryId: z.coerce.number().int().positive().optional(),
  date_gte: isoDateFilter,
  date_lte: isoDateFilter,
});

export type TransactionFilters = Omit<
  z.infer<typeof listTransactionsQuerySchema>,
  '_sort' | '_order'
>;
