import bcrypt from 'bcryptjs';

// Senhas NUNCA são guardadas como texto. O bcrypt gera um hash com "salt" aleatório:
// a mesma senha vira um hash diferente a cada vez, e não há como voltar do hash para a senha.
// Para conferir um login, o bcrypt refaz o cálculo com a senha digitada e compara.

/** Custo do bcrypt: cada +1 dobra o tempo do cálculo (e o trabalho de quem tenta adivinhar senhas). */
const SALT_ROUNDS = 10;

export const hashPassword = (password: string): Promise<string> =>
  bcrypt.hash(password, SALT_ROUNDS);

export const hashPasswordSync = (password: string): string =>
  bcrypt.hashSync(password, SALT_ROUNDS);

export const verifyPassword = (password: string, hash: string): Promise<boolean> =>
  bcrypt.compare(password, hash);
