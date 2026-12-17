import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { env } from '../config/env.ts';
import { schema } from './schema.ts';

// SQLite: o banco inteiro é um arquivo (data/my-finances.db), sem servidor de banco para instalar.
// O módulo node:sqlite já vem no Node 24 e é síncrono, o que deixa o código bem direto.

mkdirSync(path.dirname(env.databaseFile), { recursive: true });

export const db = new DatabaseSync(env.databaseFile);

// O SQLite só respeita FOREIGN KEY se isto estiver ligado, e precisa ser feito a cada conexão.
db.exec('PRAGMA foreign_keys = ON;');
// WAL permite ler enquanto outra conexão escreve (ex.: npm run db:reset com a API rodando).
db.exec('PRAGMA journal_mode = WAL;');
db.exec(schema);

/**
 * Executa `work` dentro de uma transação do banco: ou tudo é gravado, ou nada é.
 * Se qualquer passo lançar erro, o ROLLBACK desfaz o que já tinha sido feito.
 */
export function inTransaction<T>(work: () => T): T {
  db.exec('BEGIN');
  try {
    const result = work();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}
