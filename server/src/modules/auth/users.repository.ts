import { db } from '../../database/db.ts';

// Repository = a única camada que escreve SQL. As rotas e services pedem dados em
// "linguagem de negócio" (findByEmail) e não sabem como as tabelas são por dentro.

/** O que a API pode mostrar de um usuário. A senha (nem o hash) nunca sai daqui. */
export interface PublicUser {
  id: number;
  name: string;
  email: string;
}

/** Usuário com o hash da senha: só o login precisa disso. */
export interface UserWithPassword extends PublicUser {
  passwordHash: string;
}

// No banco as colunas usam snake_case; na API, camelCase.
type UserRow = { id: number; name: string; email: string; password_hash: string };

export function findByEmail(email: string): UserWithPassword | undefined {
  const row = db
    .prepare('SELECT id, name, email, password_hash FROM users WHERE email = ?')
    .get(email) as UserRow | undefined;

  return row && { id: row.id, name: row.name, email: row.email, passwordHash: row.password_hash };
}

export function findById(id: number): PublicUser | undefined {
  const row = db.prepare('SELECT id, name, email FROM users WHERE id = ?').get(id) as
    Omit<UserRow, 'password_hash'> | undefined;

  return row && { id: row.id, name: row.name, email: row.email };
}

export function create(user: Omit<UserWithPassword, 'id'>): PublicUser {
  const { lastInsertRowid } = db
    .prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)')
    .run(user.name, user.email, user.passwordHash);

  return { id: Number(lastInsertRowid), name: user.name, email: user.email };
}
