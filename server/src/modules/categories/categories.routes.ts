import express, { type Request } from 'express';
import { authenticate, currentUserId } from '../../middlewares/authenticate.ts';
import { HttpError } from '../../shared/http-error.ts';
import { buildOrderBy } from '../../shared/sorting.ts';
import { parseId } from '../../shared/validation.ts';
import * as categoriesRepository from './categories.repository.ts';
import { categoryInputSchema, listCategoriesQuerySchema } from './categories.schemas.ts';

export const categoriesRouter = express.Router();

// Todas as rotas deste router exigem login.
categoriesRouter.use(authenticate);

/** Busca a categoria do :id da URL, que precisa ser do usuário logado. Senão, 404. */
function findOwnedCategory(req: Request<{ id: string }>) {
  const category = categoriesRepository.findById(currentUserId(req), parseId(req.params.id));
  if (!category) throw new HttpError(404, 'Category not found.');
  return category;
}

/** GET /categories?_sort=name&_order=asc&type=expense */
categoriesRouter.get('/', (req, res) => {
  const query = listCategoriesQuerySchema.parse(req.query);
  const orderBy = buildOrderBy(categoriesRepository.SORTABLE_COLUMNS, query._sort, query._order);
  res.json(categoriesRepository.findAll(currentUserId(req), { type: query.type }, orderBy));
});

/** GET /categories/:id */
categoriesRouter.get('/:id', (req, res) => {
  res.json(findOwnedCategory(req));
});

/** POST /categories → 201 com a categoria criada (já com o id gerado pelo banco). */
categoriesRouter.post('/', (req, res) => {
  const input = categoryInputSchema.parse(req.body);
  const category = categoriesRepository.create(currentUserId(req), input);
  res.status(201).location(`/categories/${category.id}`).json(category);
});

/** PUT /categories/:id → substitui a categoria inteira e devolve a versão salva. */
categoriesRouter.put('/:id', (req, res) => {
  const current = findOwnedCategory(req);
  const input = categoryInputSchema.parse(req.body);

  // Se "Groceries" virasse income, as transações de expense dela ficariam incoerentes.
  if (input.type !== current.type && categoriesRepository.countTransactions(current.id) > 0) {
    throw new HttpError(409, 'Cannot change the type of a category that has transactions.');
  }

  res.json(categoriesRepository.update(currentUserId(req), current.id, input));
});

/** DELETE /categories/:id → 204. Regra do guia: categoria em uso não pode ser apagada (409). */
categoriesRouter.delete('/:id', (req, res) => {
  const category = findOwnedCategory(req);

  const usage = categoriesRepository.countTransactions(category.id);
  if (usage > 0) {
    throw new HttpError(
      409,
      `"${category.name}" is used by ${usage} transaction(s) and cannot be deleted.`,
    );
  }

  categoriesRepository.remove(currentUserId(req), category.id);
  res.status(204).end();
});
