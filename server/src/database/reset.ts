import { db } from './db.ts';
import { resetDatabase } from './seed.ts';
import { DEMO_USER } from './seed-data.ts';

// npm run db:reset
// Faz o papel da "cópia do db.json original" que o guia recomenda guardar:
// volta o banco exatamente para os dados de exemplo.

resetDatabase();
db.close();

console.log(
  `✅ Database reset with the demo data. Login: ${DEMO_USER.email} / ${DEMO_USER.password}`,
);
