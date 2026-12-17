import path from 'node:path';

// Todas as variáveis de ambiente são lidas aqui, num lugar só. O resto do código importa `env`
// e nunca mexe em process.env direto: assim fica fácil saber do que a API precisa para rodar.
// Quem carrega o arquivo .env é o próprio Node (flag --env-file-if-exists nos scripts do package.json).

const isProduction = process.env.NODE_ENV === 'production';

/** Pasta server/. Caminhos relativos partem dela, não importa de onde o comando foi executado. */
const serverRoot = path.resolve(import.meta.dirname, '../..');

function readJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (secret) return secret;

  if (isProduction) {
    throw new Error('JWT_SECRET is required in production.');
  }
  console.warn(
    '⚠️  JWT_SECRET is not set: using an insecure development secret. See .env.example.',
  );
  return 'insecure-development-secret';
}

export const env = {
  port: Number(process.env.PORT ?? 3000),
  corsOrigins: (process.env.CORS_ORIGIN ?? 'http://localhost:4200')
    .split(',')
    .map((origin) => origin.trim()),
  jwtSecret: readJwtSecret(),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '8h',
  // Seguro por padrão: só desliga a exigência de token se o .env disser "false" explicitamente.
  authRequired: process.env.AUTH_REQUIRED !== 'false',
  databaseFile: path.resolve(serverRoot, process.env.DATABASE_FILE ?? 'data/my-finances.db'),
} as const;
