import type { SQLInputValue } from 'node:sqlite';
import { db } from '../../database/db.ts';
import { fromCents, toCents } from '../../shared/money.ts';
import type { TransactionType } from '../../shared/validation.ts';
import type { Transaction, TransactionFilters, TransactionInput } from './transactions.schemas.ts';

type TransactionRow = {
  id: number;
  description: string;
  amount_cents: number;
  type: TransactionType;
  category_id: number;
  date: string;
  notes: string;
};

/** Campos aceitos em ?_sort= → expressão SQL. */
export const SORTABLE_COLUMNS = {
  id: 'id',
  date: 'date',
  amount: 'amount_cents',
  description: 'description COLLATE NOCASE',
  type: 'type',
  categoryId: 'category_id',
};

const SELECT =
  'SELECT id, description, amount_cents, type, category_id, date, notes FROM transactions';

/** Linha do banco (snake_case, centavos) → objeto da API (camelCase, dólares). */
const toTransaction = (row: TransactionRow): Transaction => ({
  id: row.id,
  description: row.description,
  amount: fromCents(row.amount_cents),
  type: row.type,
  categoryId: row.category_id,
  date: row.date,
  notes: row.notes,
});

/** `orderBy` precisa vir do buildOrderBy (shared/sorting.ts), que só deixa passar colunas conhecidas. */
export function findAll(
  userId: number,
  filters: TransactionFilters,
  orderBy: string,
): Transaction[] {
  const conditions = ['user_id = ?'];
  const params: SQLInputValue[] = [userId];

  if (filters.type) {
    conditions.push('type = ?');
    params.push(filters.type);
  }
  if (filters.categoryId) {
    conditions.push('category_id = ?');
    params.push(filters.categoryId);
  }
  if (filters.date_gte) {
    conditions.push('date >= ?');
    params.push(filters.date_gte);
  }
  if (filters.date_lte) {
    conditions.push('date <= ?');
    params.push(filters.date_lte);
  }

  const rows = db
    .prepare(`${SELECT} WHERE ${conditions.join(' AND ')} ORDER BY ${orderBy}`)
    .all(...params) as TransactionRow[];
  return rows.map(toTransaction);
}

export function findById(userId: number, id: number): Transaction | undefined {
  const row = db.prepare(`${SELECT} WHERE id = ? AND user_id = ?`).get(id, userId) as
    TransactionRow | undefined;
  return row && toTransaction(row);
}

export function create(userId: number, input: TransactionInput): Transaction {
  const { lastInsertRowid } = db
    .prepare(
      `INSERT INTO transactions (user_id, category_id, description, amount_cents, type, date, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      userId,
      input.categoryId,
      input.description,
      toCents(input.amount),
      input.type,
      input.date,
      input.notes,
    );
  return { id: Number(lastInsertRowid), ...input, amount: fromCents(toCents(input.amount)) };
}

export function update(userId: number, id: number, input: TransactionInput): Transaction {
  db.prepare(
    `UPDATE transactions
     SET category_id = ?, description = ?, amount_cents = ?, type = ?, date = ?, notes = ?
     WHERE id = ? AND user_id = ?`,
  ).run(
    input.categoryId,
    input.description,
    toCents(input.amount),
    input.type,
    input.date,
    input.notes,
    id,
    userId,
  );
  return { id, ...input, amount: fromCents(toCents(input.amount)) };
}

/** Devolve true se apagou alguma linha. */
export function remove(userId: number, id: number): boolean {
  const { changes } = db
    .prepare('DELETE FROM transactions WHERE id = ? AND user_id = ?')
    .run(id, userId);
  return Number(changes) > 0;
}
