import { HttpError } from './http-error.ts';

/**
 * Monta o ORDER BY a partir de _sort e _order, do mesmo jeito que o json-server 0.17:
 *   ?_sort=name                       → name ASC
 *   ?_sort=date&_order=desc           → date DESC
 *   ?_sort=type,date&_order=asc,desc  → type ASC, date DESC
 *
 * Os nomes dos campos vêm do usuário, então NUNCA entram direto no SQL: cada um precisa
 * estar em `columns` (campo da API → expressão SQL). É isso que impede SQL injection aqui.
 */
export function buildOrderBy(
  columns: Record<string, string>,
  sort?: string,
  order?: string,
): string {
  if (!sort) return 'id ASC';

  const fields = sort.split(',').map((field) => field.trim());
  const directions = order?.split(',').map((direction) => direction.trim().toLowerCase()) ?? [];

  const parts = fields.map((field, index) => {
    // Object.hasOwn e não `field in columns`: "constructor" e "toString" existem em todo objeto!
    if (!Object.hasOwn(columns, field)) {
      const allowed = Object.keys(columns).join(', ');
      throw new HttpError(400, `Cannot sort by "${field}". Use one of: ${allowed}.`);
    }
    const direction = directions[index] ?? 'asc';
    if (direction !== 'asc' && direction !== 'desc') {
      throw new HttpError(400, '_order must be "asc" or "desc".');
    }
    return `${columns[field]} ${direction.toUpperCase()}`;
  });

  // Desempate pelo id, no mesmo sentido do primeiro campo: a ordem fica sempre a mesma.
  const tieBreaker = directions[0] === 'desc' ? 'id DESC' : 'id ASC';
  return [...parts, tieBreaker].join(', ');
}
