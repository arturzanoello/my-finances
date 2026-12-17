import express, { type Request } from 'express';
import { authenticate, currentUserId } from '../../middlewares/authenticate.ts';
import { HttpError } from '../../shared/http-error.ts';
import { buildOrderBy } from '../../shared/sorting.ts';
import { parseId } from '../../shared/validation.ts';
import * as categoriesRepository from '../categories/categories.repository.ts';
import * as transactionsRepository from './transactions.repository.ts';
import {
  listTransactionsQuerySchema,
  transactionInputSchema,
  type TransactionInput,
} from './transactions.schemas.ts';

export const transactionsRouter = express.Router();

// Todas as rotas deste router exigem login.
transactionsRouter.use(authenticate);

/** Busca a transação do :id da URL, que precisa ser do usuário logado. Senão, 404. */
function findOwnedTransaction(req: Request<{ id: string }>) {
  const transaction = transactionsRepository.findById(currentUserId(req), parseId(req.params.id));
  if (!transaction) throw new HttpError(404, 'Transaction not found.');
  return transaction;
}

/**
 * Regras que o Zod não consegue checar sozinho porque dependem do banco:
 * a categoria precisa existir, ser do usuário e ser do mesmo tipo da transação.
 */
function assertCategoryFits(userId: number, input: TransactionInput): void {
  const category = categoriesRepository.findById(userId, input.categoryId);
  if (!category) {
    throw new HttpError(400, `Category ${input.categoryId} does not exist.`);
  }
  if (category.type !== input.type) {
    throw new HttpError(
      400,
      `Category "${category.name}" only accepts ${category.type} transactions.`,
    );
  }
}

/** GET /transactions?_sort=date&_order=desc&type=expense&categoryId=3&date_gte=...&date_lte=... */
transactionsRouter.get('/', (req, res) => {
  const { _sort, _order, ...filters } = listTransactionsQuerySchema.parse(req.query);
  const orderBy = buildOrderBy(transactionsRepository.SORTABLE_COLUMNS, _sort, _order);
  res.json(transactionsRepository.findAll(currentUserId(req), filters, orderBy));
});

/** GET /transactions/:id */
transactionsRouter.get('/:id', (req, res) => {
  res.json(findOwnedTransaction(req));
});

/** POST /transactions → 201 com a transação criada (já com o id gerado pelo banco). */
transactionsRouter.post('/', (req, res) => {
  const userId = currentUserId(req);
  const input = transactionInputSchema.parse(req.body);
  assertCategoryFits(userId, input);

  const transaction = transactionsRepository.create(userId, input);
  res.status(201).location(`/transactions/${transaction.id}`).json(transaction);
});

/** PUT /transactions/:id → substitui a transação inteira e devolve a versão salva. */
transactionsRouter.put('/:id', (req, res) => {
  const userId = currentUserId(req);
  const current = findOwnedTransaction(req);
  const input = transactionInputSchema.parse(req.body);
  assertCategoryFits(userId, input);

  res.json(transactionsRepository.update(userId, current.id, input));
});

/** DELETE /transactions/:id → 204 (sem corpo). */
transactionsRouter.delete('/:id', (req, res) => {
  const transaction = findOwnedTransaction(req);
  transactionsRepository.remove(currentUserId(req), transaction.id);
  res.status(204).end();
});
