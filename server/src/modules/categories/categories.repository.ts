import type { SQLInputValue } from 'node:sqlite';
import { db } from '../../database/db.ts';
import type { TransactionType } from '../../shared/validation.ts';
import type { Category, CategoryInput } from './categories.schemas.ts';

// Toda consulta filtra por user_id: é isso que garante que um usuário nunca lê nem altera
// a categoria de outro. Se o id existe mas é de outra pessoa, a resposta é "não encontrado".

type CategoryRow = { id: number; name: string; color: string; icon: string; type: TransactionType };

/** Campos aceitos em ?_sort= → expressão SQL. COLLATE NOCASE ordena sem diferenciar maiúsculas. */
export const SORTABLE_COLUMNS = { id: 'id', name: 'name COLLATE NOCASE', type: 'type' };

const SELECT = 'SELECT id, name, color, icon, type FROM categories';

// As linhas do node:sqlite são objetos "sem protótipo"; aqui viram objetos comuns.
const toCategory = (row: CategoryRow): Category => ({
  id: row.id,
  name: row.name,
  color: row.color,
  icon: row.icon,
  type: row.type,
});

/** `orderBy` precisa vir do buildOrderBy (shared/sorting.ts), que só deixa passar colunas conhecidas. */
export function findAll(
  userId: number,
  filters: { type?: TransactionType },
  orderBy: string,
): Category[] {
  const conditions = ['user_id = ?'];
  const params: SQLInputValue[] = [userId];

  if (filters.type) {
    conditions.push('type = ?');
    params.push(filters.type);
  }

  // Os valores vão como parâmetros "?", nunca concatenados no texto do SQL.
  const rows = db
    .prepare(`${SELECT} WHERE ${conditions.join(' AND ')} ORDER BY ${orderBy}`)
    .all(...params) as CategoryRow[];
  return rows.map(toCategory);
}

export function findById(userId: number, id: number): Category | undefined {
  const row = db.prepare(`${SELECT} WHERE id = ? AND user_id = ?`).get(id, userId) as
    CategoryRow | undefined;
  return row && toCategory(row);
}

export function create(userId: number, input: CategoryInput): Category {
  const { lastInsertRowid } = db
    .prepare('INSERT INTO categories (user_id, name, color, icon, type) VALUES (?, ?, ?, ?, ?)')
    .run(userId, input.name, input.color, input.icon, input.type);
  return { id: Number(lastInsertRowid), ...input };
}

export function update(userId: number, id: number, input: CategoryInput): Category {
  db.prepare(
    'UPDATE categories SET name = ?, color = ?, icon = ?, type = ? WHERE id = ? AND user_id = ?',
  ).run(input.name, input.color, input.icon, input.type, id, userId);
  return { id, ...input };
}

/** Devolve true se apagou alguma linha. */
export function remove(userId: number, id: number): boolean {
  const { changes } = db
    .prepare('DELETE FROM categories WHERE id = ? AND user_id = ?')
    .run(id, userId);
  return Number(changes) > 0;
}

/** Quantas transações usam esta categoria (para bloquear exclusão e troca de tipo). */
export function countTransactions(categoryId: number): number {
  const { total } = db
    .prepare('SELECT COUNT(*) AS total FROM transactions WHERE category_id = ?')
    .get(categoryId) as { total: number };
  return total;
}
