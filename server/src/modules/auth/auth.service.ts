import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../../config/env.ts';
import { HttpError } from '../../shared/http-error.ts';
import { hashPassword, hashPasswordSync, verifyPassword } from '../../shared/password.ts';
import type { RegisterInput } from './auth.schemas.ts';
import * as usersRepository from './users.repository.ts';
import type { PublicUser } from './users.repository.ts';

/** O que /auth/login e /auth/register devolvem: exatamente a "session" do AuthService do Angular. */
export interface AuthResult {
  token: string;
  user: PublicUser;
}

// Quando o e-mail não existe, a senha é comparada mesmo assim, com este hash qualquer.
// Sem isso, "e-mail inexistente" responderia mais rápido que "senha errada", e dava para
// descobrir quais e-mails têm conta só medindo o tempo de resposta.
const DUMMY_HASH = hashPasswordSync('dummy-password-for-timing');

export async function login(email: string, password: string): Promise<AuthResult> {
  const user = usersRepository.findByEmail(email);
  const passwordMatches = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);

  // A mesma mensagem para os dois casos, de propósito: não contamos qual dos dois estava errado.
  if (!user || !passwordMatches) {
    throw new HttpError(401, 'Invalid email or password.');
  }

  return createSession({ id: user.id, name: user.name, email: user.email });
}

export async function register(input: RegisterInput): Promise<AuthResult> {
  if (usersRepository.findByEmail(input.email)) {
    throw new HttpError(409, 'This email is already registered.');
  }

  const user = usersRepository.create({
    name: input.name,
    email: input.email,
    passwordHash: await hashPassword(input.password),
  });
  return createSession(user);
}

/**
 * Gera um JWT assinado. O token tem 3 partes separadas por ponto: header.payload.assinatura.
 * O payload NÃO é secreto (é só base64; cole um token em jwt.io e veja). A segurança vem da
 * assinatura: sem o JWT_SECRET ninguém consegue alterar o payload nem criar um token válido.
 */
function createSession(user: PublicUser): AuthResult {
  const token = jwt.sign({ name: user.name }, env.jwtSecret, {
    subject: String(user.id), // claim "sub": de quem é o token
    expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'], // claim "exp": até quando vale
    algorithm: 'HS256',
  });
  return { token, user };
}

/** Confere assinatura e validade do token e devolve o id do usuário. Inválido ou vencido → 401. */
export function verifyToken(token: string): number {
  try {
    // Fixar o algoritmo evita ataques que trocam o "alg" no header do token.
    const payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
    const userId = typeof payload === 'string' ? NaN : Number(payload.sub);
    if (!Number.isInteger(userId)) throw new Error('Token without a valid subject.');
    return userId;
  } catch {
    throw new HttpError(401, 'Invalid or expired token.');
  }
}
