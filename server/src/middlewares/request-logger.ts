import type { RequestHandler } from 'express';

/** Mostra cada requisição no terminal: "GET /categories?_sort=name → 200 (3 ms)". */
export const requestLogger: RequestHandler = (req, res, next) => {
  const start = performance.now();

  // "finish" dispara depois que a resposta foi enviada, quando o status já é conhecido.
  res.on('finish', () => {
    const ms = Math.round(performance.now() - start);
    console.log(`${req.method} ${req.originalUrl} → ${res.statusCode} (${ms} ms)`);
  });

  next();
};
