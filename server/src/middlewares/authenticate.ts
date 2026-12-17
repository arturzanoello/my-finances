import type { Request, RequestHandler } from 'express';
import { env } from '../config/env.ts';
import { DEMO_USER } from '../database/seed-data.ts';
import { verifyToken } from '../modules/auth/auth.service.ts';
import * as usersRepository from '../modules/auth/users.repository.ts';
import { HttpError } from '../shared/http-error.ts';

/**
 * Protege as rotas: lê o header "Authorization: Bearer <token>", confere a assinatura do JWT
 * e guarda o id do usuário em req.userId. Sem token válido a resposta é 401, e é com esse
 * status que o errorInterceptor do Angular sabe que precisa deslogar.
 */
export const authenticate: RequestHandler = (req, _res, next) => {
  const header = req.get('Authorization');

  if (!header) {
    // Modo de estudo (AUTH_REQUIRED=false no .env): sem token, a API age como o usuário demo.
    // Assim dá para usar a API antes de terminar o login e o authInterceptor (passos 4 e 5 do guia).
    if (!env.authRequired) {
      const demoUser = usersRepository.findByEmail(DEMO_USER.email);
      if (demoUser) {
        req.userId = demoUser.id;
        return next();
      }
    }
    throw new HttpError(401, 'Authentication required.');
  }

  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    throw new HttpError(401, 'Send the token as "Authorization: Bearer <token>".');
  }

  const userId = verifyToken(token);
  // O token pode ser válido e o usuário já não existir (ex.: depois de um npm run db:reset).
  if (!usersRepository.findById(userId)) {
    throw new HttpError(401, 'User no longer exists.');
  }

  req.userId = userId;
  next();
};

/** Id do usuário logado. Use só em rotas que passaram pelo authenticate. */
export function currentUserId(req: Request): number {
  if (req.userId === undefined) {
    throw new HttpError(401, 'Authentication required.');
  }
  return req.userId;
}
