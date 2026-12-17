import { app } from './app.ts';
import { env } from './config/env.ts';
import { db } from './database/db.ts';
import { seedIfEmpty } from './database/seed.ts';
import { DEMO_USER } from './database/seed-data.ts';

// Ponto de entrada: npm run dev (reinicia sozinho ao salvar) ou npm start.

if (seedIfEmpty()) {
  console.log(
    `🌱 Empty database: demo data created. Login: ${DEMO_USER.email} / ${DEMO_USER.password}`,
  );
}

const server = app.listen(env.port, (error) => {
  if (error) {
    const inUse = (error as NodeJS.ErrnoException).code === 'EADDRINUSE';
    console.error(
      inUse
        ? `❌ Port ${env.port} is already in use. Is json-server (npm run api) still running?`
        : error,
    );
    process.exit(1);
  }

  console.log(`🚀 My Finances API running at http://localhost:${env.port}`);
  if (!env.authRequired) {
    console.warn('⚠️  AUTH_REQUIRED=false: requests without a token act as the demo user.');
  }
});

// Ctrl+C (ou o --watch reiniciando): para de aceitar conexões e fecha o banco direito.
function shutdown(): void {
  server.close();
  server.closeAllConnections();
  db.close();
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
