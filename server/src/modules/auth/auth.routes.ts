import express from 'express';
import { authenticate, currentUserId } from '../../middlewares/authenticate.ts';
import { HttpError } from '../../shared/http-error.ts';
import { loginSchema, registerSchema } from './auth.schemas.ts';
import * as authService from './auth.service.ts';
import * as usersRepository from './users.repository.ts';

export const authRouter = express.Router();

/**
 * POST /auth/login  { email, password } → 200 { token, user }
 * Substitui o login falso do guia (GET /users?email=X&password=Y). Senha na URL fica gravada
 * em logs e no histórico do navegador; no body de um POST, com HTTPS, ela viaja protegida.
 */
authRouter.post('/login', async (req, res) => {
  const { email, password } = loginSchema.parse(req.body);
  res.json(await authService.login(email, password));
});

/** POST /auth/register  { name, email, password } → 201 { token, user } */
authRouter.post('/register', async (req, res) => {
  const input = registerSchema.parse(req.body);
  res.status(201).json(await authService.register(input));
});

/** GET /auth/me → dados do dono do token. Útil para conferir se o token salvo ainda vale. */
authRouter.get('/me', authenticate, (req, res) => {
  const user = usersRepository.findById(currentUserId(req));
  if (!user) throw new HttpError(401, 'User no longer exists.');
  res.json(user);
});
