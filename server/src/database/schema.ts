// Estrutura do banco. "IF NOT EXISTS" deixa rodar isto a cada inicialização sem apagar nada.
//
// Diferenças em relação ao db.json do json-server:
// - Cada categoria e transação pertence a um usuário (user_id): um usuário nunca vê os dados de outro.
// - O valor é guardado em centavos (amount_cents, inteiro). A API continua recebendo e
//   devolvendo "amount" em dólares; a conversão acontece no repository.
// - O banco protege a integridade sozinho: CHECK, FOREIGN KEY e ON DELETE RESTRICT impedem,
//   por exemplo, apagar uma categoria que ainda tem transações.
export const schema = `
  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    name          TEXT NOT NULL,
    email         TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    created_at    TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS categories (
    id      INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    name    TEXT NOT NULL,
    color   TEXT NOT NULL,
    icon    TEXT NOT NULL,
    type    TEXT NOT NULL CHECK (type IN ('income', 'expense'))
  );

  CREATE INDEX IF NOT EXISTS idx_categories_user ON categories (user_id);

  CREATE TABLE IF NOT EXISTS transactions (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id      INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    category_id  INTEGER NOT NULL REFERENCES categories (id) ON DELETE RESTRICT,
    description  TEXT NOT NULL,
    amount_cents INTEGER NOT NULL CHECK (amount_cents > 0),
    type         TEXT NOT NULL CHECK (type IN ('income', 'expense')),
    date         TEXT NOT NULL,
    notes        TEXT NOT NULL DEFAULT ''
  );

  CREATE INDEX IF NOT EXISTS idx_transactions_user_date ON transactions (user_id, date);
  CREATE INDEX IF NOT EXISTS idx_transactions_category ON transactions (category_id);
`;
