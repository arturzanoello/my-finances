import cors from 'cors';
import express from 'express';
import { env } from './config/env.ts';
import { errorHandler, notFoundHandler } from './middlewares/error-handler.ts';
import { requestLogger } from './middlewares/request-logger.ts';
import { authRouter } from './modules/auth/auth.routes.ts';
import { categoriesRouter } from './modules/categories/categories.routes.ts';
import { transactionsRouter } from './modules/transactions/transactions.routes.ts';

// O app fica separado do server.ts (que só chama listen) para poder ser usado em testes
// sem abrir uma porta de verdade.

export const app = express();

// Não anuncia "X-Powered-By: Express" nas respostas: não há motivo para contar qual é o framework.
app.disable('x-powered-by');

// A ordem dos middlewares importa: cada requisição passa por eles de cima para baixo,
// um pouco como os interceptors do Angular.
app.use(requestLogger);
// CORS: o Angular (localhost:4200) e a API (localhost:3000) são "origens" diferentes. Sem isto
// o navegador bloqueia as respostas. Isso não protege a API (curl ignora CORS); protege o usuário.
app.use(cors({ origin: env.corsOrigins }));
// Lê o body JSON e coloca em req.body.
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Os caminhos são os mesmos do json-server, então o API_URL do Angular não muda.
app.use('/auth', authRouter);
app.use('/categories', categoriesRouter);
app.use('/transactions', transactionsRouter);

// Estes dois ficam por último: só chegam aqui requisições que nenhuma rota respondeu, ou erros.
app.use(notFoundHandler);
app.use(errorHandler);
