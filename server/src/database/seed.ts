import { toCents } from '../shared/money.ts';
import { hashPasswordSync } from '../shared/password.ts';
import { db, inTransaction } from './db.ts';
import { DEMO_USER, demoCategories, demoTransactions } from './seed-data.ts';

/** Cria os dados de exemplo só se o banco ainda não tiver nenhum usuário. Devolve true se criou. */
export function seedIfEmpty(): boolean {
  const { total } = db.prepare('SELECT COUNT(*) AS total FROM users').get() as { total: number };
  if (total > 0) return false;

  inTransaction(insertDemoData);
  return true;
}

/** Apaga tudo e recria os dados de exemplo, com os ids voltando a começar do 1. */
export function resetDatabase(): void {
  inTransaction(() => {
    db.exec(`
      DELETE FROM transactions;
      DELETE FROM categories;
      DELETE FROM users;
      DELETE FROM sqlite_sequence; -- zera os contadores do AUTOINCREMENT
    `);
    insertDemoData();
  });
}

function insertDemoData(): void {
  const { lastInsertRowid } = db
    .prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)')
    .run(DEMO_USER.name, DEMO_USER.email, hashPasswordSync(DEMO_USER.password));
  const userId = Number(lastInsertRowid);

  // prepare() uma vez e run() várias: o SQL é compilado só uma vez.
  const insertCategory = db.prepare(
    'INSERT INTO categories (id, user_id, name, color, icon, type) VALUES (?, ?, ?, ?, ?, ?)',
  );
  for (const category of demoCategories) {
    insertCategory.run(
      category.id,
      userId,
      category.name,
      category.color,
      category.icon,
      category.type,
    );
  }

  const insertTransaction = db.prepare(`
    INSERT INTO transactions (id, user_id, category_id, description, amount_cents, type, date, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const transaction of demoTransactions) {
    insertTransaction.run(
      transaction.id,
      userId,
      transaction.categoryId,
      transaction.description,
      toCents(transaction.amount),
      transaction.type,
      transaction.date,
      transaction.notes,
    );
  }
}
