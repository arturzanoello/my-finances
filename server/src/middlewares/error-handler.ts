import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { HttpError } from '../shared/http-error.ts';

// Todas as respostas de erro da API têm o mesmo formato, o que facilita a vida do errorInterceptor:
//   { "message": "Validation failed.", "errors": [{ "field": "amount", "message": "..." }] }
// O campo "errors" só aparece em erros de validação.

/** Rota inexistente: 404 em JSON (o Express, por padrão, responde com uma página HTML). */
export const notFoundHandler: RequestHandler = (req, res) => {
  res.status(404).json({ message: `Route ${req.method} ${req.path} not found.` });
};

/**
 * Último middleware da cadeia. O Express só o reconhece como tratador de erros porque ele
 * recebe 4 parâmetros, por isso o `_next` precisa estar aí mesmo sem ser usado.
 * No Express 5, um erro lançado (ou uma Promise rejeitada) dentro de uma rota cai aqui sozinho.
 */
export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    res.status(400).json({
      message: 'Validation failed.',
      errors: error.issues.map((issue) => ({
        field: issue.path.map(String).join('.'),
        message: issue.message,
      })),
    });
    return;
  }

  if (error instanceof HttpError) {
    res.status(error.status).json({ message: error.message });
    return;
  }

  // Erros do express.json(): JSON mal formado (400), corpo grande demais (413)...
  if (isClientError(error)) {
    const message = error.type === 'entity.parse.failed' ? 'Malformed JSON body.' : error.message;
    res.status(error.status).json({ message });
    return;
  }

  // Qualquer outra coisa é bug nosso: mostra no terminal, mas não vaza detalhes para o cliente.
  console.error(error);
  res.status(500).json({ message: 'Internal server error.' });
};

function isClientError(
  error: unknown,
): error is { status: number; type?: string; message: string } {
  return (
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    typeof error.status === 'number' &&
    error.status >= 400 &&
    error.status < 500
  );
}
